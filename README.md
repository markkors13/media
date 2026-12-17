# Media

Home Assistant-integratie met een eigen zijbalkpaneel voor de tv's, soundbars
en streamers, per kamer. In dezelfde stijl als Woning, Laadplanner en
Warmtepomp; vervangt het tabblad Media van het Woning-paneel.

## Paneel

Drie tabbladen: **Woonkamer**, **Keuken** en **Slaapkamer**. Per speler:
aan/uit, wat er speelt, afspelen, volume, dempen en bronkeuze, afhankelijk
van wat het apparaat ondersteunt.

- **Afstandsbediening**: heeft het apparaat ook een `remote`-entiteit van
  Android TV Remote (Google TV Streamer) of LG Horizon (Ziggo Mediabox), dan
  opent de knop met de afstandsbediening pijltjes, OK, terug, home en de
  afspeel- of zenderknoppen.
- **Chromecast**: een soundbar die ook als Chromecast in Home Assistant staat,
  krijgt die erbij (optie *Chromecast-spelers*, gekoppeld op dezelfde naam).
  Zodra er iets via Chromecast speelt, toont de kaart app, titel en hoes en
  bedienen de afspeelknoppen de Chromecast. Aan/uit, volume en bron blijven
  van de soundbar zelf.
- **Geschiedenis**: de knop met de klok opent de afgelopen 24 uur of 7 dagen:
  een tijdlijn, het volume, en per keer aanzetten van wanneer tot wanneer, met
  bron, app en wat er speelde. De Ziggo Mediabox heeft die knop niet: die staat
  uitgesloten van de recorder.

- **Bedden**: op het tabblad Slaapkamer staan maximaal twee verstelbare
  bedden, ingeklapt. Uitgeklapt verschijnt een zijaanzicht met pijlen voor rug, benen
  en (in het midden) beide samen. Het bed beweegt alleen zolang een pijl
  ingedrukt is, hooguit 30 seconden per keer. Valt het paneel of de wifi weg,
  dan stopt Home Assistant het bed binnen ongeveer een seconde. Nodig:
  [Adjustable Bed](https://github.com/kristofferR/ha-adjustable-bed) met het
  bedtype FurniMove; geef daarna in de opties van Media elk bed een naam en
  kies het apparaat. Een bed zonder naam en apparaat krijgt geen kaart.

## Standaardindeling

Vooraf ingevuld op de ruimtes in Home Assistant:

| Kamer | Spelers |
|---|---|
| Woonkamer | TV Woonkamer (Sony), Streamer (Google TV), Mediabox (Ziggo), Q-Series Soundbar |
| Keuken | Soundbar Keuken (SoundTouch) |
| Slaapkamer | TV slaapkamer (LG), Streamer (Chromecast met Google TV), JBL soundbar |

## Installeren

Kopieer `custom_components/media` naar `config/custom_components`, herstart
Home Assistant en voeg de integratie toe via Settings → Devices & services →
Add integration → Media. In de opties van de integratie kies je de spelers per
kamer en de bijbehorende Chromecasts.

Het paneel staat op `/mediaspelers`: onder `/media` serveert Home Assistant
zelf de lokale mediabestanden.

## Licentie

[PolyForm Noncommercial 1.0.0](LICENSE): vrij te gebruiken, aan te passen en te delen voor privé- en ander niet-commercieel gebruik. Commercieel gebruik is niet toegestaan.
