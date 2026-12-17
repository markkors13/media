"""Media: de tv's, soundbars en streamers per kamer in één paneel.

De integratie leest bestaande mediaspelers; het paneel bedient ze zelf via de
gewone diensten (media_player en remote). Alleen de verstelbare bedden lopen
via de integratie, zodat een bed stopt als het paneel wegvalt (zie bedden.py).
"""

from __future__ import annotations

import hashlib
import inspect
from pathlib import Path
from typing import Any

import voluptuous as vol

from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from . import bedden
from .const import CONF_CAST, DOMAIN, KAMERS, PANEEL_COMPONENT, PANEEL_STATISCH, PANEEL_URL

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

FRONTEND_MAP = Path(__file__).parent / "frontend"
PANEEL_BESTAND = "media-panel.js"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    websocket_api.async_register_command(hass, ws_data)
    bedden.async_registreer(hass)
    # Een statisch pad kan maar één keer per HA-run geregistreerd worden.
    await hass.http.async_register_static_paths(
        [StaticPathConfig(PANEEL_STATISCH, str(FRONTEND_MAP), cache_headers=False)]
    )
    return True


def paneel_data(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    return {
        "kamers": {kamer: list(entry.data.get(kamer, [])) for kamer in KAMERS},
        "cast": list(entry.data.get(CONF_CAST, [])),
        "bedden": bedden.overzicht(hass, entry),
    }


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/data"})
@callback
def ws_data(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        connection.send_error(msg["id"], "niet_geladen", "De Media-integratie is niet geladen")
        return
    connection.send_result(msg["id"], paneel_data(hass, entries[0]))


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    versie = (await async_get_integration(hass, DOMAIN)).version
    # Hash van het bestand in de URL: na elke wijziging laden browser en
    # Companion-app het nieuwe paneel, ook zonder ander versienummer.
    inhoud = await hass.async_add_executor_job((FRONTEND_MAP / PANEEL_BESTAND).read_bytes)
    versie = f"{versie}-{hashlib.sha256(inhoud).hexdigest()[:10]}"
    extra = {}
    if "handle_safe_area" in inspect.signature(panel_custom.async_register_panel).parameters:
        extra["handle_safe_area"] = True
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEEL_URL,
        webcomponent_name=PANEEL_COMPONENT,
        sidebar_title="Media",
        sidebar_icon="mdi:television-play",
        module_url=f"{PANEEL_STATISCH}/{PANEEL_BESTAND}?v={versie}",
        require_admin=False,
        **extra,
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    await bedden.async_stop_alles(hass)
    frontend.async_remove_panel(hass, PANEEL_URL, warn_if_unknown=False)
    return True
