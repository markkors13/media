/*
 * Media – zijbalkpaneel voor Home Assistant.
 *
 * Eén bestand zonder build-stap of externe bibliotheken, in dezelfde stijl
 * als Woning, Laadplanner en Warmtepomp. Welke spelers per kamer staan, komt
 * uit de integratie (`media/data`); live waarden uit `hass.states` en het
 * geschiedenisvenster uit de recorder.
 */

const KAMERS = [
  ["woonkamer", "Woonkamer", "mdi:sofa-outline"],
  ["keuken", "Keuken", "mdi:countertop-outline"],
  ["slaapkamer", "Slaapkamer", "mdi:bed-outline"],
];

// Material Design Icons (Templarian/MaterialDesign, Apache 2.0) als inline
// SVG: <ha-icon> is in een eigen paneel niet altijd geladen en blijft dan leeg.
const MDI = {
  "chevron-up": "M7.41 15.41L12 10.83L16.59 15.41L18 14L12 8L6 14L7.41 15.41Z",
  "chevron-down": "M7.41 8.58L12 13.17L16.59 8.58L18 10L12 16L6 10L7.41 8.58Z",
  "chevron-left": "M15.41 16.58L10.83 12L15.41 7.41L14 6L8 12L14 18L15.41 16.58Z",
  "chevron-right": "M8.59 16.58L13.17 12L8.59 7.41L10 6L16 12L10 18L8.59 16.58Z",
  "arrow-up": "M13,20H11V8L5.5,13.5L4.08,12.08L12,4.16L19.92,12.08L18.5,13.5L13,8V20Z",
  "arrow-down": "M11,4H13V16L18.5,10.5L19.92,11.92L12,19.84L4.08,11.92L5.5,10.5L11,16V4Z",
  "arrow-left": "M20 11V13H8L13.5 18.5L12.08 19.92L4.16 12L12.08 4.08L13.5 5.5L8 11H20Z",
  "remote": "M9 2H15A2 2 0 0 1 17 4V20A2 2 0 0 1 15 22H9A2 2 0 0 1 7 20V4A2 2 0 0 1 9 2M12 5A2 2 0 0 0 10 7A2 2 0 0 0 12 9A2 2 0 0 0 14 7A2 2 0 0 0 12 5M10 12V14H11V12M13 12V14H14V12M10 16V18H11V16M13 16V18H14V16Z",
  "lightbulb-outline": "M12,2A7,7 0 0,1 19,9C19,11.38 17.81,13.47 16,14.74V17A1,1 0 0,1 15,18H9A1,1 0 0,1 8,17V14.74C6.19,13.47 5,11.38 5,9A7,7 0 0,1 12,2M9,21V20H15V21A1,1 0 0,1 14,22H10A1,1 0 0,1 9,21M12,4A5,5 0 0,0 7,9C7,11.05 8.23,12.81 10,13.58V16H14V13.58C15.77,12.81 17,11.05 17,9A5,5 0 0,0 12,4Z",
  "lightbulb": "M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z",
  "bed-outline": "M7 14C8.66 14 10 12.66 10 11C10 9.34 8.66 8 7 8C5.34 8 4 9.34 4 11C4 12.66 5.34 14 7 14M7 10C7.55 10 8 10.45 8 11C8 11.55 7.55 12 7 12C6.45 12 6 11.550 6 11C6 10.45 6.45 10 7 10M19 7H11V15H3V5H1V20H3V17H21V20H23V11C23 8.79 21.21 7 19 7M21 15H13V9H19C20.1 9 21 9.9 21 11Z",
  "countertop-outline": "M22 10H18V7C18 5.34 16.66 4 15 4S12 5.34 12 7H14C14 6.45 14.45 6 15 6S16 6.45 16 7V10H8C9.1 10 10 9.1 10 8V4H4V8C4 9.1 4.9 10 6 10H2V12H4V20H20V12H22V10M6 6H8V8H6V6M6 18V12H11V18H6M18 18H13V12H18V18Z",
  "home-outline": "M12 5.69L17 10.19V18H15V12H9V18H7V10.19L12 5.69M12 3L2 12H5V20H11V14H13V20H19V12H22",
  "alert-circle-outline": "M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z",
  "close": "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",
  "history": "M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",
  "pause": "M14,19H18V5H14M6,19H10V5H6V19Z",
  "plus": "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",
  "minus": "M19,13H5V11H19V13Z",
  "format-list-bulleted": "M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z",
  "play": "M8,5.14V19.14L19,12.14L8,5.14Z",
  "skip-next": "M16,18H18V6H16M6,18L14.5,12L6,6V18Z",
  "skip-previous": "M6,18V6H8V18H6M9.5,12L18,6V18L9.5,12Z",
  "sofa-outline": "M21 9V7C21 5.35 19.65 4 18 4H14C13.23 4 12.53 4.3 12 4.78C11.47 4.3 10.77 4 10 4H6C4.35 4 3 5.35 3 7V9C1.35 9 0 10.35 0 12V17C0 18.65 1.35 20 3 20V22H5V20H19V22H21V20C22.650 20 24 18.65 24 17V12C24 10.35 22.65 9 21 9M14 6H18C18.55 6 19 6.45 19 7V9.78C18.390 10.33 18 11.12 18 12V14H13V7C13 6.45 13.45 6 14 6M5 7C5 6.45 5.45 6 6 6H10C10.55 6 11 6.45 11 7V14H6V12C6 11.12 5.61 10.33 5 9.78V7M22 17C22 17.55 21.55 18 21 18H3C2.45 18 2 17.55 2 17V12C2 11.45 2.45 11 3 11S4 11.45 4 12V16H20V12C20 11.45 20.45 11 21 11S22 11.45 22 12V17Z",
  "soundbar": "M4 8C2.9 8 2 8.9 2 10V14C2 15.11 2.9 16 4 16H20C21.11 16 22 15.11 22 14V10C22 8.9 21.11 8 20 8M9 10C10.11 10 11 10.9 11 12C11 13.11 10.11 14 9 14C7.9 14 7 13.11 7 12C7 10.9 7.9 10 9 10M15 10C16.11 10 17 10.9 17 12C17 13.11 16.11 14 15 14C13.9 14 13 13.11 13 12C13 10.9 13.9 10 15 10M5 11C5.55 11 6 11.45 6 12C6 12.55 5.55 13 5 13C4.45 13 4 12.55 4 12C4 11.45 4.45 11 5 11M9 11C8.45 11 8 11.45 8 12C8 12.55 8.45 13 9 13C9.55 13 10 12.55 10 12C10 11.45 9.55 11 9 11M15 11C14.45 11 14 11.45 14 12C14 12.55 14.45 13 15 13C15.55 13 16 12.55 16 12C16 11.45 15.55 11 15 11M19 11C19.55 11 20 11.45 20 12C20 12.55 19.55 13 19 13C18.45 13 18 12.55 18 12C18 11.45 18.45 11 19 11Z",
  "speaker": "M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z",
  "television": "M21,17H3V5H21M21,3H3A2,2 0 0,0 1,5V17A2,2 0 0,0 3,19H8V21H16V19H21A2,2 0 0,0 23,17V5A2,2 0 0,0 21,3Z",
  "volume-high": "M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z",
  "volume-minus": "M3,9H7L12,4V20L7,15H3V9M14,11H22V13H14V11Z",
  "volume-off": "M12,4L9.91,6.09L12,8.18M4.27,3L3,4.27L7.73,9H3V15H7L12,20V13.27L16.25,17.53C15.58,18.04 14.83,18.46 14,18.7V20.77C15.38,20.45 16.63,19.82 17.68,18.96L19.73,21L21,19.73L12,10.73M19,12C19,12.94 18.8,13.820 18.46,14.64L19.97,16.15C20.62,14.91 21,13.5 21,12C21,7.72 18,4.14 14,3.23V5.29C16.89,6.15 19,8.83 19,12M16.5,12C16.5,10.23 15.5,8.71 14,7.97V10.18L16.45,12.63C16.5,12.43 16.5,12.21 16.5,12Z",
  "volume-plus": "M3,9H7L12,4V20L7,15H3V9M14,11H17V8H19V11H22V13H19V16H17V13H14V11Z",
};
const icoon = (naam, klasse = "") =>
  `<svg class="mdi ${klasse}" viewBox="0 0 24 24" aria-hidden="true"><path d="${MDI[String(naam).replace(/^mdi:/, "")] || MDI["alert-circle-outline"]}"/></svg>`;

// MediaPlayerEntityFeature
const MF = {
  PAUSE: 1, VOLUME_SET: 4, VOLUME_MUTE: 8, PREVIOUS_TRACK: 16, NEXT_TRACK: 32,
  TURN_ON: 128, TURN_OFF: 256, VOLUME_STEP: 1024, SELECT_SOURCE: 2048, PLAY: 16384,
};
// Volumestap voor spelers zonder eigen stappen (alleen een volumestand):
// 1%, één stap op de Samsung-soundbar (schaal 0–100) zoals met zijn eigen
// afstandsbediening.
const VOLUME_STAP = 0.01;
const MEDIA_AAN = new Set(["on", "playing", "paused", "idle", "buffering"]);
const MEDIA_KLEUR = {
  playing: "var(--me-groen)", paused: "var(--me-warm)", on: "color-mix(in srgb, var(--me-groen) 45%, transparent)",
  idle: "color-mix(in srgb, var(--me-groen) 45%, transparent)", buffering: "var(--me-groen)", standby: "var(--me-rand)",
  off: "color-mix(in srgb, var(--secondary-text-color) 22%, transparent)", unavailable: "var(--me-rand)", unknown: "var(--me-rand)",
};
// Geschiedenisrijen (compact of volledig) naar {t, s, a}; attributen lopen
// door als een compacte rij ze weglaat.
const mediaRijen = (rijen) => {
  let a = {};
  return (rijen || [])
    .map((rij) => {
      if (rij.a || rij.attributes) a = rij.a || rij.attributes;
      return { t: ms(rij.lu ?? rij.lc ?? rij.last_updated ?? rij.last_changed), s: rij.s ?? rij.state, a };
    })
    .filter((p) => Number.isFinite(p.t));
};
const MEDIA_STATUS = {
  off: "uit", on: "aan", idle: "aan", playing: "speelt", paused: "gepauzeerd",
  buffering: "laden", standby: "stand-by", unavailable: "niet beschikbaar", unknown: "onbekend",
};
const VERVERS_MS = 60_000;
const UUR = 3_600_000;
const DAG = 24 * UUR;

const esc = (tekst) =>
  String(tekst ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const getal = (waarde) => {
  const n = typeof waarde === "number" ? waarde : parseFloat(waarde);
  return Number.isFinite(n) ? n : null;
};

const fmt = (waarde, decimalen = 0) => {
  const n = getal(waarde);
  if (n === null) return "–";
  const tekst = n.toLocaleString("nl-NL", { minimumFractionDigits: decimalen, maximumFractionDigits: decimalen });
  // Afgerond op nul: geen minteken ("-0,0").
  return /^-[0,]+$/.test(tekst) ? tekst.slice(1) : tekst;
};
const som = (lijst) => lijst.reduce((a, b) => a + (b || 0), 0);
const uren = (msDuur) => (msDuur < UUR ? `${Math.round(msDuur / 60_000)} min` : `${fmt(msDuur / UUR, msDuur < 10 * UUR ? 1 : 0)} u`);

// Werk `oud` bij naar `nieuw` zonder bestaande elementen te vervangen: alleen
// teksten, attributen en ontbrekende/overtollige kinderen. Een element dat
// tijdens een scrollgebaar (touchpad) verdwijnt, breekt dat gebaar af.
const morph = (oud, nieuw) => {
  if (oud.nodeType !== nieuw.nodeType || oud.nodeName !== nieuw.nodeName) {
    oud.replaceWith(nieuw);
    return;
  }
  if (oud.nodeType !== Node.ELEMENT_NODE) {
    if (oud.nodeValue !== nieuw.nodeValue) oud.nodeValue = nieuw.nodeValue;
    return;
  }
  for (const { name } of [...oud.attributes]) {
    if (!nieuw.hasAttribute(name)) oud.removeAttribute(name);
  }
  for (const { name, value } of nieuw.attributes) {
    if (oud.getAttribute(name) !== value) oud.setAttribute(name, value);
  }
  if (oud.nodeName === "INPUT" || oud.nodeName === "SELECT" || oud.nodeName === "TEXTAREA") {
    if (oud.value !== nieuw.value) oud.value = nieuw.value;
    if (oud.checked !== nieuw.checked) oud.checked = nieuw.checked;
  }
  morphKinderen(oud, nieuw);
};

const morphKinderen = (oud, nieuw) => {
  const oudeKinderen = [...oud.childNodes];
  const nieuweKinderen = [...nieuw.childNodes];
  nieuweKinderen.forEach((kind, i) => {
    if (i < oudeKinderen.length) morph(oudeKinderen[i], kind);
    else oud.appendChild(kind);
  });
  for (const kind of oudeKinderen.slice(nieuweKinderen.length)) kind.remove();
};

const vervang = (doel, html) => {
  if (doel._html === html) return;
  doel._html = html;
  const sjabloon = document.createElement("template");
  sjabloon.innerHTML = html;
  morphKinderen(doel, sjabloon.content);
};

const SCROLL_RUST_MS = 400;

const PIJLEN = (op, neer, links, rechts, ok) => ({
  op: [op, "mdi:chevron-up", "Omhoog"],
  neer: [neer, "mdi:chevron-down", "Omlaag"],
  links: [links, "mdi:chevron-left", "Links"],
  rechts: [rechts, "mdi:chevron-right", "Rechts"],
  ok: [ok, "", "OK"],
});
// Snelkeuze voor de ingang van een tv: knoppen voor apparaten die via HDMI-CEC
// achter de soundbar hangen. De tv meldt ze in zijn bronnenlijst met hun
// CEC-naam (`bron`); de knop toont `naam`. Een knop verschijnt alleen als de
// tv die bron ook meldt.
const TV_BRONNEN = {
  "media_player.sony_kd_55ag8": [
    { bron: "Mediabox", naam: "Ziggo Mediabox", spelers: ["media_player.mediabox"] },
    { bron: "Tv in Family r", naam: "Google Streamer", spelers: ["media_player.tv_streamer", "media_player.tv_in_family_room"] },
  ],
};
// Beide kastjes hangen via de soundbar aan HDMI 3, dus de tv meldt meestal
// alleen "HDMI 3/ARC" en niet welk kastje beeld geeft. Staat er dan precies
// één kastje aan, dan is dat de actieve bron.
const TV_DOORGEEF = {
  "media_player.sony_kd_55ag8": ["HDMI 3/ARC"],
};
// Spelers waarvan de aan/uit-status met een tv meeloopt. De Q-Series Soundbar
// staat alleen via Cast in Home Assistant, en Cast meldt "uit" zolang er niets
// gecast wordt. Via HDMI-CEC gaat de soundbar met de tv aan en uit, dus geldt
// de status van de tv. Wordt er gecast, dan gaat Cast voor.
const VOLGT_TV = {
  "media_player.q_series_soundbar_2": "media_player.sony_kd_55ag8",
};
// Integraties waarvan het mediaplaatje niet getoond wordt.
const GEEN_HOES = new Set(["lghorizon"]);
// Integraties zonder geschiedenisknop: de Ziggo Mediabox staat in
// configuration.yaml uitgesloten van de recorder, de geschiedenis is leeg.
const GEEN_GESCHIEDENIS = new Set(["lghorizon"]);

const AFSTAND_TOETSEN = {
  // Android TV Remote (Google TV Streamer).
  // Geen aan/uit (staat al op de kaart) en geen afspelen/pauze (dat doet OK).
  androidtv_remote: {
    ...PIJLEN("DPAD_UP", "DPAD_DOWN", "DPAD_LEFT", "DPAD_RIGHT", "DPAD_CENTER"),
    terug: ["BACK", "mdi:arrow-left", "Terug"],
    home: ["HOME", "mdi:home-outline", "Home"],
    zachter: ["VOLUME_DOWN", "mdi:volume-minus", "Zachter"],
    dempen: ["MUTE", "mdi:volume-off", "Dempen"],
    harder: ["VOLUME_UP", "mdi:volume-plus", "Harder"],
    boven: ["terug", "home"],
    onder: ["zachter", "dempen", "harder"],
  },
  // LG Horizon (Ziggo Mediabox); het volume loopt via de soundbar. Ook hier
  // geen aan/uit en afspelen/pauze.
  lghorizon: {
    ...PIJLEN("ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"),
    terug: ["Escape", "mdi:arrow-left", "Terug"],
    home: ["MediaTopMenu", "mdi:home-outline", "Menu"],
    gids: ["Guide", "mdi:format-list-bulleted", "Tv-gids"],
    zenderNeer: ["ChannelDown", "mdi:minus", "Vorige zender"],
    zenderOp: ["ChannelUp", "mdi:plus", "Volgende zender"],
    boven: ["terug", "home", "gids"],
    onder: ["zenderNeer", "zenderOp"],
  },
  // Sony Bravia TV (IRCC-toetsnamen van de tv).
  braviatv: {
    ...PIJLEN("Up", "Down", "Left", "Right", "Confirm"),
    terug: ["Return", "mdi:arrow-left", "Terug"],
    home: ["Home", "mdi:home-outline", "Home"],
    zachter: ["VolumeDown", "mdi:volume-minus", "Zachter"],
    dempen: ["Mute", "mdi:volume-off", "Dempen"],
    harder: ["VolumeUp", "mdi:volume-plus", "Harder"],
    boven: ["terug", "home"],
    onder: ["zachter", "dempen", "harder"],
  },
  // LG webOS TV: geen remote-entiteit; de toetsen gaan via de dienst
  // webostv.button naar de mediaspeler zelf (`eigen`).
  webostv: {
    eigen: true,
    dienst: ["webostv", "button", "button"],
    ...PIJLEN("UP", "DOWN", "LEFT", "RIGHT", "ENTER"),
    terug: ["BACK", "mdi:arrow-left", "Terug"],
    home: ["HOME", "mdi:home-outline", "Home"],
    zachter: ["VOLUMEDOWN", "mdi:volume-minus", "Zachter"],
    dempen: ["MUTE", "mdi:volume-off", "Dempen"],
    harder: ["VOLUMEUP", "mdi:volume-plus", "Harder"],
    boven: ["terug", "home"],
    onder: ["zachter", "dempen", "harder"],
  },
};

// Pijlen bij een bed: beweging, icoon, plek en wat er in beeld komt. Het bed
// beweegt zolang een pijl ingedrukt is; `BED_HERHAAL_MS` hoort bij de
// bewaking van 1 seconde in bedden.py.
const BED_PIJLEN = [
  ["rug_op", "arrow-up", "rug boven", "Rug omhoog"],
  ["samen_op", "arrow-up", "samen boven", "Rug en benen omhoog"],
  ["benen_op", "arrow-up", "benen boven", "Benen omhoog"],
  ["rug_neer", "arrow-down", "rug onder", "Rug omlaag"],
  ["samen_neer", "arrow-down", "samen onder", "Rug en benen omlaag"],
  ["benen_neer", "arrow-down", "benen onder", "Benen omlaag"],
];
const BED_TEKST = Object.fromEntries(BED_PIJLEN.map(([id, , , tekst]) => [id, tekst]));
const BED_HERHAAL_MS = 250;

// HA maakt het paneel bij elk bezoek opnieuw aan; de spelerlijst onthouden.
const GEHEUGEN = {};

const foutTekst = (err) =>
  err?.message || err?.error?.message || (typeof err === "object" ? JSON.stringify(err) : String(err));
const verbindingWeg = (err) => err === 3 || err?.code === 3 || err?.error?.code === 3;

// Tijdstempel uit geschiedenis/statistiek: seconden, milliseconden of ISO-tekst.
const ms = (waarde) => (typeof waarde === "number" ? (waarde > 1e11 ? waarde : waarde * 1000) : Date.parse(waarde));

class MediaPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._tab = (location.hash || "").replace("#", "") || KAMERS[0][0];
    if (!KAMERS.some(([id]) => id === this._tab)) this._tab = KAMERS[0][0];
    this._data = null;
    this._fout = null;
    this._sleutel = "";
    this._uitgesteld = false;
    this._bezig = new Set();
    // Spelers waarvan de afstandsbediening open staat.
    this._uitgeklapt = new Set();
    // De pijl van een bed die nu ingedrukt is.
    this._bedDruk = null;
    this._bedLos = () => this._losBed();
    this._bedZicht = () => document.hidden && this._losBed();
  }

  // -- levenscyclus ---------------------------------------------------------

  set hass(hass) {
    const eerste = !this._hass;
    this._hass = hass;
    if (this._menu) this._menu.hass = hass;
    if (eerste) {
      this._bouw();
      this._laad();
      return;
    }
    if (this._herladen && hass.connected !== false) {
      this._herladen = false;
      this._laad();
    }
    const sleutel = this._stateSleutel();
    if (sleutel !== this._sleutel) {
      this._sleutel = sleutel;
      this._achtergrondRender();
    }
  }

  get hass() {
    return this._hass;
  }

  set narrow(narrow) {
    this._narrow = narrow;
    if (this._menu) {
      this._menu.narrow = narrow;
      this._menu.style.display = narrow ? "" : "none";
    }
  }

  set panel(panel) {
    this._panel = panel;
  }

  connectedCallback() {
    window.addEventListener("blur", this._bedLos);
    window.addEventListener("pagehide", this._bedLos);
    document.addEventListener("visibilitychange", this._bedZicht);
    this._timer = setInterval(() => this._laad(), VERVERS_MS);
    this._resize = new ResizeObserver(() => {
      const breedte = this._main?.clientWidth;
      if (breedte && breedte !== this._mainBreedte) {
        this._mainBreedte = breedte;
        this._render();
      }
    });
    if (this._main) this._resize.observe(this._main);
    if (this._hass && this._main) this._laad();
  }

  disconnectedCallback() {
    this._losBed();
    window.removeEventListener("blur", this._bedLos);
    window.removeEventListener("pagehide", this._bedLos);
    document.removeEventListener("visibilitychange", this._bedZicht);
    clearInterval(this._timer);
    clearTimeout(this._scrollWacht);
    this._scrollWacht = null;
    this._resize?.disconnect();
  }

  _bouw() {
    if (GEHEUGEN.data !== undefined) this._data = GEHEUGEN.data;
    const root = this.shadowRoot;
    root.innerHTML = `<style>${CSS}</style>
      <div class="kop">
        <span class="menu"></span>
        <div class="titel">Media</div>
      </div>
      <nav class="tabs" role="tablist"></nav>
      <div class="scroll"><main></main></div>
      <div class="dialoog-laag" hidden></div>`;
    this._main = root.querySelector("main");
    this._scroll = root.querySelector(".scroll");
    this._tabs = root.querySelector(".tabs");
    this._dialoog = root.querySelector(".dialoog-laag");
    // Klik naast het venster sluit het; Escape ook.
    this._dialoog.addEventListener("click", (ev) => {
      if (ev.target === this._dialoog) this._sluitGeschiedenis();
    });
    root.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && this._geschiedenis) this._sluitGeschiedenis();
    });
    if (customElements.get("ha-menu-button")) {
      this._menu = document.createElement("ha-menu-button");
      this._menu.hass = this._hass;
      this._menu.narrow = this._narrow;
      this._menu.style.display = this._narrow ? "" : "none";
      root.querySelector(".menu").appendChild(this._menu);
    }
    root.addEventListener("click", (ev) => this._klik(ev));
    // Zonder luisteraar op touchstart toont Safari (iOS) geen :active.
    root.addEventListener("touchstart", () => {}, { passive: true });
    root.addEventListener("pointermove", (ev) => this._tip(ev));
    root.addEventListener("pointerdown", (ev) => this._tip(ev));
    root.addEventListener("pointerout", (ev) => {
      // Bij aanraken blijft de tooltip staan na het loslaten (anders zit de
      // vinger erop); een tik buiten de grafiek haalt hem weg.
      if (ev.pointerType === "touch") return;
      const vak = ev.target.closest?.(".tipvak");
      if (vak && ev.relatedTarget?.closest?.(".tipvak") !== vak) this._tip(null);
    });
    this._bouwBed(root);
    root.addEventListener("change", (ev) => this._wijziging(ev));
    this._scroll.addEventListener("scroll", () => (this._gescrold = Date.now()), { passive: true });
    root.addEventListener("focusout", () => {
      if (this._uitgesteld) setTimeout(() => this._render(), 0);
    });
    this._resize?.observe(this._main);
    this._sleutel = this._stateSleutel();
    this._render();
  }

  _laad() {
    this._laadt ??= this._laadNu().finally(() => (this._laadt = null));
    return this._laadt;
  }

  async _laadNu() {
    if (!this._hass) return;
    if (this._hass.connected === false) {
      this._herladen = true;
      return;
    }
    try {
      const data = await this._hass.callWS({ type: "media/data" });
      if (JSON.stringify(data) !== JSON.stringify(this._data)) this._data = data;
      this._fout = null;
      this._herladen = false;
    } catch (err) {
      if (verbindingWeg(err)) {
        this._herladen = true;
        return;
      }
      this._fout = foutTekst(err);
    }
    this._achtergrondRender();
  }

  _achtergrondRender() {
    const rust = SCROLL_RUST_MS - (Date.now() - (this._gescrold || 0));
    if (rust <= 0) {
      this._render();
      return;
    }
    if (!this._scrollWacht) {
      this._scrollWacht = setTimeout(() => {
        this._scrollWacht = null;
        this._achtergrondRender();
      }, rust);
    }
  }

  // Alleen opnieuw tekenen als een getoonde speler veranderde.
  _stateSleutel() {
    const states = this._hass?.states || {};
    if (!this._ids || this._idsVoor !== this._data) {
      this._ids = [...Object.values(this._data?.kamers || {}).flat(), ...(this._data?.cast || []), ...Object.values(VOLGT_TV), ...(this._data?.bedden || []).map((bed) => bed.licht).filter(Boolean)];
      this._idsVoor = this._data;
    }
    return this._ids.map((id) => states[id]?.last_updated || "").join("|");
  }

  // -- hulpjes --------------------------------------------------------------

  _st(id) {
    return id ? this._hass?.states?.[id] : undefined;
  }

  get _tz() {
    return this._hass?.config?.time_zone;
  }

  _tijd(t, opties = { hour: "2-digit", minute: "2-digit" }) {
    if (t === null || t === undefined) return "–";
    const d = new Date(t);
    if (Number.isNaN(d.getTime())) return "–";
    return d.toLocaleString("nl-NL", { timeZone: this._tz, ...opties });
  }

  _melding(tekst) {
    this.dispatchEvent(new CustomEvent("hass-notification", { detail: { message: tekst }, bubbles: true, composed: true }));
  }

  _navigeer(pad) {
    history.pushState(null, "", pad);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }

  // Diensten na elkaar; bij een fout stoppen en melden.
  async _diensten(stappen, sleutel) {
    this._bezig.add(sleutel);
    this._render();
    try {
      for (const [domein, dienst, data] of stappen) await this._hass.callService(domein, dienst, data);
    } catch (err) {
      this._melding(foutTekst(err));
    } finally {
      this._bezig.delete(sleutel);
      this._render();
    }
  }

  // -- events ---------------------------------------------------------------

  _klik(ev) {
    const doel = ev.target.closest("[data-actie]");
    if (!doel || doel.disabled) return;
    const waarde = doel.dataset.waarde;
    switch (doel.dataset.actie) {
      case "tab":
        this._tab = waarde;
        history.replaceState(null, "", `#${waarde}`);
        this._render();
        this._scroll.scrollTop = 0;
        break;
      case "media-aanuit":
      case "media-vorige":
      case "media-afspelen":
      case "media-volgende":
      case "media-dempen":
      case "media-zachter":
      case "media-harder":
        this._mediaActie(doel.dataset.actie, waarde);
        break;
      case "media-geschiedenis":
        this._openGeschiedenis(waarde);
        break;
      case "bed-licht":
        this._diensten([["light", "toggle", { entity_id: waarde }]], waarde);
        break;
      case "bed-open":
        this._losBed();
        if (this._uitgeklapt.has(waarde)) this._uitgeklapt.delete(waarde);
        else this._uitgeklapt.add(waarde);
        this._render();
        break;
      case "afstand-open":
        if (this._uitgeklapt.has(waarde)) this._uitgeklapt.delete(waarde);
        else this._uitgeklapt.add(waarde);
        this._render();
        break;
      case "tv-bron":
        if (doel.dataset.bron !== this._actieveTvBron(waarde, this._st(waarde)?.attributes?.source)) {
          this._diensten([["media_player", "select_source", { entity_id: waarde, source: doel.dataset.bron }]], waarde);
        }
        break;
      case "afstand-knop":
        this._afstandKnop(waarde, doel.dataset.commando);
        break;
      case "geschiedenis-sluit":
        this._sluitGeschiedenis();
        break;
      case "geschiedenis-bereik":
        if (this._geschiedenis && this._geschiedenis.bereik !== waarde) this._openGeschiedenis(this._geschiedenis.id, waarde);
        break;
      case "opties":
        this._navigeer("/config/integrations/integration/media");
        break;
      case "vernieuw":
        this._laad();
        break;
    }
  }

  _wijziging(ev) {
    const el = ev.target;
    if (el.dataset.veld === "bron") {
      el.blur();
      this._diensten([["media_player", "select_source", { entity_id: el.dataset.speler, source: el.value }]], el.dataset.speler);
    }
  }

  // -- render ---------------------------------------------------------------

  _render() {
    GEHEUGEN.data = this._data;
    if (!this._main || !this._hass) return;
    const actief = this.shadowRoot.activeElement;
    if (actief && ["INPUT", "SELECT", "TEXTAREA"].includes(actief.tagName)) {
      this._uitgesteld = true;
      return;
    }
    this._uitgesteld = false;
    vervang(this._tabs, KAMERS.map(
      ([id, naam, icon]) =>
        `<button role="tab" aria-selected="${id === this._tab}" class="${id === this._tab ? "actief" : ""}" data-actie="tab" data-waarde="${id}">${icoon(icon)}<span>${naam}</span></button>`,
    ).join(""));
    if (!this._data) {
      vervang(this._main, this._fout
        ? `<div class="kaart waarschuwing">De Media-integratie is niet geladen: ${esc(this._fout)} <button class="link" data-actie="vernieuw">Opnieuw</button></div>`
        : '<div class="kaart">Laden…</div>');
      return;
    }
    const fout = this._fout
      ? `<div class="kaart waarschuwing">Gegevens laden mislukt: ${esc(this._fout)} <button class="link" data-actie="vernieuw">Opnieuw</button></div>`
      : "";
    vervang(this._main, fout + this._kamer(this._tab));
    if (this._geschiedenis) this._renderDialoog();
  }

  // Grafiek met tooltip: `vind(x)` geeft voor een x in svg-eenheden
  // { html, boven, lijn?, punten?, vlak? } terug, of null voor geen tooltip.
  _tipVak(sleutel, W, svg, vind) {
    (this._tips ??= new Map()).set(sleutel, vind);
    return `<div class="tipvak" data-tip="${sleutel}" data-w="${W}">${svg}</div>`;
  }

  _tip(ev) {
    const vak = ev?.target?.closest?.(".tipvak");
    for (const oud of this.shadowRoot.querySelectorAll(".tip, .tip-lijn, .tip-punt, .tip-vlak")) {
      if (!vak || oud.parentNode !== vak) oud.remove();
    }
    if (!vak) return;
    const vind = this._tips?.get(vak.dataset.tip);
    const svg = vak.querySelector("svg");
    if (!vind || !svg) return;
    const rect = svg.getBoundingClientRect();
    const schaal = rect.width / Number(vak.dataset.w);
    const uit = vind((ev.clientX - rect.left) / schaal);
    vak.querySelectorAll(".tip-lijn, .tip-punt, .tip-vlak").forEach((e) => e.remove());
    if (!uit) {
      vak.querySelector(".tip")?.remove();
      return;
    }
    const maak = (klasse, css) => {
      const el = document.createElement("div");
      el.className = klasse;
      el.style.cssText = css;
      return el;
    };
    if (uit.vlak) {
      vak.prepend(maak("tip-vlak", `left:${uit.vlak.x1 * schaal}px;width:${(uit.vlak.x2 - uit.vlak.x1) * schaal}px;top:${uit.vlak.boven * schaal}px;height:${(uit.vlak.onder - uit.vlak.boven) * schaal}px`));
    }
    if (uit.lijn) {
      vak.appendChild(maak("tip-lijn", `left:${uit.lijn.x * schaal}px;top:${uit.lijn.boven * schaal}px;height:${(uit.lijn.onder - uit.lijn.boven) * schaal}px`));
      for (const p of uit.punten || []) {
        vak.appendChild(maak("tip-punt", `left:${uit.lijn.x * schaal}px;top:${p.y * schaal}px;background:${p.kleur}`));
      }
    }
    let tip = vak.querySelector(".tip");
    if (!tip) {
      tip = maak("tip", "");
      vak.appendChild(tip);
    }
    tip.innerHTML = uit.html;
    // Naast de muis, binnen de breedte van de grafiek.
    const px = ev.clientX - vak.getBoundingClientRect().left;
    const breed = tip.offsetWidth;
    tip.style.left = `${px + 14 + breed > vak.clientWidth ? Math.max(0, px - 14 - breed) : px + 14}px`;
    tip.style.top = `${(uit.boven ?? 0) * schaal}px`;
  }

  _tijdas(W, H, m, t0, t1, xt) {
    const urenBereik = (t1 - t0) / UUR;
    const stap = urenBereik <= 12 ? (W < 500 ? 2 : 1) : urenBereik <= 24 ? (W < 500 ? 6 : 3) : 12;
    const delen = [];
    const eerste = new Date(t0);
    eerste.setMinutes(0, 0, 0);
    for (let t = eerste.getTime() + UUR; t < t1; t += UUR) {
      const uur = Number(new Date(t).toLocaleString("en-GB", { timeZone: this._tz, hour: "2-digit", hour12: false }));
      if (uur % stap !== 0) continue;
      const xx = xt(t);
      const tekst = uur === 0 ? new Date(t).toLocaleString("nl-NL", { timeZone: this._tz, weekday: "short" }) : `${String(uur).padStart(2, "0")}:00`;
      delen.push(`<line x1="${xx}" x2="${xx}" y1="${H - m.b}" y2="${H - m.b + 4}" class="raster-lijn"/>`);
      delen.push(`<text x="${xx}" y="${H - 7}" class="as as-m">${tekst}</text>`);
    }
    return delen.join("");
  }

  // -- spelers --------------------------------------------------------------

  // Spelers van een kamer, in de volgorde uit de opties. Een Chromecast komt
  // alleen in beeld via de speler met dezelfde naam.
  _kamer(kamer) {
    return this._spelers(kamer) + (kamer === "slaapkamer" ? this._bedden() : "");
  }

  _spelers(kamer) {
    const hoofd = (this._data.kamers?.[kamer] || []).filter((id) => this._st(id));
    if (!hoofd.length) {
      return `<section class="kaart">Er staan nog geen spelers in deze kamer. ${this._optiesKnop()}</section>`;
    }
    // Ruimte voor een knop die maar een deel van de spelers heeft, zodat
    // geschiedenis, afstandsbediening en schakelaar op alle kaarten van de
    // kamer onder elkaar staan.
    this._plekken = {
      geschiedenis: hoofd.some((id) => this._heeftGeschiedenis(id)),
      afstand: true,
    };
    return `<section class="spelers">${hoofd.map((id) => this._speler(id)).join("")}</section>`;
  }

  _heeftGeschiedenis(id) {
    return !GEEN_GESCHIEDENIS.has(this._hass.entities?.[id]?.platform);
  }

  // Chromecast bij een speler: dezelfde naam (de soundbar meldt zich twee
  // keer, via zijn eigen integratie en via Cast).
  _castVoor(id) {
    const naam = (this._st(id)?.attributes?.friendly_name || "").trim().toLowerCase();
    if (!naam) return null;
    return (this._data?.cast || []).find(
      (c) => c !== id && (this._st(c)?.attributes?.friendly_name || "").trim().toLowerCase() === naam,
    ) || null;
  }

  // Bron van een tv met snelknoppen: de gemelde bron, of bij een doorgeefingang
  // (zie TV_DOORGEEF) het enige kastje dat aan staat.
  _actieveTvBron(id, bron) {
    const snel = TV_BRONNEN[id] || [];
    if (snel.some((s) => s.bron === bron)) return bron;
    if (!(TV_DOORGEEF[id] || []).includes(bron)) return null;
    const aan = snel.filter((s) => (s.spelers || []).some((p) => MEDIA_AAN.has(this._st(p)?.state)));
    return aan.length === 1 ? aan[0].bron : null;
  }

  // Er speelt iets via Chromecast (Cast staat "off" zolang er geen app draait).
  _castActief(id) {
    const st = id ? this._st(id) : null;
    return !!st && ["playing", "paused", "buffering", "idle", "on"].includes(st.state);
  }

  // Toestanden van een speler uit de geladen geschiedenis plus de live state.
  _mediaReeks(id, hist) {
    const reeks = hist?.reeksen?.[id] || [];
    const st = this._st(id);
    const t = Date.parse(st?.last_changed);
    const laatste = reeks[reeks.length - 1];
    if (st && Number.isFinite(t) && (!laatste || t > laatste.t || laatste.s !== st.state)) {
      return [...reeks, { t: Math.max(t, laatste?.t ?? 0), s: st.state, a: st.attributes }];
    }
    return reeks;
  }

  // Aaneengesloten perioden waarin de speler aan was.
  _mediaSessies(reeks, van, tot) {
    const sessies = [];
    let huidig = null;
    for (const p of reeks) {
      const aan = MEDIA_AAN.has(p.s);
      if (aan && !huidig) huidig = { van: Math.max(p.t, van), punten: [] };
      if (huidig && aan) huidig.punten.push(p);
      if (!aan && huidig) {
        huidig.tot = p.t;
        sessies.push(huidig);
        huidig = null;
      }
    }
    if (huidig) {
      huidig.tot = tot;
      huidig.loopt = true;
      sessies.push(huidig);
    }
    return sessies.filter((s) => s.tot > van);
  }

  // "19:42", of "gisteren 22:10" / "ma 21:05" als het niet vandaag was.
  _dagTijd(t) {
    const d = new Date(t);
    const vandaag = new Date();
    if (d.toDateString() === vandaag.toDateString()) return this._tijd(t);
    const gisteren = new Date(vandaag);
    gisteren.setDate(gisteren.getDate() - 1);
    if (d.toDateString() === gisteren.toDateString()) return `gisteren ${this._tijd(t)}`;
    return `${this._tijd(t, { weekday: "short", day: "numeric", month: "short" })} ${this._tijd(t)}`;
  }

  _speler(id) {
    const st = this._st(id);
    const a = st.attributes || {};
    const f = a.supported_features || 0;
    const naam = a.friendly_name || id;
    const weg = st.state === "unavailable" || st.state === "unknown";
    const aan = MEDIA_AAN.has(st.state);
    // Status van de tv als de speler zelf "uit" meldt (zie VOLGT_TV). Alleen
    // de weergave: bediening en schakelaar blijven van de speler zelf.
    const volgTv = VOLGT_TV[id] && !weg && !aan ? this._st(VOLGT_TV[id]) : null;
    const tvAan = !!volgTv && MEDIA_AAN.has(volgTv.state);
    const bezig = this._bezig.has(id) ? "disabled" : "";
    const tv = a.device_class === "tv";
    const apparaatIcoon = tv || a.device_class === "receiver" ? "mdi:television" : /soundbar/i.test(`${naam} ${id}`) ? "mdi:soundbar" : "mdi:speaker";
    // Speelt er iets via Chromecast, dan komen titel, hoes en afspeelknoppen
    // van de Cast-speler; aan/uit, volume en bron blijven van de speler zelf.
    const cast = this._castVoor(id);
    const viaCast = this._castActief(cast);
    const ca = viaCast ? this._st(cast).attributes || {} : null;
    const media = ca || a;
    const mediaId = viaCast ? cast : id;
    const mf = viaCast ? ca.supported_features || 0 : f;
    // Een tv meldt de ingang ook als titel ("HDMI 3/ARC"): dat staat al in de status.
    const titel = [media.media_title === a.source && !viaCast ? "" : media.media_title, media.media_artist || media.media_series_title].filter(Boolean).join(" · ");
    const snel = TV_BRONNEN[id] || [];
    const actieveBron = this._actieveTvBron(id, a.source);
    const bronNaam = (b) => snel.find((s) => s.bron === b)?.naam || b;
    const bron = viaCast ? `${ca.app_name || "Chromecast"} via Chromecast` : a.app_name || bronNaam(actieveBron || a.source) || "";
    const volume = getal(a.volume_level);
    const dempen = a.is_volume_muted === true;
    const castStatus = viaCast ? MEDIA_STATUS[this._st(cast).state] : null;
    const status = [
      viaCast ? castStatus : tvAan ? MEDIA_STATUS.on : MEDIA_STATUS[st.state] || st.state,
      aan || viaCast ? bron : tvAan ? `met ${volgTv.attributes?.friendly_name || "de tv"}` : "",
      aan && volume !== null ? (dempen ? "gedempt" : `volume ${Math.round(volume * 100)}%`) : "",
    ].filter(Boolean).join(" · ");
    const knop = (actie, icon, label, doel = id) =>
      `<button class="rond" data-actie="${actie}" data-waarde="${esc(doel)}" aria-label="${label}" ${this._bezig.has(doel) ? "disabled" : ""}>${icoon(icon)}</button>`;
    // Staat de speler uit, dan toch de vaste knoppen: wie er een indrukt,
    // krijgt een melding (zie _mediaActie). Aan geldt wat de speler kan.
    const uit = !(aan || viaCast);
    const bediening = uit
      ? [knop("media-vorige", "mdi:skip-previous", "Vorige"), knop("media-afspelen", "mdi:play", "Afspelen"), knop("media-volgende", "mdi:skip-next", "Volgende")]
      : [];
    if (!uit) {
      const speeltNu = this._st(mediaId).state === "playing";
      if (mf & MF.PREVIOUS_TRACK) bediening.push(knop("media-vorige", "mdi:skip-previous", "Vorige", mediaId));
      if (mf & (MF.PAUSE | MF.PLAY)) bediening.push(knop("media-afspelen", speeltNu ? "mdi:pause" : "mdi:play", speeltNu ? "Pauzeren" : "Afspelen", mediaId));
      if (mf & MF.NEXT_TRACK) bediening.push(knop("media-volgende", "mdi:skip-next", "Volgende", mediaId));
    }
    // Volume overal met drie knoppen: zachter, dempen, harder. Zachter en
    // harder werken ook bij een speler die alleen een volumestand kent
    // (Home Assistant zet die dan een stap lager of hoger).
    let volumeRij = "";
    if (uit || (aan && f & (MF.VOLUME_SET | MF.VOLUME_STEP | MF.VOLUME_MUTE))) {
      const stappen = uit || f & (MF.VOLUME_SET | MF.VOLUME_STEP);
      volumeRij = `<div class="volume">
        ${stappen ? knop("media-zachter", "mdi:volume-minus", "Zachter") : ""}
        ${uit || f & MF.VOLUME_MUTE ? knop("media-dempen", dempen ? "mdi:volume-off" : "mdi:volume-high", dempen ? "Geluid aan" : "Dempen") : ""}
        ${stappen ? knop("media-harder", "mdi:volume-plus", "Harder") : ""}
      </div>`;
    }
    const bronnen = Array.isArray(a.source_list) ? a.source_list : [];
    const snelBronnen = snel.filter((s) => bronnen.includes(s.bron));
    // Met snelknoppen geen keuzelijst: de knoppen zijn de bronkeuze.
    const bronKeuze = aan && f & MF.SELECT_SOURCE && bronnen.length && !snelBronnen.length
      ? `<label class="bron"><span class="sub">Bron</span><select data-veld="bron" data-speler="${esc(id)}" ${bezig}>
          ${a.source && !bronnen.includes(a.source) ? `<option value="${esc(a.source)}" selected>${esc(bronNaam(a.source))}</option>` : ""}
          ${bronnen.map((b) => `<option value="${esc(b)}" ${b === a.source ? "selected" : ""}>${esc(bronNaam(b))}</option>`).join("")}
        </select></label>`
      : "";
    const snelKeuze = aan && f & MF.SELECT_SOURCE && snelBronnen.length
      ? `<div class="tv-bron" role="group" aria-label="Ingang ${esc(naam)}" style="grid-template-columns:repeat(${snelBronnen.length},1fr)">
          ${snelBronnen.map((s) => `<button class="${s.bron === actieveBron ? "actief" : ""}" aria-pressed="${s.bron === actieveBron}" data-actie="tv-bron" data-waarde="${esc(id)}" data-bron="${esc(s.bron)}" ${bezig}>${esc(s.naam)}</button>`).join("")}
        </div>`
      : "";
    // LG Horizon geeft het plaatje elke paar seconden een nieuw adres
    // (&random=…), waardoor het steeds opnieuw geladen wordt: overslaan.
    const zonderHoes = !viaCast && GEEN_HOES.has(this._hass.entities?.[id]?.platform);
    const plaatje = (aan || viaCast) && media.entity_picture && !zonderHoes
      ? `<span class="hoes" style="background-image:url('${esc(media.entity_picture)}')"></span>`
      : `<span class="media-icoon ${aan || viaCast || tvAan ? "aan" : ""}">${icoon(apparaatIcoon)}</span>`;
    // Volgt de speler de tv, dan alleen een schakelaar om het casten te
    // stoppen: Cast "aanzetten" start alleen een lege app.
    const kanAan = VOLGT_TV[id] ? 0 : f & MF.TURN_ON, kanUit = f & MF.TURN_OFF;
    const afstand = weg ? null : this._afstandVoor(id);
    const afstandOpen = this._uitgeklapt.has(id);
    const aanUit = (aan ? kanUit : kanAan) && !weg
      ? `<button class="schakelaar ${aan ? "aan" : ""}" role="switch" aria-checked="${aan}" aria-label="${esc(naam)} ${aan ? "uit" : "aan"}zetten" data-actie="media-aanuit" data-waarde="${esc(id)}" ${bezig}><span></span></button>`
      : '<span class="plek schakel" aria-hidden="true"></span>';
    const plek = '<span class="plek klein" aria-hidden="true"></span>';
    const geschiedenis = this._heeftGeschiedenis(id)
      ? `<button class="rond klein" data-actie="media-geschiedenis" data-waarde="${esc(id)}" aria-label="Geschiedenis ${esc(naam)}" title="Geschiedenis">${icoon("mdi:history")}</button>`
      : this._plekken?.geschiedenis ? plek : "";
    // Elke bereikbare speler heeft deze knop, aan of uit. Zonder
    // afstandsbediening klapt hij de afspeel- en volumeknoppen uit.
    const afstandKnop = !weg
      ? `<button class="rond klein ${afstandOpen ? "actief" : ""}" data-actie="afstand-open" data-waarde="${esc(id)}" aria-label="Afstandsbediening ${esc(naam)}" aria-expanded="${afstandOpen}" title="Afstandsbediening">${icoon("mdi:remote")}</button>`
      : this._plekken?.afstand ? plek : "";
    return `<div class="speler ${aan || tvAan ? "aan" : ""} ${weg ? "weg" : ""}">
      <div class="lamp-kop">
        ${plaatje}
        <span class="lamp-tekst">
          <span class="lamp-naam">${esc(naam)}</span>
          <span class="sub">${esc(status)}</span>
          ${(aan || viaCast) && titel ? `<span class="media-titel">${esc(titel)}</span>` : ""}
        </span>
        ${geschiedenis}
        ${afstandKnop}
        ${aanUit}
      </div>
      ${snelKeuze}${bronKeuze}${!afstandOpen ? ""
        // Een afstandsbediening heeft eigen afspeel- en volumeknoppen.
        : afstand ? this._afstandsbediening(afstand, naam)
        : `${bediening.length ? `<div class="bediening">${bediening.join("")}</div>` : ""}${volumeRij}`}
    </div>`;
  }

  // -- bedden ---------------------------------------------------------------

  _bedden() {
    const bedden = this._data.bedden || [];
    return bedden.length ? `<section class="spelers">${bedden.map((bed) => this._bed(bed)).join("")}</section>` : "";
  }

  _bed(bed) {
    const open = this._uitgeklapt.has(bed.id);
    const beweegt = this._bedDruk?.bed === bed.id ? this._bedDruk.beweging : "";
    const weg = !bed.gekoppeld || !bed.beschikbaar;
    const licht = bed.gekoppeld && bed.beschikbaar && bed.licht ? this._st(bed.licht) : undefined;
    const lichtAan = licht?.state === "on";
    const status = !bed.gekoppeld ? "nog niet gekoppeld" : !bed.beschikbaar ? "niet beschikbaar" : beweegt ? `${BED_TEKST[beweegt]}…` : lichtAan ? "gereed · licht aan" : "gereed";
    // Licht in de motor: aan of uit, zonder uit te klappen.
    const lichtKnop = !licht ? "" :
      `<button class="rond bed-licht ${lichtAan ? "aan" : ""}" data-actie="bed-licht" data-waarde="${esc(bed.licht)}" aria-pressed="${lichtAan}" aria-label="${esc(bed.naam)}: licht ${lichtAan ? "uit" : "aan"}" ${this._bezig.has(bed.licht) || licht.state === "unavailable" ? "disabled" : ""}>${icoon(lichtAan ? "mdi:lightbulb" : "mdi:lightbulb-outline")}</button>`;
    const inhoud = !open ? ""
      : !bed.gekoppeld ? `<div class="bed-uitleg"><p class="sub">Voeg het bed toe in Adjustable Bed en kies het daarna in de opties van Media.</p>${this._optiesKnop()}</div>`
      : !bed.beschikbaar ? '<div class="bed-uitleg"><p class="sub">Adjustable Bed is niet geladen voor dit bed.</p></div>'
      : this._bedBediening(bed, beweegt);
    return `<div class="speler ${weg && !open ? "weg" : ""}">
      <div class="lamp-kop">
        <button class="lamp-kop bed-kop" data-actie="bed-open" data-waarde="${esc(bed.id)}" aria-expanded="${open}">
          <span class="media-icoon ${beweegt ? "aan" : ""}">${icoon("mdi:bed-outline")}</span>
          <span class="lamp-tekst">
            <span class="lamp-naam">${esc(bed.naam)}</span>
            <span class="sub">${status}</span>
          </span>
          ${icoon(open ? "mdi:chevron-up" : "mdi:chevron-down", "bed-pijltje")}
        </button>
        ${lichtKnop}
      </div>
      ${inhoud}
    </div>`;
  }

  // Zijaanzicht met de pijlen eromheen. De tekening toont welk deel beweegt,
  // niet de stand: die geeft het bed niet door.
  _bedBediening(bed, beweegt) {
    const deel = beweegt.split("_")[0];
    const rug = deel === "rug" || deel === "samen" ? "beweegt" : "";
    const benen = deel === "benen" || deel === "samen" ? "beweegt" : "";
    return `<div class="bed" role="group" aria-label="${esc(bed.naam)} verstellen">
      <svg viewBox="0 0 280 252" aria-hidden="true">
        <rect x="12" y="90" width="8" height="94" rx="3"/><rect x="20" y="164" width="242" height="10" rx="3"/><rect x="250" y="174" width="8" height="10"/>
        <line x1="112" y1="148" x2="150" y2="148"/>
        <line class="${rug}" x1="112" y1="148" x2="42" y2="106"/>
        <line class="kussen" x1="50" y1="94" x2="68" y2="105"/>
        <line class="${benen}" x1="150" y1="148" x2="194" y2="123"/><line class="${benen}" x1="194" y1="123" x2="250" y2="142"/>
        <text x="34" y="77">Rug</text><text x="140" y="77">Samen</text><text x="246" y="77">Benen</text>
      </svg>
      ${BED_PIJLEN.map(([id, icon, plek, tekst]) =>
        `<button class="bed-knop ${plek} ${beweegt === id ? "actief" : ""}" data-bed="${esc(bed.id)}" data-beweging="${id}" aria-label="${tekst}, ingedrukt houden">${icoon(icon)}</button>`).join("")}
    </div>`;
  }

  // Indrukken en loslaten, met vinger, muis of toetsenbord. Loslaten telt
  // overal: ook naast de knop, bij een gebaar van het systeem of als het
  // venster naar de achtergrond gaat.
  _bouwBed(root) {
    const knop = (ev) => ev.target.closest?.(".bed-knop");
    root.addEventListener("pointerdown", (ev) => {
      const doel = knop(ev);
      if (!doel || ev.button !== 0 || !ev.isPrimary) return;
      ev.preventDefault();
      doel.setPointerCapture?.(ev.pointerId);
      this._drukBed(doel, ev.pointerId);
    });
    for (const soort of ["pointerup", "pointercancel", "lostpointercapture"]) {
      root.addEventListener(soort, (ev) => {
        if (this._bedDruk && this._bedDruk.aanwijzer === ev.pointerId) this._losBed();
      });
    }
    root.addEventListener("keydown", (ev) => {
      const doel = knop(ev);
      if (!doel || ![" ", "Enter"].includes(ev.key)) return;
      ev.preventDefault();
      if (!ev.repeat) this._drukBed(doel, "toets");
    });
    for (const soort of ["keyup", "focusout"]) {
      root.addEventListener(soort, () => {
        if (this._bedDruk?.aanwijzer === "toets") this._losBed();
      });
    }
    // Lang drukken opent anders een menu.
    root.addEventListener("contextmenu", (ev) => knop(ev) && ev.preventDefault());
  }

  _drukBed(doel, aanwijzer) {
    if (this._bedDruk) return;
    const druk = {
      bed: doel.dataset.bed,
      beweging: doel.dataset.beweging,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`,
      aanwijzer,
    };
    this._bedDruk = druk;
    this._stuurBed(druk, true);
    druk.timer = setInterval(() => this._stuurBed(druk, false), BED_HERHAAL_MS);
    this._render();
  }

  async _stuurBed(druk, start) {
    try {
      const antwoord = await this._hass.callWS({ type: "media/bed_beweeg", bed: druk.bed, beweging: druk.beweging, druk: druk.id, start });
      if (this._bedDruk !== druk || antwoord.actief) return;
      this._losBed();
      if (antwoord.fout) this._melding(antwoord.fout);
    } catch (err) {
      if (this._bedDruk !== druk) return;
      this._losBed();
      this._melding(verbindingWeg(err) ? "Geen verbinding met Home Assistant" : foutTekst(err));
    }
  }

  _losBed() {
    const druk = this._bedDruk;
    if (!druk) return;
    this._bedDruk = null;
    clearInterval(druk.timer);
    // Komt dit niet aan, dan stopt Home Assistant het bed zelf na een seconde.
    this._hass.callWS({ type: "media/bed_los", bed: druk.bed, druk: druk.id }).catch(() => {});
    this._render();
  }

  // Afstandsbediening bij een speler: de remote-entiteit van hetzelfde
  // apparaat, alleen van integraties waarvan de toetsnamen bekend zijn. Bij
  // een integratie zonder remote-entiteit (`eigen`) de speler zelf.
  _afstandVoor(id) {
    if (AFSTAND_TOETSEN[this._hass?.entities?.[id]?.platform]?.eigen) return id;
    const apparaat = this._hass?.entities?.[id]?.device_id;
    if (!apparaat) return null;
    return Object.values(this._hass.entities).find(
      (e) => e.device_id === apparaat && e.entity_id.startsWith("remote.") && AFSTAND_TOETSEN[e.platform],
    )?.entity_id || null;
  }

  // Knoppen meteen doorsturen, zonder de knoppen tussendoor uit te schakelen:
  // snel achter elkaar drukken moet kunnen.
  async _afstandKnop(remote, commando) {
    const toetsen = AFSTAND_TOETSEN[this._hass.entities?.[remote]?.platform];
    const [domein, dienst, veld] = toetsen?.dienst || ["remote", "send_command", "command"];
    try {
      await this._hass.callService(domein, dienst, { entity_id: remote, [veld]: commando });
    } catch (err) {
      this._melding(foutTekst(err));
    }
  }

  _afstandsbediening(remote, naam) {
    const toetsen = AFSTAND_TOETSEN[this._hass.entities[remote]?.platform];
    const k = (rol) => {
      const [commando, icon, label] = toetsen[rol];
      return `<button class="rond" data-actie="afstand-knop" data-waarde="${esc(remote)}" data-commando="${commando}" aria-label="${label}" title="${label}">${icoon(icon)}</button>`;
    };
    const d = (rol, klasse) => {
      const [commando, icon, label] = toetsen[rol];
      return `<button class="${klasse}" data-actie="afstand-knop" data-waarde="${esc(remote)}" data-commando="${commando}" aria-label="${label}">${rol === "ok" ? "OK" : icoon(icon)}</button>`;
    };
    const rij = (rollen) => `<div class="afstand-rij">${rollen.map((rol) => k(rol)).join("")}</div>`;
    return `<div class="afstand" role="group" aria-label="Afstandsbediening ${esc(naam)}">
      ${rij(toetsen.boven)}
      <div class="dpad">
        ${d("op", "dpad-knop boven")}${d("links", "dpad-knop links")}${d("ok", "dpad-ok")}${d("rechts", "dpad-knop rechts")}${d("neer", "dpad-knop onder")}
      </div>
      ${rij(toetsen.onder)}
    </div>`;
  }

  _mediaActie(actie, id) {
    const st = this._st(id);
    if (!st) return;
    // Knoppen staan er ook als de speler uit staat; dan alleen een melding.
    if (actie !== "media-aanuit" && !MEDIA_AAN.has(st.state)) {
      const naam = st.attributes.friendly_name || id;
      this._melding(VOLGT_TV[id] ? `${naam} is pas te bedienen als er iets via Cast speelt` : `${naam} staat uit`);
      return;
    }
    const d = { entity_id: id };
    // Kent de speler geen eigen volumestappen (de soundbar via Cast), dan
    // zelf de stand zetten: Home Assistant zou stappen van 10% nemen.
    const f = st.attributes.supported_features || 0;
    const volume = getal(st.attributes.volume_level);
    if ((actie === "media-zachter" || actie === "media-harder") && !(f & MF.VOLUME_STEP) && f & MF.VOLUME_SET && volume !== null) {
      const nieuw = Math.min(1, Math.max(0, volume + (actie === "media-harder" ? VOLUME_STAP : -VOLUME_STAP)));
      this._diensten([["media_player", "volume_set", { ...d, volume_level: Math.round(nieuw * 100) / 100 }]], id);
      return;
    }
    const stap = {
      "media-aanuit": ["media_player", MEDIA_AAN.has(st.state) ? "turn_off" : "turn_on", d],
      "media-vorige": ["media_player", "media_previous_track", d],
      "media-afspelen": ["media_player", "media_play_pause", d],
      "media-volgende": ["media_player", "media_next_track", d],
      "media-dempen": ["media_player", "volume_mute", { ...d, is_volume_muted: st.attributes.is_volume_muted !== true }],
      "media-zachter": ["media_player", "volume_down", d],
      "media-harder": ["media_player", "volume_up", d],
    }[actie];
    if (stap) this._diensten([stap], id);
  }

  // -- geschiedenisvenster --------------------------------------------------

  _openGeschiedenis(id, bereik = "dag") {
    this._geschiedenis = { id, bereik, data: null };
    this._renderDialoog();
    this._laadGeschiedenis();
  }

  _sluitGeschiedenis() {
    this._geschiedenis = null;
    this._renderDialoog();
  }

  async _laadGeschiedenis() {
    const g = this._geschiedenis;
    if (!g) return;
    const cast = this._castVoor(g.id);
    const nu = Date.now();
    const van = nu - (g.bereik === "week" ? 7 * DAG : DAG);
    let ruw = null;
    try {
      // Volledige rijen: bron, app, titel en volume horen bij de geschiedenis.
      ruw = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(van).toISOString(),
        end_time: new Date(nu).toISOString(),
        entity_ids: cast ? [g.id, cast] : [g.id],
        minimal_response: false,
        no_attributes: false,
        significant_changes_only: false,
      });
    } catch (err) {
      if (this._geschiedenis === g) g.fout = foutTekst(err);
    }
    if (this._geschiedenis !== g) return;
    g.data = { van, tot: nu, reeks: mediaRijen(ruw?.[g.id]), castId: cast, cast: cast ? mediaRijen(ruw?.[cast]) : [] };
    this._renderDialoog();
  }

  _renderDialoog() {
    if (!this._dialoog) return;
    const g = this._geschiedenis;
    this._dialoog.hidden = !g;
    if (!g) {
      vervang(this._dialoog, "");
      return;
    }
    const st = this._st(g.id);
    const naam = st?.attributes?.friendly_name || g.id;
    const segment = `<div class="segment">${[["dag", "24 uur"], ["week", "7 dagen"]].map(
      ([id, label]) => `<button class="${id === g.bereik ? "actief" : ""}" data-actie="geschiedenis-bereik" data-waarde="${id}">${label}</button>`,
    ).join("")}</div>`;
    let inhoud;
    if (g.fout) inhoud = `<p class="sub">Geschiedenis laden mislukt: ${esc(g.fout)}</p>`;
    else if (!g.data) inhoud = '<p class="sub">Laden…</p>';
    else inhoud = this._geschiedenisInhoud(g);
    vervang(this._dialoog, `<div class="dialoog" role="dialog" aria-modal="true" aria-label="Geschiedenis ${esc(naam)}">
      <div class="dialoog-kop">
        <div><div class="label">Geschiedenis</div><h2>${esc(naam)}</h2></div>
        <button class="rond" data-actie="geschiedenis-sluit" aria-label="Sluiten">${icoon("mdi:close")}</button>
      </div>
      ${segment}
      ${inhoud}
    </div>`);
  }

  _geschiedenisInhoud(g) {
    const { van, tot } = g.data;
    // De live toestand erbij, alsof die nu nog geldt.
    const reeks = this._mediaReeks(g.id, { reeksen: { [g.id]: g.data.reeks } });
    const sessies = this._mediaSessies(reeks, van, tot);
    const totaal = som(sessies.map((s) => s.tot - Math.max(s.van, van)));
    // Tijdlijn per toestand.
    const W = Math.max(260, Math.min(640, (this._main?.clientWidth || 360) - 40));
    const H = 58;
    const m = { l: 4, r: 4, t: 6, b: 22 };
    const xt = (t) => m.l + ((Math.max(van, Math.min(tot, t)) - van) / (tot - van)) * (W - m.l - m.r);
    const stukken = [];
    reeks.forEach((p, i) => {
      const eind = reeks[i + 1]?.t ?? tot;
      if (eind > van) stukken.push({ van: Math.max(p.t, van), tot: eind, s: p.s });
    });
    const tijdlijn = stukken.map((s) => `<rect x="${xt(s.van).toFixed(1)}" y="${m.t}" width="${Math.max(0.5, xt(s.tot) - xt(s.van)).toFixed(1)}" height="${H - m.t - m.b}" style="fill:${MEDIA_KLEUR[s.s] || MEDIA_KLEUR.off}"/>`);
    tijdlijn.push(g.bereik === "dag" ? this._tijdas(W, H, m, van, tot, xt) : this._dagas(W, H, m, van, tot, xt));
    const perToestand = {};
    for (const s of stukken) perToestand[s.s] = (perToestand[s.s] || 0) + (s.tot - s.van);
    const legenda = ["playing", "paused", "on", "off", "unavailable"]
      .filter((s) => perToestand[s] || (s === "on" && perToestand.idle))
      .map((s) => `<span><i style="background:${MEDIA_KLEUR[s]}"></i>${MEDIA_STATUS[s]} ${uren((perToestand[s] || 0) + (s === "on" ? perToestand.idle || 0 : 0))}</span>`)
      .join("");
    // Volume over de tijd (alleen als het apparaat dat meldt).
    const volumes = reeks.filter((p) => getal(p.a?.volume_level) !== null && MEDIA_AAN.has(p.s));
    let volumeGrafiek = "";
    if (volumes.length) {
      const VH = 102;
      const vm = { l: 32, r: 4, t: 20, b: 22 };
      const vx = (t) => vm.l + ((Math.max(van, Math.min(tot, t)) - van) / (tot - van)) * (W - vm.l - vm.r);
      const vy = (v) => vm.t + (1 - v) * (VH - vm.t - vm.b);
      const delen = [0, 0.5, 1].map((v) => `<line x1="${vm.l}" x2="${W - vm.r}" y1="${vy(v)}" y2="${vy(v)}" class="raster-lijn"/><text x="${vm.l - 4}" y="${vy(v) + 4}" class="as as-l">${v * 100}</text>`);
      delen.push(`<text x="${vm.l - 4}" y="${vm.t - 10}" class="as as-l">%</text>`);
      // Een lijn per sessie: als het apparaat uit is, is er geen volume.
      for (const s of sessies) {
        const punten = reeks.filter((p) => p.t >= s.van - 1 && p.t < s.tot && MEDIA_AAN.has(p.s) && getal(p.a?.volume_level) !== null);
        if (!punten.length) continue;
        let pad = "";
        punten.forEach((p, i) => {
          const v = p.a.is_volume_muted ? 0 : getal(p.a.volume_level);
          const x = vx(Math.max(p.t, s.van));
          pad += i === 0 ? `M${x.toFixed(1)} ${vy(v).toFixed(1)}` : `H${x.toFixed(1)}V${vy(v).toFixed(1)}`;
        });
        pad += `H${vx(s.tot).toFixed(1)}`;
        delen.push(`<path d="${pad}" class="volume-lijn"/>`);
      }
      delen.push(g.bereik === "dag" ? this._tijdas(W, VH, vm, van, tot, vx) : this._dagas(W, VH, vm, van, tot, vx));
      const svg = `<svg width="${W}" height="${VH}" viewBox="0 0 ${W} ${VH}" role="img" aria-label="Volume">${delen.join("")}</svg>`;
      const tip = this._tipVak("volume", W, svg, (x) => {
        if (x < vm.l || x > W - vm.r) return null;
        const t = van + ((x - vm.l) / (W - vm.l - vm.r)) * (tot - van);
        const s = sessies.find((d) => d.van <= t && t < d.tot);
        if (!s) return null;
        let p = null;
        for (const q of volumes) {
          if (q.t > t) break;
          if (q.t >= s.van - 1) p = q;
        }
        if (!p) return null;
        const v = p.a.is_volume_muted ? 0 : getal(p.a.volume_level);
        return {
          html: `<div class="kopregel">${esc(this._dagTijd(t))}</div>
            <div class="waarde"><i style="background:var(--me-groen)"></i>volume<b>${p.a.is_volume_muted ? "gedempt" : `${Math.round(v * 100)}%`}</b></div>`,
          lijn: { x, boven: vm.t, onder: VH - vm.b },
          punten: [{ y: vy(v), kleur: "var(--me-groen)" }],
          boven: vm.t,
        };
      });
      volumeGrafiek = `<h3>Volume</h3><div class="grafiek">${tip}</div>`;
    }
    // Wat er via Chromecast speelde, hoort bij de sessie waarin het viel.
    const castReeks = g.data.castId ? this._mediaReeks(g.data.castId, { reeksen: { [g.data.castId]: g.data.cast } }) : [];
    // Elk Cast-stuk loopt tot de volgende rij; het telt mee als het overlapt.
    const castStukken = castReeks
      .map((p, i) => ({ ...p, eind: castReeks[i + 1]?.t ?? tot, cast: true }))
      .filter((p) => ["playing", "paused", "idle", "on", "buffering"].includes(p.s));
    for (const s of sessies) {
      s.punten = [...s.punten, ...castStukken.filter((p) => p.t < s.tot && p.eind > s.van)];
    }
    const lijst = sessies.slice().reverse().map((s) => {
      const bronnen = [...new Set(s.punten.map((p) => (p.cast ? `${p.a?.app_name || "Chromecast"} via Chromecast` : p.a?.app_name || p.a?.source)).filter(Boolean))];
      const titels = [...new Set(s.punten.map((p) => [p.a?.media_title, p.a?.media_artist || p.a?.media_series_title].filter(Boolean).join(" · ")).filter(Boolean))];
      const vols = s.punten.filter((p) => !p.cast).map((p) => getal(p.a?.volume_level)).filter((v) => v !== null);
      const detail = [
        bronnen.slice(0, 3).join(", "),
        vols.length ? `volume ${Math.round(Math.min(...vols) * 100)}${Math.min(...vols) !== Math.max(...vols) ? `–${Math.round(Math.max(...vols) * 100)}` : ""}%` : "",
      ].filter(Boolean).join(" · ");
      return `<div class="sessie">
        <div class="rij"><span>${this._dagTijd(Math.max(s.van, van))} – ${s.loopt ? "nu" : this._tijd(s.tot)}</span><span class="sub">${uren(s.tot - Math.max(s.van, van))}</span></div>
        ${detail ? `<div class="sub">${esc(detail)}</div>` : ""}
        ${titels.length ? `<div class="sub media-titel">${esc(titels.slice(0, 3).join(" / "))}${titels.length > 3 ? ` en ${titels.length - 3} meer` : ""}</div>` : ""}
      </div>`;
    }).join("");
    return `
      <div class="dialoog-tegels">
        <div><div class="label">Aan</div><div class="middel">${uren(totaal)}</div></div>
        <div><div class="label">Keer aangezet</div><div class="middel">${sessies.filter((s) => s.van > van).length}</div></div>
        ${perToestand.playing ? `<div><div class="label">Afgespeeld</div><div class="middel">${uren(perToestand.playing)}</div></div>` : ""}
      </div>
      <div class="grafiek">${this._tipVak("toestand", W, `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Toestand">${tijdlijn.join("")}</svg>`, (x) => {
        const t = van + ((x - m.l) / (W - m.l - m.r)) * (tot - van);
        const s = stukken.find((d) => d.van <= t && t < d.tot);
        if (!s) return null;
        return {
          html: `<div class="kopregel"><i style="background:${MEDIA_KLEUR[s.s] || MEDIA_KLEUR.off}"></i>${esc(MEDIA_STATUS[s.s] || s.s)}</div>
            <div>${esc(this._dagTijd(s.van))} – ${s.tot >= tot ? "nu" : esc(this._dagTijd(s.tot))}</div>
            <div>Duur: ${uren(s.tot - s.van)}${s.van <= van ? " (of langer)" : ""}</div>`,
          boven: H - m.b + 4,
        };
      })}</div>
      <div class="legenda">${legenda}</div>
      ${volumeGrafiek}
      <h3>Sessies</h3>
      ${lijst || '<p class="sub">In deze periode niet aan geweest.</p>'}`;
  }

  // Dagen als as (voor 7 dagen).
  _dagas(W, H, m, t0, t1, xt) {
    const delen = [];
    const d = new Date(t0);
    d.setHours(0, 0, 0, 0);
    for (d.setDate(d.getDate() + 1); d.getTime() < t1; d.setDate(d.getDate() + 1)) {
      const x = xt(d.getTime());
      delen.push(`<line x1="${x}" x2="${x}" y1="${m.t}" y2="${H - m.b + 4}" class="raster-lijn"/>`);
      delen.push(`<text x="${x + 3}" y="${H - 7}" class="as">${this._tijd(d.getTime(), { weekday: "short" })}</text>`);
    }
    return delen.join("");
  }

  _optiesKnop() {
    return this._hass?.user?.is_admin ? '<div class="knoppen"><button class="knop" data-actie="opties">Opties wijzigen</button></div>' : "";
  }
}

const CSS = `
  :host {
    --me-warm: #ff9800;
    --me-groen: var(--success-color, #2fb46e);
    /* Donkerder groen: witte tekst erop haalt een contrast van 4,5:1. */
    --me-groen-vol: var(--paneel-knop-kleur, color-mix(in srgb, var(--me-groen) 78%, #000));
    --me-op-groen: var(--paneel-knop-tekst, #fff);
    --me-link: color-mix(in srgb, var(--primary-color) 60%, var(--primary-text-color));
    --me-rand: var(--divider-color, rgba(127,127,127,.25));
    --me-kaart: var(--card-background-color, var(--ha-card-background, #fff));
    display: flex;
    flex-direction: column;
    height: 100%;
    padding-left: var(--safe-area-content-inset-left, 0px);
    padding-right: var(--safe-area-content-inset-right, 0px);
    box-sizing: border-box;
    background: var(--primary-background-color);
    color: var(--primary-text-color);
    font-family: var(--paper-font-body1_-_font-family, Roboto, system-ui, sans-serif);
    -webkit-font-smoothing: antialiased;
    font-variant-numeric: tabular-nums;
  }
  * { box-sizing: border-box; }
  button:active:not(:disabled) { opacity: .6; }
  .kop {
    flex: none;
    display: flex; align-items: center; gap: 4px;
    --me-veilig-boven: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
    height: calc(var(--header-height, 56px) + var(--me-veilig-boven));
    padding: var(--me-veilig-boven) 12px 0;
    background: var(--app-header-background-color, var(--primary-color));
    color: var(--app-header-text-color, #fff);
  }
  .titel { font-size: 20px; font-weight: 400; margin-left: 4px; }
  .tabs {
    flex: none;
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px;
    padding: 8px max(8px, calc((100% - 944px) / 2));
    background: var(--primary-background-color);
    border-bottom: 1px solid var(--me-rand);
  }
  .scroll { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain; }
  .tabs button {
    min-height: 40px; border-radius: 20px; border: 1px solid var(--me-rand);
    background: var(--me-kaart); color: var(--primary-text-color);
    font: inherit; font-size: 14px; cursor: pointer; padding: 0 6px;
    display: flex; align-items: center; justify-content: center; gap: 6px;
  }
  .tabs .mdi { width: 18px; height: 18px; flex: none; }
  .tabs button.actief { background: var(--me-groen-vol); border-color: var(--me-groen-vol); color: var(--me-op-groen); font-weight: 500; }
  main {
    max-width: 960px; margin: 0 auto;
    padding: 12px 12px calc(24px + env(safe-area-inset-bottom));
    display: grid; gap: 12px;
    grid-template-columns: minmax(0, 1fr);
  }
  h2 { font-size: 16px; font-weight: 500; margin: 0 0 8px; }
  .kaart {
    background: var(--me-kaart); border-radius: var(--ha-card-border-radius, 12px);
    border: 1px solid var(--me-rand); padding: 14px 16px;
    box-shadow: var(--ha-card-box-shadow, none);
  }
  .kaart.waarschuwing { border-color: var(--warning-color, #e6a100); }
  .sub.fout { color: var(--error-color, #db4437); }
  .label { font-size: 12px; color: var(--secondary-text-color); display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .sub { font-size: 13px; color: var(--secondary-text-color); margin: 4px 0 0; line-height: 1.4; }
  .middel { font-size: 18px; font-weight: 500; margin-top: 2px; }
  .rij { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }

  .mdi { width: 24px; height: 24px; fill: currentColor; display: block; }

  .knop, .segment button, .link, .schakelaar { -webkit-tap-highlight-color: transparent; }
  .knop {
    min-height: 44px; padding: 0 18px; border-radius: 22px; border: none;
    background: var(--me-groen-vol); color: var(--me-op-groen); font: inherit; font-weight: 500; cursor: pointer;
  }
  .knop:disabled { opacity: .5; cursor: default; }
  .knoppen { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
  .link { background: none; border: none; color: var(--me-link); font: inherit; text-decoration: underline; cursor: pointer; }

  .segment { display: grid; grid-template-columns: 1fr 1fr; border: 1px solid var(--me-rand); border-radius: 22px; overflow: hidden; }
  .segment button { min-height: 38px; border: none; background: transparent; color: var(--primary-text-color); font: inherit; font-size: 14px; cursor: pointer; padding: 0 4px; }
  .segment button.actief { background: var(--me-groen-vol); color: var(--me-op-groen); }
  .segment button:disabled { opacity: .5; cursor: default; }
  /* Ingangen als losse brede knoppen; de actieve is groen. */
  .tv-bron { display: grid; gap: 8px; margin-top: 10px; }
  .tv-bron button {
    min-height: 44px; padding: 0 8px; border-radius: 22px; border: 1px solid var(--me-rand);
    background: transparent; color: var(--primary-text-color); font: inherit; font-size: 14px; cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .tv-bron button.actief { background: var(--me-groen-vol); border-color: var(--me-groen-vol); color: var(--me-op-groen); font-weight: 500; }
  .tv-bron button:disabled { opacity: .5; cursor: default; }

  .lamp-kop { display: flex; align-items: center; gap: 8px; }
  /* Kolom expliciet begrensd: anders rekent Safari de kolom uit op de
     volle breedte van de titel en schuift de tekst over de knoppen. */
  .lamp-tekst { display: grid; grid-template-columns: minmax(0, 1fr); min-width: 0; }
  .lamp-naam { font-size: 15px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .lamp-tekst .sub { margin: 0; overflow-wrap: anywhere; }
  .schakelaar {
    flex: none; width: 52px; height: 32px; border-radius: 16px; border: none; padding: 0;
    background: var(--me-rand); position: relative; cursor: pointer; transition: background .2s;
  }
  .schakelaar span {
    position: absolute; top: 4px; left: 4px; width: 24px; height: 24px; border-radius: 50%;
    background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.3); transition: transform .2s;
  }
  .schakelaar.aan { background: var(--me-groen); }
  .schakelaar.aan span { transform: translateX(20px); }
  .schakelaar:disabled { opacity: .5; cursor: default; }
  .spelers { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; align-items: start; }
  .rond.klein { width: 36px; height: 36px; flex: none; color: var(--secondary-text-color); }
  .plek { flex: none; height: 1px; }
  .plek.klein { width: 36px; }
  .plek.schakel { width: 52px; }
  .rond.klein .mdi { width: 20px; height: 20px; }
  .dialoog-laag { position: fixed; inset: 0; z-index: 10; background: rgba(0, 0, 0, .5); display: flex; align-items: center; justify-content: center; padding: max(12px, env(safe-area-inset-top)) 12px max(12px, env(safe-area-inset-bottom)); }
  .dialoog-laag[hidden] { display: none; }
  .dialoog { background: var(--me-kaart); color: var(--primary-text-color); border-radius: 16px; width: min(680px, 100%); max-height: 100%; overflow-y: auto; padding: 16px; box-sizing: border-box; box-shadow: 0 8px 32px rgba(0, 0, 0, .4); }
  .dialoog-kop { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 12px; }
  .dialoog-kop h2 { margin: 2px 0 0; }
  .dialoog h3 { font-size: 14px; font-weight: 500; margin: 16px 0 6px; }
  .dialoog .segment { margin-bottom: 12px; }
  .dialoog-tegels { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px; }
  .sessie { padding: 8px 0; border-top: 1px solid var(--me-rand); }
  .volume-lijn { fill: none; stroke: var(--me-groen); stroke-width: 2; }
  .speler { background: var(--me-kaart); border: 1px solid var(--me-rand); border-radius: var(--ha-card-border-radius, 12px); padding: 10px 12px; }
  .speler.weg { opacity: .6; }
  .speler .lamp-kop { gap: 10px; }
  .media-icoon { flex: none; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent); color: var(--secondary-text-color); }
  .media-icoon.aan { background: color-mix(in srgb, var(--me-groen) 18%, transparent); color: var(--me-groen); }
  .hoes { flex: none; width: 56px; height: 56px; border-radius: 8px; background: center / cover no-repeat var(--me-rand); }
  .speler .lamp-tekst { flex: 1 1 0; }
  @media (max-width: 400px) { .hoes { width: 44px; height: 44px; } }
  .media-titel { display: block; font-size: 13px; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .bediening { display: flex; justify-content: center; gap: 16px; margin-top: 10px; }
  .rond { width: 44px; height: 44px; border-radius: 50%; border: 1px solid var(--me-rand); background: none; color: var(--primary-text-color); cursor: pointer; display: grid; place-items: center; -webkit-tap-highlight-color: transparent; }
  .rond:disabled { opacity: .5; cursor: default; }
  /* Zelfde maat als de afspeelknoppen erboven: knoppen onder elkaar. */
  .volume { display: flex; justify-content: center; align-items: center; gap: 16px; margin-top: 10px; }
  .rond.klein.actief { color: var(--primary-color); border-color: var(--primary-color); }
  .afstand { display: flex; flex-direction: column; align-items: center; gap: 14px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--me-rand); }
  .afstand-rij { display: flex; justify-content: center; gap: 16px; }
  .afstand .rond:active, .dpad button:active { background: color-mix(in srgb, var(--primary-color) 18%, transparent); }
  .dpad {
    position: relative; width: 176px; height: 176px; border-radius: 50%;
    background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
    border: 1px solid var(--me-rand);
  }
  .dpad button { position: absolute; border: none; background: none; color: var(--primary-text-color); cursor: pointer; display: grid; place-items: center; border-radius: 50%; -webkit-tap-highlight-color: transparent; }
  .dpad-knop { width: 52px; height: 52px; }
  .dpad-knop .mdi { width: 30px; height: 30px; }
  .dpad-knop.boven { top: 4px; left: 62px; }
  .dpad-knop.onder { bottom: 4px; left: 62px; }
  .dpad-knop.links { left: 4px; top: 62px; }
  .dpad-knop.rechts { right: 4px; top: 62px; }
  .dpad-ok {
    left: 50px; top: 50px; width: 76px; height: 76px; font: 600 15px/1 inherit;
    background: var(--me-kaart) !important; border: 1px solid var(--me-rand) !important;
  }

  .bed-kop { flex: 1; min-width: 0; padding: 0; border: none; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .bed-pijltje { flex: none; color: var(--secondary-text-color); }
  .bed-licht { flex: none; }
  .bed-licht.aan { background: color-mix(in srgb, var(--me-warm) 22%, var(--me-kaart)); border-color: var(--me-warm); color: var(--me-warm); }
  .bed-uitleg { margin-top: 10px; padding-top: 8px; border-top: 1px solid var(--me-rand); }
  .bed { position: relative; width: 280px; max-width: 100%; height: 252px; margin: 12px auto 4px; }
  .bed > svg { position: absolute; top: 0; left: 50%; width: 280px; height: 252px; margin-left: -140px; pointer-events: none; }
  .bed > svg rect { fill: color-mix(in srgb, var(--secondary-text-color) 55%, var(--me-kaart)); }
  .bed > svg line { stroke: color-mix(in srgb, var(--secondary-text-color) 75%, var(--me-kaart)); stroke-width: 18; stroke-linecap: round; transition: stroke .15s; }
  .bed > svg line.kussen { stroke: color-mix(in srgb, var(--secondary-text-color) 40%, var(--me-kaart)); stroke-width: 9; }
  .bed > svg line.beweegt { stroke: var(--me-groen); }
  .bed > svg text { font-size: 12px; fill: var(--secondary-text-color); text-anchor: middle; }
  .bed-knop {
    position: absolute; width: 64px; height: 44px; border-radius: 22px; padding: 0;
    border: 1px solid var(--me-rand); background: var(--me-kaart); color: var(--primary-text-color);
    cursor: pointer; display: grid; place-items: center; touch-action: none;
    user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent;
  }
  .bed-knop.rug { left: 2px; }
  .bed-knop.benen { right: 2px; }
  .bed-knop.samen { left: 50%; margin-left: -42px; width: 84px; height: 58px; border-radius: 29px; }
  .bed-knop.samen .mdi { width: 34px; height: 34px; }
  .bed-knop.boven { top: 14px; }
  .bed-knop.samen.boven { top: 0; }
  .bed-knop.onder { top: 194px; }
  .bed-knop.actief { background: color-mix(in srgb, var(--me-groen) 18%, var(--me-kaart)); border-color: var(--me-groen); color: var(--me-groen); }

  .bron { display: flex; align-items: center; gap: 10px; margin-top: 8px; }
  .bron select { flex: 1; min-height: 36px; border-radius: 8px; border: 1px solid var(--me-rand); background: var(--me-kaart); color: var(--primary-text-color); font: inherit; padding: 0 8px; }

  .grafiek { width: 100%; overflow: hidden; }
  .grafiek:has(.tipvak) { overflow: visible; }
  .tipvak { position: relative; overflow-x: clip; overflow-y: visible; touch-action: pan-y; }
  .tipvak svg { position: relative; }
  .tip {
    position: absolute; z-index: 2; pointer-events: none; white-space: nowrap;
    background: var(--me-kaart); color: var(--primary-text-color);
    border: 1px solid var(--me-rand); border-radius: 8px; padding: 6px 10px;
    font-size: 12px; line-height: 1.5; box-shadow: 0 2px 8px rgba(0,0,0,.25);
  }
  .tip .kopregel { font-weight: 500; font-size: 13px; }
  .tip i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; flex: none; }
  .tip .waarde { display: flex; align-items: center; }
  .tip .waarde b { margin-left: auto; padding-left: 14px; font-weight: 500; }
  .tip-lijn { position: absolute; width: 0; border-left: 1px dashed var(--secondary-text-color); pointer-events: none; }
  .tip-punt { position: absolute; width: 8px; height: 8px; margin: -5px 0 0 -5px; border-radius: 50%; border: 1px solid var(--me-kaart); pointer-events: none; }
  .tip-vlak { position: absolute; pointer-events: none; border-radius: 3px; background: color-mix(in srgb, var(--secondary-text-color) 18%, transparent); }
  .grafiek svg { display: block; }
  .raster-lijn { stroke: var(--me-rand); stroke-width: 1; }
  .as { font-size: 11px; fill: var(--secondary-text-color); }
  .as-l { text-anchor: end; }
  .as-m { text-anchor: middle; }
  .legenda { display: flex; flex-wrap: wrap; gap: 6px 14px; margin-top: 8px; font-size: 12px; color: var(--secondary-text-color); }
  .legenda i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 5px; vertical-align: -2px; }

  @media (min-width: 700px) {
    main { padding: 8px 24px 32px; gap: 16px; }
  }
  @media (max-width: 380px) {
    .tabs button, .segment button { font-size: 13px; }
    .tabs .mdi { display: none; }
  }
`;

if (!customElements.get("media-panel")) {
  customElements.define("media-panel", MediaPanel);
}
