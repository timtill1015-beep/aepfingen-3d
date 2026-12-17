# Äpfingen / Sulmingen: sechs Astra-Prüfaufträge

Die sechs nativen Dot-Agenten wurden mit **GPT‑6.3 Astra, Persistent** gestartet.
Sie sind keine separaten Work-/Codex-Aufgaben. Die Ergebnisse beziehen sich auf
unterschiedliche Tests; Zeitmessungen sind nicht als FPS-Garantie zu lesen.

| Auftrag | Konkreter Befund oder Beitrag |
|---|---|
| Startzeit | Dürnach-Uferprojektion auf passende Segmente eingeschränkt, Gelände-Zwischenhöhen wiederverwendet und Baumgeometrie direkt in typisierten Arrays erstellt. 17.549.055 Positions-Vertices in 34.645 Meshes waren im Geometrievergleich bitgenau gleich. |
| Bildrate | 255 Kamerapositionen geprüft. Der reine Sichtfeldtest für 2.30 zählte am Kirchhof 16.258 Zeichenaufrufe und ca. 4,70 Mio. Dreiecke pro Bild, an der Metallhalle 17.502 und ca. 5,57 Mio. Mit dem Patch sank der geometrische Zähler am Kirchhof auf 2.529 Zeichenaufrufe und ca. 4,30 Mio. Dreiecke; am Garagenhof von 19.205 auf 2.722 Zeichenaufrufe. Das sind keine GPU-FPS-Werte. |
| Handybedienung | Sichtbarer Ladestatus, gesperrte Steuerelemente bis zur Freigabe und scrollbareres Menü. In der synthetischen Eingabeprüfung mit zwei Fingern und je 120 Bewegungsereignissen nur zwei statt 242 Layout-Abfragen; sieben Formate getestet. |
| Quellenabgleich | Das Haus mit Balkon gegenüber der Sulminger L266 ist der wahrscheinliche LoD2-Treffer `DEBW_001000c2nCW`. Die vor- und zurückspringenden Fassaden wurden einzeln identifiziert. Noch nicht nachmodelliert. |
| Funktionsprüfung | Zu früh ausgelöste „Straßenhöhe“, nicht umschaltende Schatten und bei weitem Zoom abgeschnittenes Gelände gefunden. Die Freigabe der Tasten, Schatten-Umschaltung und Zoom-Sichtweite wurden korrigiert. |
| Brückenkopf | Separater Geometrietest fand einen Asphaltabbruch vor der Einmündung, ein verdecktes Fenster und Objekte zu nah an der Fahrspur. Das sind eigene Modellkorrekturen, keine behauptete Verbesserung durch Grafikoptionen. |

Startzeitprofil: Der erste CPU-Vergleich (Node mit simuliertem Renderer) maß für
den Dürnach-Index 18,92 → 15,00 s. Ein separater anschließender A/B-Vergleich
mit bereits eingebautem Index maß für Gelände- und Baumänderungen
13,35 → 10,49 s. Die Werte stammen aus verschiedenen Durchläufen und dürfen
nicht addiert werden.

Geometrie- und WebGL-Tests des Gesamtstands werden vor Veröffentlichung ausgeführt.

Der Modus „Flüssig“ fasst nur feste, deckende Kleinteile mit identischem Material zusammen, gruppiert nach Raumzellen. Transparente Scheiben und Sondermaterialien werden nicht gebündelt. Die Originalobjekte bleiben für Auswahl und Detail-Modus erhalten.

Zusätzliche Browserprüfung von 2.31 in lokalem Chrome mit Software-WebGL:
Am Kirchhof lief die Ansicht bei 432 × 316 px mit rund 2.387 tatsächlichen
Zeichenaufrufen in den bewegten Testbildern. Nach dem Aufwärmen lagen die
vier gemessenen Bildzeiten bei 48, 50, 25 und 30 ms; der erste Blick in das
Viertel ist wegen Shadern und Geometrieaufbereitung weiterhin langsamer.
Der volle Aufbau bis zur Steuerung dauerte in diesem Test 11,6 Sekunden,
die erste Übersicht erschien nach 1,1 Sekunden. Keine Hochrechnung auf
Tims Rechner oder Handy.
