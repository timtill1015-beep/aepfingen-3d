# Ortsmodell 2.33: verdeckte 3D-Geometrie und Ortssuche

Im flüssigen Modus können statische 3D-Objekte übersprungen werden, wenn
ihr gesamter umschließender Bereich hinter geprüften, undurchsichtigen
Wänden oder Dachflächen liegt. Nur vollständig verdeckte Bildschirmkacheln
zählen als Beleg. Transparente Oberflächen und Durchblicke werden nicht als
geschlossene Wände behandelt. Das Modell bleibt unverändert gespeichert;
der Detail-Modus nutzt die ursprüngliche Darstellung.

WebGL-A/B-Test, gleiche Kameras und Einstellungen, 672 × 420 px:

| Blickpunkt | Dreiecke ohne neue Prüfung | Dreiecke mit Prüfung | Bildvergleich |
|---|---:|---:|---|
| Garagenhof | 4.439.091 | 1.058.375 | Framebuffer identisch |
| Kirchhof | 4.348.231 | 2.225.503 | Wenige abweichende Kantenpixel |
| Weißer Giebel | 816.121 | 379.003 | Framebuffer identisch |

Diese Zahlen betreffen eingereichte Dreiecke, nicht die tatsächliche FPS auf
einem bestimmten Gerät. Neue Abschnitte können beim ersten Anflug weiterhin
per CPU vorbereitet werden. 15 automatisierte Sichtbarkeitsszenarien prüfen
unter anderem Fensteröffnungen, transparente Flächen, Nahgrenze,
Blickrichtungswechsel und das Wiederanzeigen von Objekten.

Die lokale Ortssuche im Menü filtert 258 Kameraziele nach Straße oder Motiv.
Sie lädt keine Daten nach. Bei genau einem Treffer springt Enter dorthin.
Beispiel: „Westplatz Schulstrasse“ findet „Kirchhof · Westplatz Schulstraße“.

Ein separater CPU-Vergleich erfasste 254 gemeinsame Kameravoreinstellungen
in Hoch- und Querformat, insgesamt 508 Fälle. Über alle Verbesserungen
von 2.30 bis 2.33 sank der Median der Zeichenaufrufe von ca. 1.919 auf 378
und der Median der Dreiecke von ca. 1,68 Mio. auf 699.000. Das wurde nach
der Sichtbarkeitsprüfung gezählt, nicht mit einem FPS-Messgerät.
