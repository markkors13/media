"""Verstelbare bedden, bediend via de integratie Adjustable Bed.

Een bed beweegt alleen zolang iemand een pijl ingedrukt houdt. Het paneel
herhaalt daarvoor elke kwart seconde `media/bed_beweeg`. Blijft dat uit
(losgelaten, wifi weg, app weggeveegd), dan stopt Home Assistant het bed zelf.
De dienst voor rug en benen samen heeft zo'n bewaking niet van zichzelf, dus
die zit hier, voor alle pijlen gelijk.
"""

from __future__ import annotations

import asyncio
from collections import deque
from dataclasses import dataclass, field
import logging
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import Context, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.util.hass_dict import HassKey

from .const import BED_DOMEIN, BEDDEN, DOMAIN

_LOGGER = logging.getLogger(__name__)

# Zonder teken van het paneel stopt het bed na deze tijd.
BEWAKING_S = 1.0
# Langste beweging per keer drukken; ook de grens van Adjustable Bed zelf.
MAX_S = 30.0

# Beweging: de motoren en de richting.
BEWEGINGEN: dict[str, tuple[tuple[str, ...], str]] = {
    "rug_op": (("back",), "up"),
    "rug_neer": (("back",), "down"),
    "benen_op": (("legs",), "up"),
    "benen_neer": (("legs",), "down"),
    "samen_op": (("back", "legs"), "up"),
    "samen_neer": (("back", "legs"), "down"),
}


@dataclass
class Druk:
    """Eén keer drukken, van indrukken tot loslaten."""

    id: str
    apparaat: str
    beweging: str
    context: Context
    tot: float
    uiterlijk: float
    vorige: asyncio.Task[None] | None = None
    los: asyncio.Event = field(default_factory=asyncio.Event)
    fout: str | None = None
    taak: asyncio.Task[None] | None = None


class BedBediening:
    """Houdt per bed bij wie er drukt en stopt het bed op tijd."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._actief: dict[str, Druk] = {}
        # Afgelopen keren drukken: een laat bericht start het bed niet opnieuw.
        self._klaar: deque[tuple[str, str | None]] = deque(maxlen=50)

    @callback
    def beweeg(
        self, bed: str, apparaat: str, beweging: str, druk_id: str, start: bool, context: Context
    ) -> dict[str, Any]:
        """Begin met bewegen of geef door dat de pijl nog ingedrukt is."""
        nu = self.hass.loop.time()
        huidig = self._actief.get(bed)
        if huidig and huidig.id == druk_id:
            if not huidig.los.is_set():
                huidig.tot = nu + BEWAKING_S
                return {"actief": True}
            return {"actief": False, "fout": huidig.fout}
        for klaar_id, fout in self._klaar:
            if klaar_id == druk_id:
                return {"actief": False, "fout": fout}
        if not start:
            return {"actief": False, "fout": None}
        if huidig and not huidig.los.is_set():
            # Twee mensen op hetzelfde bed: stoppen, en niet omkeren.
            huidig.los.set()
            return {"actief": False, "fout": "Dit bed wordt al bediend"}
        druk = Druk(druk_id, apparaat, beweging, context, nu + BEWAKING_S, nu + MAX_S)
        # Net losgelaten: het stoppen eerst laten afronden.
        druk.vorige = huidig.taak if huidig else None
        self._actief[bed] = druk
        druk.taak = self.hass.async_create_background_task(
            self._volg(bed, druk), f"{DOMAIN} {bed} {beweging}"
        )
        return {"actief": True}

    @callback
    def los(self, bed: str, druk_id: str) -> None:
        """De pijl is losgelaten."""
        huidig = self._actief.get(bed)
        if huidig and huidig.id == druk_id:
            huidig.los.set()
        elif all(druk_id != klaar_id for klaar_id, _ in self._klaar):
            self._klaar.append((druk_id, None))

    async def stop_alles(self) -> None:
        taken = []
        for druk in list(self._actief.values()):
            druk.los.set()
            if druk.taak:
                taken.append(druk.taak)
        if taken:
            await asyncio.wait(taken)

    async def _volg(self, bed: str, druk: Druk) -> None:
        try:
            if druk.vorige and not await self._wacht(druk, druk.vorige):
                return
            druk.vorige = None
            beweging = asyncio.create_task(self._start(druk))
            try:
                vanzelf = await self._wacht(druk, beweging)
                if vanzelf and (err := beweging.exception()):
                    druk.fout = str(err) or type(err).__name__
                    _LOGGER.warning("Bed bewegen mislukt: %s", druk.fout)
            finally:
                druk.los.set()
                # Altijd stoppen: een stop te veel kan geen kwaad.
                gestopt = await self._stop(druk)
                await self._rond_af(beweging, 5 if gestopt else 0)
        finally:
            druk.los.set()
            self._klaar.append((druk.id, druk.fout))
            if self._actief.get(bed) is druk:
                del self._actief[bed]

    async def _wacht(self, druk: Druk, taak: asyncio.Task[None]) -> bool:
        """Wacht op de taak zolang de pijl ingedrukt is; True als die klaar is."""
        los = asyncio.create_task(druk.los.wait())
        try:
            while not druk.los.is_set():
                if taak.done():
                    return True
                over = min(druk.tot, druk.uiterlijk) - self.hass.loop.time()
                if over <= 0:
                    return False
                await asyncio.wait({taak, los}, timeout=over, return_when=asyncio.FIRST_COMPLETED)
            return False
        finally:
            los.cancel()

    async def _rond_af(self, beweging: asyncio.Task[None], geduld: float) -> None:
        """Wacht tot de beweging echt klaar is; anders afbreken."""
        if geduld and not beweging.done():
            await asyncio.wait({beweging}, timeout=geduld)
        if not beweging.done():
            beweging.cancel()
            await asyncio.wait({beweging}, timeout=5)
        if beweging.done() and not beweging.cancelled() and (err := beweging.exception()):
            _LOGGER.debug("Beweging eindigde na het stoppen met: %s", err)

    async def _start(self, druk: Druk) -> None:
        motoren, richting = BEWEGINGEN[druk.beweging]
        data: dict[str, Any] = {"device_id": druk.apparaat, "duration_ms": int(MAX_S * 1000)}
        if len(motoren) == 1:
            dienst = "timed_move"
            data |= {"motor": motoren[0], "direction": richting}
        else:
            dienst = "furnimove_move_simultaneously"
            data |= {
                "first_motor": motoren[0],
                "first_direction": richting,
                "second_motor": motoren[1],
                "second_direction": richting,
            }
        await self.hass.services.async_call(
            BED_DOMEIN, dienst, data, blocking=True, context=druk.context
        )

    async def _stop(self, druk: Druk) -> bool:
        try:
            await self.hass.services.async_call(
                BED_DOMEIN,
                "stop_all",
                {"device_id": druk.apparaat},
                blocking=True,
                context=druk.context,
            )
        except (HomeAssistantError, vol.Invalid) as err:
            druk.fout = druk.fout or str(err) or type(err).__name__
            _LOGGER.warning("Bed stoppen gaf een fout: %s", err)
            return False
        return True


BEDIENING: HassKey[BedBediening] = HassKey(f"{DOMAIN}_bedden")


@callback
def async_registreer(hass: HomeAssistant) -> None:
    hass.data[BEDIENING] = BedBediening(hass)
    websocket_api.async_register_command(hass, ws_beweeg)
    websocket_api.async_register_command(hass, ws_los)


async def async_stop_alles(hass: HomeAssistant) -> None:
    await hass.data[BEDIENING].stop_alles()


@callback
def overzicht(hass: HomeAssistant, entry: ConfigEntry) -> list[dict[str, Any]]:
    """De bedkaarten voor het paneel; zonder naam en apparaat geen kaart."""
    return [
        {
            "id": bed,
            "naam": entry.data.get(naamveld) or _apparaatnaam(hass, entry.data[bed]) or "Bed",
            "gekoppeld": bool(entry.data.get(bed)),
            "beschikbaar": _beschikbaar(hass, entry.data.get(bed)),
            "licht": _licht(hass, entry.data.get(bed)),
        }
        for bed, naamveld in BEDDEN.items()
        if entry.data.get(bed) or entry.data.get(naamveld)
    ]


def _licht(hass: HomeAssistant, apparaat_id: str | None) -> str | None:
    """Het licht in de motor: de lichtentiteit van het bed, als die er is."""
    if not apparaat_id:
        return None
    return next(
        (
            entiteit.entity_id
            for entiteit in er.async_entries_for_device(er.async_get(hass), apparaat_id)
            if entiteit.domain == "light"
        ),
        None,
    )


def _apparaatnaam(hass: HomeAssistant, apparaat_id: str) -> str | None:
    apparaat = dr.async_get(hass).async_get(apparaat_id)
    return (apparaat.name_by_user or apparaat.name) if apparaat else None


def _beschikbaar(hass: HomeAssistant, apparaat_id: str | None) -> bool:
    """Het bed bestaat en Adjustable Bed is ervoor geladen."""
    apparaat = dr.async_get(hass).async_get(apparaat_id) if apparaat_id else None
    if apparaat is None:
        return False
    entry = hass.config_entries.async_get_entry(apparaat.config_entry_id or "")
    return (
        entry is not None
        and entry.domain == BED_DOMEIN
        and entry.state is ConfigEntryState.LOADED
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/bed_beweeg",
        vol.Required("bed"): vol.In(BEDDEN),
        vol.Required("beweging"): vol.In(BEWEGINGEN),
        vol.Required("druk"): vol.All(str, vol.Length(min=8, max=64)),
        vol.Optional("start", default=False): bool,
    }
)
@callback
def ws_beweeg(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    apparaat = entries[0].data.get(msg["bed"]) if entries else None
    if not apparaat:
        connection.send_error(msg["id"], "niet_gekoppeld", "Dit bed is nog niet gekoppeld")
        return
    connection.send_result(
        msg["id"],
        hass.data[BEDIENING].beweeg(
            msg["bed"],
            apparaat,
            msg["beweging"],
            msg["druk"],
            msg["start"],
            connection.context(msg),
        ),
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/bed_los",
        vol.Required("bed"): vol.In(BEDDEN),
        vol.Required("druk"): vol.All(str, vol.Length(min=8, max=64)),
    }
)
@callback
def ws_los(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    hass.data[BEDIENING].los(msg["bed"], msg["druk"])
    connection.send_result(msg["id"])
