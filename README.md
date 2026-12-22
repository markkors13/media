# Media

Home Assistant-integratie met een eigen zijbalkpaneel voor de tv's, soundbars
en streamers, per kamer. In dezelfde stijl als Woning, Laadplanner en
Warmtepomp; vervangt het tabblad Media van het Woning-paneel.

## Paneel

Drie tabbladen: **Woonkamer**, **Keuken** en **Slaapkamer**. Per speler:
aan/uit, wat er speelt, afspelen, volume (knoppen zachter, dempen en harder;
de stand staat in de statusregel) en bronkeuze, afhankelijk van wat het
apparaat ondersteunt. Een speler zonder eigen volumestappen (zoals de soundbar
via Cast) gaat per klik 1% omhoog of omlaag (`VOLUME_STAP` in het paneel), in
plaats van de 10% van Home Assistant.

- **Afstandsbediening**: heeft het apparaat ook een `remote`-entiteit van
  Android TV Remote (Google TV Streamer) of LG Horizon (Ziggo Mediabox), dan
  opent de knop met de afstandsbediening pijltjes, OK, terug, home en de
  afspeel- of zenderknoppen. Een LG-tv (webOS) heeft geen `remote`-entiteit;
  daar gaan de toetsen via de dienst `webostv.button`.
- **Ingang van de tv**: bij TV Woonkamer staan knoppen voor *Ziggo Mediabox*
  en *Google Streamer*. Die hangen via HDMI-CEC achter de soundbar; de tv
  schakelt de soundbar naar het juiste apparaat. De knoppen verschijnen
  alleen als de tv aanstaat en die bronnen meldt (lijst `TV_BRONNEN` in het
  paneel), en vervangen dan de keuzelijst met bronnen.
- **Soundbar volgt de tv**: de Q-Series Soundbar staat alleen via Cast in Home
  Assistant, en Cast meldt "uit" zolang er niets gecast wordt. De kaart toont
  daarom de aan/uit-status van de tv (de soundbar gaat via HDMI-CEC mee).
  Wordt er gecast, dan gelden de status en bediening van Cast (lijst
  `VOLGT_TV` in het paneel).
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
  kies het apparaat. Een bed zonder naam en apparaat krijgt geen kaart. Heeft
  het bed licht in de motor, dan staat in de kop van de kaart een lampknop.

## Standaardindeling

Vooraf ingevuld op de ruimtes in Home Assistant:

| Kamer | Spelers |
|---|---|
| Woonkamer | TV Woonkamer (Sony), Streamer (Google TV), Mediabox (Ziggo), Q-Series Soundbar (Cast) |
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
