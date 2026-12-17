# Ortsmodell 2.32: Ufer und mobile Luftbilder

## Dürnach: weniger Dreiecke bei gleichem Bild

Das Modell rendert im flüssigen Modus 64-m-Abschnitte des detaillierten
Dürnach-Ufers. Die alten Vertexdaten bleiben unverändert; für nicht sichtbare
Abschnitte werden keine Dreiecke eingereicht. Der Detail-Modus bleibt
unverändert.

Kontrollierter WebGL-A/B-Test: identischer Brückenkopf, identische Kamera, alle
anderen Einstellungen gleich, 512 × 348 px:

- Ohne Abschnittsfilter: 570.775 eingereichte Dreiecke.
- Mit Abschnittsfilter: 94.077 eingereichte Dreiecke (rund 84 % weniger).
- Die Screenshots waren in allen RGB-Werten identisch. Das Ergebnis gilt für
  diese Blickrichtung; es ist keine pauschale FPS-Steigerung.

## Mobiler Start: weniger Luftbild-Downloads

Das flächendeckende Luftbild und die drei zentralen Ausschnitte starten sofort.
Neun weitere Detailbilder werden im flüssigen Touch-Modus erst in der Nähe
oder beim Wechsel in den Detail-Modus angefordert. Die Bildauflösung ändert
sich nicht. Im emulierten Touch-Browser wurden beim Start 4 statt 13
Luftbilddateien angefordert, am Sulminger Brückenkopf später 3 davon zusätzlich.
Rund 794.000 Datei-Bytes werden damit nicht mehr beim Start übertragen.

## Brückenkopf: Anschluss und Fassadendetails

Die Fahrbahn läuft bis zur nächsten Einmündung durch. Wegweiser und Laterne
stehen am Außenrand des Gehwegs statt in der Fahrspur; die Lage ist angenähert.
Der Dachanschluss ist geschlossen, das zuvor verdeckte untere Fenster
freigelegt und die Geländerpfosten sitzen auf den Brückengehwegen. Der
Geometrietest prüfte unter anderem 1.914 Bordsteinpunkte, 2.010 Dachpunkte
und alle 14 Geländerpfosten.
