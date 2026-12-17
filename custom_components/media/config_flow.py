"""Config flow en options flow voor de Media-integratie."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlowWithReload,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr, entity_registry as er, selector

from .const import BED_DOMEIN, BEDDEN, DOMAIN, LIJST_VELDEN, STANDAARD


def _bestaat(hass: HomeAssistant, entity_id: str) -> bool:
    """Ook kort na een herstart, als de entiteit nog geen state heeft."""
    return (
        hass.states.get(entity_id) is not None
        or er.async_get(hass).async_get(entity_id) is not None
    )


def _schema() -> vol.Schema:
    """Zonder defaults: voorgestelde waarden, zodat een veld leeg te maken is."""
    return vol.Schema(
        {
            vol.Optional(veld): selector.EntitySelector(
                selector.EntitySelectorConfig(domain="media_player", multiple=True)
            )
            for veld in LIJST_VELDEN
        }
        | {
            vol.Optional(veld): keuze
            for bed, naamveld in BEDDEN.items()
            for veld, keuze in (
                (naamveld, selector.TextSelector()),
                (
                    bed,
                    selector.DeviceSelector(selector.DeviceSelectorConfig(integration=BED_DOMEIN)),
                ),
            )
        }
    )


def _controleer(hass: HomeAssistant, invoer: dict[str, Any]) -> dict[str, str]:
    fouten = {
        veld: "entiteit_onbekend"
        for veld in LIJST_VELDEN
        if not all(_bestaat(hass, entity_id) for entity_id in invoer.get(veld) or [])
    }
    gekozen: set[str] = set()
    for bed in BEDDEN:
        if not (apparaat := invoer.get(bed)):
            continue
        if dr.async_get(hass).async_get(apparaat) is None:
            fouten[bed] = "apparaat_onbekend"
        elif apparaat in gekozen:
            fouten[bed] = "bed_dubbel"
        gekozen.add(apparaat)
    return fouten


def _standaard(hass: HomeAssistant) -> dict[str, list[str]]:
    return {
        veld: [entity_id for entity_id in STANDAARD.get(veld, []) if _bestaat(hass, entity_id)]
        for veld in LIJST_VELDEN
    }


def _schoon(invoer: dict[str, Any]) -> dict[str, Any]:
    # Ook lege lijsten bewaren: een kamer mag leeg zijn.
    schoon: dict[str, Any] = {veld: list(invoer.get(veld) or []) for veld in LIJST_VELDEN}
    for bed, naamveld in BEDDEN.items():
        if invoer.get(bed):
            schoon[bed] = invoer[bed]
        if naam := (invoer.get(naamveld) or "").strip():
            schoon[naamveld] = naam
    return schoon


class MediaConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        fouten: dict[str, str] = {}
        if user_input is not None:
            fouten = _controleer(self.hass, user_input)
            if not fouten:
                return self.async_create_entry(title="Media", data=_schoon(user_input))
        return self.async_show_form(
            step_id="user",
            data_schema=self.add_suggested_values_to_schema(
                _schema(), user_input or _standaard(self.hass)
            ),
            errors=fouten,
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> MediaOptionsFlow:
        return MediaOptionsFlow()


class MediaOptionsFlow(OptionsFlowWithReload):
    """De mediaspelers per kamer, de Chromecasts en de bedden."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        fouten: dict[str, str] = {}
        if user_input is not None:
            fouten = _controleer(self.hass, user_input)
            if not fouten:
                self.hass.config_entries.async_update_entry(
                    self.config_entry, data=_schoon(user_input)
                )
                return self.async_create_entry(data={})
        return self.async_show_form(
            step_id="init",
            data_schema=self.add_suggested_values_to_schema(
                _schema(), user_input or dict(self.config_entry.data)
            ),
            errors=fouten,
        )
