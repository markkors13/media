"""Constanten voor de Media-integratie."""

from __future__ import annotations

DOMAIN = "media"

# Een lijst mediaspelers per kamer (tabblad), in deze volgorde getoond.
KAMERS = ("woonkamer", "keuken", "slaapkamer")
# Chromecast-spelers die bij een speler hierboven horen (zelfde naam): wat er
# speelt en de afspeelknoppen komen daarvandaan.
CONF_CAST = "cast"
LIJST_VELDEN = (*KAMERS, CONF_CAST)

# Verstelbare bedden op het tabblad Slaapkamer, in deze volgorde. De sleutel
# is het optieveld met het apparaat uit de integratie Adjustable Bed, de waarde
# het optieveld met de naam op de kaart.
BED_DOMEIN = "adjustable_bed"
BEDDEN: dict[str, str] = {"bed_1": "bed_1_naam", "bed_2": "bed_2_naam"}

# Standaardindeling, op de ruimtes in Home Assistant (gecontroleerd op
# 2026-12-08); dezelfde spelers als het oude tabblad Media van Woning.
STANDAARD: dict[str, list[str]] = {
    "woonkamer": [
        "media_player.sony_kd_55ag8",
        "media_player.tv_streamer",
        "media_player.mediabox",
        # Q-Series Soundbar via Cast; via SmartThings kan niet meer sinds
        # Samsung een betaald API-plan vraagt (2026-12-15).
        "media_player.q_series_soundbar_2",
    ],
    "keuken": ["media_player.soundbar_keuken"],
    "slaapkamer": [
        "media_player.lg_webos_tv_nano816na",
        "media_player.slaapkamer_2",
        "media_player.jbl_soundbar_slaapkamer",
    ],
    CONF_CAST: [],
}

# Paneel. Niet "media": daar serveert Home Assistant de lokale mediabestanden.
PANEEL_URL = "mediaspelers"
PANEEL_COMPONENT = "media-panel"
PANEEL_STATISCH = "/media_static"
