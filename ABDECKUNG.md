# Äpfingen 3D: Abdeckung und offene Stellen

Stand 0.47. Das Ortsmodell ist flächendeckend grob aufgebaut, aber nicht überall detailliert nachmodelliert. Die folgenden Stände dürfen nicht verwechselt werden:

| Ebene | Geprüfter Stand |
| --- | --- |
| Geographisches Grundmodell | 120 Rastersektoren à bis zu 200 × 200 m; 1.718 amtliche LoD2-Objekte, 22 ergänzende OSM-Grundrisse, 335 Straßenobjekte, 2.609 geschätzte Baumkronen. |
| Feingelände | Etwa 1 m Raster im Detailfeld, rund 1,4 % des gesamten modellierten Geländes. Außerhalb gröberes Höhenmodell; Lage und Höhe sind keine Vermessung von Straßenmobiliar. |
| Kirchhof | 0,5-m-Prüfraster über den definierten Hof- und Nahbereich, Dachgrundrisse ausgenommen. Geprüft mit und ohne Luftbild. |
| Handmodellierte Abschnitte | St. Blasius/Kirchhof, Schulstraße, Teile der Hauptstraße und Südhöfe, Einmündungen Bachstraße und Hintere Straße. Restliche Häuser sind überwiegend LoD2-Grundkörper; keine pauschale Aussage „fertig“. |
| Zwei Saubach-Brücken | Bachstraße und Hintere Straße: durchgehende Fahrbahn an allen vier Enden, zwei überlagernde LoD2-Brückenblöcke entfernt; 76 Nahtproben und je Brücke 2.187 Fahrbahnproben je Bildmodus bis 25 m beidseitig. Geländer, einzelne Fassadenseiten und Straßenranddetails nach Straßenbildern, Maße angenähert. |
| Hintere Straße, acht Gebäude | Acht einzelne Gebäude westlich und östlich der Saubachbrücke mit Dachdeckung, Entwässerung oder Fassadendetails überarbeitet. Nicht identifizierte Fenster bleiben offen. Östlich der Saubachbrücke sind Fachwerkgiebel, Vordach, Pflasterrinne und die anschließenden Gärten ergänzt. |

| Hintere Straße, Ostzufahrt | Drei zusätzliche Straßenfronten, zwei Vorplätze und Hecke mit Zufahrtslücke. Fahrbahnkern an 1.683 Punkten je Bildmodus geprüft. Rückseiten nicht rekonstruiert. |

| 60-Häuser-Runde (0.49) | 60 zusätzliche auswählbare Hausmodelle. 41 Einzelentwürfe und 19 Bearbeitungen amtlicher Dachflächen. Überwiegend Dächer, nicht 60 fotorealistische Fassaden. |

## Nächste Qualitätsprüfungen

1. **Bachstraße und Hintere Straße an den Brücken:** Übergang zwischen Fahrbahn und separatem Brückendeck aus Straßenhöhe abfliegen. Fahrbahn und Geländer sind modelliert. Ausgewählte Ufersäume, westliche Straßenränder und die beiden zur Bachstraße sichtbaren Fassaden sind ergänzt. Rückseiten, weitere Höfe und große Fassadenstrecken bleiben offen.
2. **Hintere Straße ab Einmündung:** Gehwege, Hauseingänge und sichtbare Geländer vom geprüften Eckhaus bis zum nächsten Knoten modellieren. Nur direkt sichtbare Formen übernehmen.
3. **Übrige Straßenblöcke:** Jeden Block mit Referenzdatum und Stufe „Geodaten“, „anhand von Bildern rekonstruiert“ oder „offen“ führen. Handarbeit und automatisch generierte Baukörper getrennt bewerten.
4. **Mobil:** Laufzeit und Bildrate auf echten Geräten prüfen, besonders Querformat an den Südhöfen. Der automatisierte Test zählt sichtbare Geometrie, er misst keine FPS.

Lokal: `node scripts/check-village-inventory.mjs data/village.json`, `node scripts/check-village-roads.mjs data/village.json`, `node scripts/smoke-scene.mjs`.
