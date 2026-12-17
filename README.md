# Äpfingen in 3D

Interaktives Ortsmodell von Äpfingen (Gemeinde Maselheim) mit Three.js. Der erste Ausschnitt umfasst den Ortskern und die unmittelbare Umgebung, nicht die gesamte Gemarkung. Die Geometrie wird schrittweise verfeinert.

## Lokal öffnen

Im Projektordner `python3 -m http.server 8000` ausführen und [localhost:8000](http://localhost:8000) öffnen. Die fest versionierte Three.js-Bibliothek liegt lokal im Projekt; die Vorschau benötigt keine externen Requests.

## Daten und Genauigkeit

- Straßen und weitere entsprechend gekennzeichnete Geometrien: [© OpenStreetMap-Mitwirkende, ODbL 1.0](https://www.openstreetmap.org/copyright). Die im Projekt enthaltene OSM-Datenauswahl steht separat unter derselben Lizenz.
- Die in der Ansicht genannten Höhenquellen und die jeweilige Rasterweite beziehen sich auf das **Gelände**, nicht auf Fassaden oder die Höhe einzelner Gebäude.
- Gelände: Datenquelle: LGL, www.lgl-bw.de, dl-de/by-2-0. Das amtliche DGM1 wurde für die interaktive Vorschau auf ein Raster mit ca. 8 m Punktabstand heruntergerechnet. Die dargestellten Geländehöhen liegen zwischen ungefähr 515 und 569 m.
- Nur als Referenz verlinkt, nicht als Datenquelle abgezeichnet oder übernommen: [Satellitenansicht von Äpfingen](https://www.google.com/maps/@48.15462,9.85557,16z/data=!3m1!1e3), [Street View in Google Maps öffnen](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15462%2C9.85557). Für eigene Texturen nur eigene Aufnahmen oder Material mit dokumentierter Wiederverwendungslizenz einsetzen. Gesichter und Kennzeichen nicht als Texturen übernehmen.
- Das Modell ist weder eine amtliche Karte noch für Vermessung oder Navigation bestimmt. Fehlende Maße bleiben in der Ansicht als geschätzt gekennzeichnet.

## Ausbau

1. Gelände, Grundrisse und Straßen prüfen. Abdeckung und Datenstand sichtbar halten.
2. Amtliche LoD2-Dächer mit Grundrissen abgleichen, zuerst rund um St. Blasius und die Ortsmitte.
3. Geländemesh und Straßenränder an Bach, Brücken und Böschungen gegeneinander prüfen.
4. Danach Gebäude und Oberflächen blockweise anhand frei verwendbarer Ansichten verfeinern. Dabei pro Detail Quelle und Qualitätsstufe festhalten.

## Ausbau 0.3

1.718 amtliche CityGML-Modelle mit 3.928 Dachflächen, dazu 22 OSM-Ergänzungen. Das amtliche LoD2 beinhaltet standardisierte Dachformen, keine fotografierten Fassaden. Dachfarben sind illustrativ. Der Ausschnitt reicht bis an benachbarte Orte, die Zahlen sind keine Gemeinde-Gesamtstatistik.
2.609 plausible Baumkronen aus LGL nDOM1: Höhenmaxima außerhalb eines Puffers um amtliche Grundrisse; keine Artenbestimmung oder Einzelbaum-Vermessung. Datenquelle für LoD2/nDOM1: LGL, www.lgl-bw.de, dl-de/by-2-0. Die vier amtlichen 2-km-Kachelkennungen lauten 561-5332, 561-5334, 563-5332 und 563-5334. Für den Import der nDOM-Raster müssen deren 1-km-GeoTIFFs in den Unterordner ndom neben die LoD2-ZIPs extrahiert werden. Import: `python3 scripts/import_lgl_detail.py QUELLORDNER BASIS_VILLAGE_JSON NEUE_VILLAGE_JSON` (GDAL, NumPy, Pillow, SciPy).

## Ausbau 0.4: Luftbild und Wasser
DOP20 RGB des LGL deckt den gesamten dargestellten Ausschnitt ab. WMS-Abfrage: `https://owsproxy.lgl-bw.de/owsproxy/ows/WMS_LGL-BW_ATKIS_DOP_20_C`, Ebene `IMAGES_DOP_20_RGB`, WMS 1.1.1 / EPSG:4326, BBOX exakt `terrain.bounds` in `data/village.json`. Das Viewer-Bild mit 3.072 × 2.816 Pixeln hat rund 0,7 m pro Pixel, auch wenn der Landesdatensatz 20 cm liefert. Datenquelle: LGL, www.lgl-bw.de, dl-de/by-2-0.
Gewässerachsen der Dürnach, des Saubachs und weiterer offener Gräben sowie in OSM markierte Straßen-/Wegbrücken bleiben als getrennte 3D-Geometrie sichtbar. Die Uferbreite geschieht bei fehlender Breitenangabe schematisch; Brückendecks erhalten eine interpolierte Höhe, kein einzeln vermessenes Bauwerk. Luftbild und Gewässer sind separat umschaltbar.

## Ausbau 0.5: Nahflug und Karten-Navigation
Das Menü ist standardmäßig eingeklappt. Auf dem Handy startet Straßenhöhe direkt die Flugsteuerung an einem kartierten Straßenabschnitt. Die Flughöhe wird relativ zum Gelände und in Metern NHN angezeigt. Der Normalflug wird in Bodennähe langsamer, Turbo ist optional. Die nach Norden ausgerichtete Mini-Karte verwendet dieselben OSM-Straßen und Gewässer wie der Viewer: Antippen versetzt die Kamera. St. Blasius und die Dürnach sind direkte Kameraziele. Keine Straßenbild- oder Fassadenrekonstruktion.

## Ausbau 0.6: St. Blasius
Die Kirche hat eine bodennahe, von Süden ausgerichtete Kameraposition. Auf der LoD2-Basis wurden sichtbare Uhrblätter, Rundbogenfenster, Vorbau und Treppengiebel vereinfacht ergänzt. Ausrichtung und Maße dieser Ergänzungen sind Annäherungen aus der Aufnahme, keine Vermessung. Die übrigen Fassaden im Dorf bleiben stilisiert. Die Vergleichsaufnahme zeigt den Stand 2008 und stammt von Kauk0r, [Kirche Äpfingen.jpg, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Kirche_%C3%84pfingen.jpg), als gemeinfrei freigegeben; für die Anzeige verkleinert.

## Version 1.24: Überlagernde Flächen
Das Ortsluftbild und drei Detailausschnitte werden direkt auf den Geländekacheln gemischt. Separate Bildflächen knapp über dem Terrain entfallen. Der logarithmische Tiefenpuffer verringert Flackern bei nah beieinanderliegenden Flächen insbesondere im Überflug. Außerdem wurden eine doppelte LoD2-Wandfläche und eine lokale Straßenüberlappung entfernt. Mit `node scripts/check-depth124.mjs` lassen sich beide Luftbild-Modi und die Schichtzuordnung prüfen.

## Version 1.25: Fahrbahn vor St. Blasius
Drei modellierte Asphalt-Reparaturspuren sind dezente Farbabstufungen innerhalb des Straßenmaterials statt eigener, leicht angehobener Flächen. Aus größerer Entfernung blenden sie aus. Gelände, Gehwege, Steinrinne und Abläufe bleiben unverändert. `node scripts/check-kirchstrasse125.mjs` prüft die Materialzuordnung und Fahrbahnabdeckung.

## Version 1.26: Kirchhofweg und niedrige Wegmauer
Der Treppenfuß geht direkt in die Gehwegfläche über. Das frühere zweite Pflastermesh ist entfernt; das Höhenprofil ist am Aufgang lokal feiner unterteilt und am Rinnenrand unverändert. Pflaster, Wiese und Geländekachel sind unter den unteren Tritten ausgeschnitten. Die Abdeckung der niedrigen Wegmauer hat eine matte Steintextur; ihre Eckpunkte sind mit den angrenzenden Abschnitten geteilt. `node scripts/check-kirchweg126.mjs` prüft die Geometrie im Modell, nicht vor Ort.

## Version 1.27: Handlauf und Steinstufen am Kirchhof
Der vorhandene einseitige Handlauf folgt der modellierten Mauerabdeckung. Fünf Pfosten sitzen auf Fußplatten; das Rohr ist durchgehend. Die Treppe hat gefaste Steinkanten mit maßstäblich abgebildeter Textur statt zusätzlicher heller Leisten. Der Nahblick zeigt den Handlauf aus leicht schräger Perspektive. Details sind rekonstruiert, nicht vor Ort vermessen.

## Version 1.28: Pflanzflächen am Kirchhof
Die Grüninsel und das Baumbeet haben eigene Materialien, maßstäbliche Texturkoordinaten und abgestufte Grün- und Erdtöne. Fehlende Farbwerte hatten beide im Schatten nahezu schwarz erscheinen lassen. Echte Schatten bleiben erhalten. `node scripts/check-beete128.mjs` prüft auch den Rest der Szene auf vergleichbare Materialfehler.

## Version 1.29: Balkonhaus an der Hauptstraße
Am Haus südlich des Kirchhofs zeigt der neue Kamerapunkt die nachgebildeten sichtbaren Teile: ein weißes Balkongeländer, dunkle Träger, ein kleines Vordach und ein vertieftes Fenster über der Hecke. Orientierung und Hauptdach stammen aus LoD2, die sichtbaren Fassadendetails aus [KartaView 1571501/44](https://kartaview.org/details/1571501/44) und [1571501/45](https://kartaview.org/details/1571501/45) (2019, © Grab und Beitragende, CC BY-SA 4.0). Einzelmaße sind geschätzt. Nicht sichtbare Öffnungen wurden nicht ergänzt.

## Version 1.30: Gehweg am Balkonhaus
Am Balkonhaus teilen sich Fahrbahn, flache Pflasterrinne und breiter Gehweg bündige Kanten. Das Pflaster liegt neben der Straße statt als Streifen auf dem Asphalt. Dazu kommen ein Gussrost, der Sockel des vorhandenen Gitterzauns und eine Reihe einzeln modellierter Koniferen. Eine schmale Pflasterfläche verbindet den Gehweg mit der Einmündung. Die sichtbaren Formen orientieren sich an [KartaView 1571501/45](https://kartaview.org/details/1571501/45) und [1571501/46](https://kartaview.org/details/1571501/46) (2019, © Grab und Beitragende, CC BY-SA 4.0); Maße und Pflanzformen sind Annäherungen.

## Version 1.31: Gartenecke an der Bachstraße
Vier gewölbte Holzblenden stehen hinter dem vorhandenen Metallzaun. Das gelbgrüne Eckbeet fasst den bestehenden Baum ein, ohne Straße oder Gehweg zu überdecken. Ein kleiner hölzerner Spielturm und eine räumlich geformte blaue Rutsche greifen die sichtbaren Formen von [KartaView 1571501/44](https://kartaview.org/details/1571501/44) und [1571501/45](https://kartaview.org/details/1571501/45) auf (2019, © Grab und Beitragende, CC BY-SA 4.0). Positionen und Ausführung sind modellierte Annäherungen.

## Version 1.32: Backsteinwand an der Bachstraße
Im sichtbaren Teil der Hofwand hinter dem Spielturm ersetzt eine Backsteinfassade die frühere helle Näherung. Holztor, vier schmale Fenster, Lüftung und Zierband sind räumlich ausgeführt. Grundlage sind [KartaView 1571501/43](https://kartaview.org/details/1571501/43) und [1571501/44](https://kartaview.org/details/1571501/44) (2019, © Grab und Beitragende, CC BY-SA 4.0). Das amtliche Dach und der verdeckte Wandabschnitt bleiben unverändert. Details und Maße sind geschätzt.

## Version 1.33: Torschwelle an der Bachstraße
Vor dem Tor schließt ein weniger als 75 cm tiefer mineralischer Vortritt an den Rasen an. Er und die neu eingepasste Steinschwelle ersetzen die Grasfläche an dieser Stelle, statt sie zu überlagern. Der Sockel folgt dem Gelände. Auf den [Straßenaufnahmen von 2019](https://kartaview.org/details/1571501/44) ist der Boden unmittelbar vor dem Tor weitgehend verdeckt; der genaue Anschluss ist deshalb eine Modellannahme. Keine Zufahrt zum Tor ergänzt.

## Version 1.34: Bachstraßen-Einmündung
Vier weiße Striche laufen am Rand der Hauptstraße über die Einmündung. Farbe und feine Asphaltfuge liegen im Straßenmaterial statt auf einer zweiten Fläche. Am Südrand schließt ein Pflasterbogen an den Gehweg an. Das dreieckige Kreuzungsschild hat eine eigene Metallplatte, einen Pfosten und rückseitige Schellen. Vorlage: [KartaView 1571501/43](https://kartaview.org/details/1571501/43) und [1571501/44](https://kartaview.org/details/1571501/44) (2019, © Grab und Beitragende, CC BY-SA 4.0). Positionen, Markierungsmaße und Details sind Annäherungen, keine aktuelle Beschilderungsauskunft.

### Vorschau 1.35: Weißer Turm und Hauptstraße Nord

Die sechs Wandflächen und zwei Dachflächen des weißen Turms (LGL LoD2, DEBW_001000c21p3) wurden sichtbar neu aufgebaut. Neu sind ein vertieftes Giebellüftungsgitter, die rote Ziegeldeckung, Traufprofile, einzelne Halter/Isolatoren und örtliche Kabelschlaufen, dunkle Sträucher sowie eine gebogene Glockenleuchte. Die Hauptstraße hat ab der Hinteren Straße zusätzliche asphaltierte Geometrie, aufgesetzte westliche Bordkante und östlichen Gehweg mit bündiger Pflasterrinne. Referenz: [KartaView 1571501/57](https://kartaview.org/details/1571501/57), [58](https://kartaview.org/details/1571501/58) und [59](https://kartaview.org/details/1571501/59) (Juni 2019, © Grab und Beitragende, CC BY-SA 4.0), sowie LGL DOP20. Stand von 2019, Maße der Anbauten und genaue Kanten angenähert; keine unbestätigten Leitungsverläufe oder Türen.

### Vorschau 1.36: Weißes Haus, Garage und Gartenmauer

Am weißen Wohnhaus neben dem Turm sind die Fensterlaibungen, Rolläden und die Straße zugewandte Traufe jetzt räumlich ausgeführt. Die Dachform bleibt an LGL LoD2 gebunden. Die Flachdachgarage hat ein zurückgesetztes Sektionaltor, eine Eingangsnische und eine Pflasterzufahrt am Gehweg. Die Gartenmauer ist mit versetzten Steinreihen und dunklen Pfeilerkappen modelliert und bleibt an der Zufahrt offen. Vorlagen: [KartaView 1571501/56](https://kartaview.org/details/1571501/56), [57](https://kartaview.org/details/1571501/57), [58](https://kartaview.org/details/1571501/58) (Juni 2019, © Grab und Beitragende, CC BY-SA 4.0); LGL DOP20 und LoD2. Fensteranordnung im Eckbereich, Materialfarbwerte und Mauer- bzw. Zufahrtsmaße sind Annäherungen, verdeckte Hausseiten wurden nicht dekoriert.

### Vorschau 1.37: Hauptstraße an der Saubachkurve

Die bisher getrennten Abschnitte am weißen Turm und an der Breiten Straße sind durch einen gemeinsamen, höhenangepassten Asphaltabschnitt verbunden. Die Kurve führt weiter am Saubach entlang. Rinne, auslaufender Gehweg und schmaler Grünstreifen sind separate Flächen. Das Ufergeländer mit gerundeten, rosig-grauen Betonpfosten, braunem Oberholm und verzinktem Unterrohr folgt der sichtbaren Bauform. [KartaView 1571501/62](https://kartaview.org/details/1571501/62), [63](https://kartaview.org/details/1571501/63) und [64](https://kartaview.org/details/1571501/64), Juni 2019, © Grab und Beitragende, CC BY-SA 4.0; LGL DOP20 und OSM. Der Hauptstraßenbogen ist keine Brücke; die weiter nördlich kartierte separate Querung bleibt erhalten. Detaillängen und Geländerabstände approximiert.
Drei vorhandene nDOM-Baumpositionen am Ostufer nutzen jetzt verzweigte Modelle statt vereinfachter Kugelkronen. Im neuen Abschnitt wurde die Wasserfarbe lokal gedämpft und eine leichte Rippenstruktur im Material ergänzt; Bachbreite und Verlauf wurden nicht neu bestimmt.

### Vorschau 1.38: Kleine Saubachbrücke

Die separate Zufahrt über den Saubach ist jetzt ein rund 7 m langer modellierter Betonüberbau mit befahrbarer Oberfläche, freier Unterseite und offenen Anschlüssen zur Hauptstraße und zum östlichen Kiesweg. Acht gerundete Pfosten tragen zwei hölzerne Oberholme und verzinkte Unterrohre. Eine örtlich verfeinerte Geländefläche bildet den Bach unter der Brücke ab; ihr Außenrand nutzt weiter die vorhandenen DGM-Höhen. Lage und Breite: OSM und LGL DOP20. Sichtdetails: [KartaView 1571501/64](https://kartaview.org/details/1571501/64) und [65](https://kartaview.org/details/1571501/65) (Juni 2019, © Grab und Beitragende, CC BY-SA 4.0). Unterkante, Widerlager und Böschungsprofil sind Modellannahmen und keine Bestandsvermessung.
Neben dem Deck schließen modellierte Gras- und Steinsäume an, ohne über die Fahrfläche zu laufen. Das straßenbegleitende Geländer setzt erst nördlich der offenen Zufahrt wieder ein.

### Vorschau 1.39: Rankengiebel und Nachbarhaus

Zwei Häuser nördlich der Hofbrücke sind an ihren fotografierten Seiten ausgebaut. Die Lage und Gebäudekonturen stammen aus LGL LoD2 (DEBW_001000c21oJ, DEBW_001000c21oH), die sichtbaren Fassadendetails aus [KartaView 1571501/68](https://kartaview.org/details/1571501/68) und [69](https://kartaview.org/details/1571501/69) (Juni 2019, © Grab und Beitragende, CC BY-SA 4.0). Der fensterlose Rankengiebel nutzt räumliche Äste und Zweige; nebenan sind Rolläden, Fensterlaibungen, Holzklappe, Türstufe, Traufhölzer und Dachrinnen modelliert. Vor dem älteren Haus ergänzt eine Pflasterfläche den Straßenrand. Einzelmaße, Astverlauf und Materialfarben sind Annäherungen; nicht einsehbare Fassaden bleiben unverändert.
Am Giebelfuß und im niedrigen Beet des Nachbarhauses stehen zusätzlich räumliche Pflanzen; der dunkle Beetrand folgt der sichtbaren Straßenansicht.

### Vorschau 1.40: Gehwege und Straßenrand am Rankengiebel

Die Hauptstraße hat beidseitige befestigte Fußwege und bündige Pflasterstreifen. Die ältere breite Pflasterfläche vor dem Rankengiebel bleibt erhalten und ist an beiden Seiten mit der neuen Fläche verbunden. Eine runde Gussabdeckung sitzt in einem echten Ausschnitt im Straßenmesh. Ein direkt ins Asphaltmaterial integrierter Reparaturfleck vermeidet Überlagerungen. An der Gartenseite stehen eine gebogene Glockenleuchte und ein dunkler Lattenzaun mit niedrigem Steinsockel. Referenz: [KartaView 1571501/68](https://kartaview.org/details/1571501/68), [70](https://kartaview.org/details/1571501/70), [71](https://kartaview.org/details/1571501/71) und [72](https://kartaview.org/details/1571501/72), 2019, © Grab und Beitragende, CC BY-SA 4.0, LGL DOP20 sowie OSM. Breite und Lage von Einzelelementen sind modellierte Näherungen. Kein Zebrastreifen ergänzt.
Der befestigte Zwischenraum vor dem Nachbarhaus schließt hinter dem Gehweg bis zum Garten an; die Hecke hinter den Holzlatten wurde mit gestaffelten Blattgruppen modelliert.

### Vorschau 1.41: Nordzufahrt zur Ulmer Straße

Die schon modellierte westliche STOP-Zufahrt bleibt erhalten. Die gegenüberliegende Fahrt von der nördlichen Hauptstraße zur Ulmer Straße hat eigene STOP-Schrift, Haltelinie und unterbrochene Mittellinie direkt im Asphaltmaterial sowie ein eigenes räumliches Stoppschild. Der rechte Gehweg folgt der fotografierten gebogenen Pflasterkante, mit eingelassenem Gussrost und hellem Kiesplatz dahinter. Die Gehwege schließen an den Abschnitt aus 1.40 an. Vorlagen: [KartaView 1571501/73](https://kartaview.org/details/1571501/73) und [74](https://kartaview.org/details/1571501/74) (2019, © Grab und Beitragende, CC BY-SA 4.0), LGL DOP20 und OSM. Keine temporären Umleitungsschilder von 2019 übernommen; Geometrie und Verkehrszeichen sind eine historische Modellnäherung, keine aktuelle Verkehrsauskunft.

### Vorschau 1.42: Loggienhaus gegenüber der Nordzufahrt

Der bisher einfache rechte Teil des Doppelhauses (LGL LoD2, DEBW_001000c21zJ) hat jetzt eine rund einen Meter zurückgesetzte Loggia mit offener Hülle, heller Untersicht und eigenen dunklen Brüstungsbrettern. Fenster, Türen, Rolläden sowie Dach, Rinne und Fallrohr sind räumlich ausgeführt. Die Form des bereits modellierten linken Hausteils bleibt erhalten. Davor steht entlang der Ulmer Straße eine kurze Leitplanke mit geformtem W-Profil, Pfosten und sichtbaren Befestigungen. Vorlagen: [KartaView 1571501/74](https://kartaview.org/details/1571501/74) und [75](https://kartaview.org/details/1571501/75) (Juni 2019, © Grab und Beitragende, CC BY-SA 4.0), LGL LoD2 und OSM. Maße der Ausschnitte, Verhalten der verdeckten Unterteilung und Montage sind visuell angenähert.
Die zwei breiten oberen Rollladenfenster am linken Hausteil sind nach der Nordansicht korrigiert; seine unteren Öffnungen bleiben wie im vorigen Modell. Ein schmaler befestigter Zugang schließt vor dem rechten Sockel an.

### Vorschau 1.43: Wegweiser und Verkehrsspiegel an der Ulmer Straße

Auf der Häuserseite der Einmündung stehen zwei unabhängig montierte Objekte: ein gelber Wegweiser mit Biberach, Warthausen, Laupheim und Baltringen sowie ein gewölbter Verkehrsspiegel mit rot-weißem Rahmen. Die Beschriftung wurde neu gesetzt, nicht als Foto eingebunden. Der Spiegel spiegelt die modellierte Szene über eine lokale, einmal bei Annäherung berechnete Umgebungskarte. Dreidimensionale Gräser ergänzen den Rand der Leitplanke. Referenz: [KartaView 1571501/74](https://kartaview.org/details/1571501/74) und [75](https://kartaview.org/details/1571501/75) (Juni 2019, © Grab und Beitragende, CC BY-SA 4.0). Positionen, Abmessungen und Winkel sind geschätzt. Die abgebildeten temporären Umleitungen wurden nicht übernommen; die Schilder stellen keine aktuelle Verkehrsauskunft dar.

### Vorschau 1.44: Weißer Solargiebel am Saubach

Die straßenseitige Haushälfte DEBW_001000c21oW hat sieben in den Putz geschnittene Fensteröffnungen in Giebel und Südtraufe. Rollladenführungen, Glas, Sohlbänke, ein schmaler Sockellüfter und ein Briefkasten sind räumlich ausgeführt. Die Dachhälfte an der Straße trägt ein blaues Solarfeld mit vier Reihen und Metallrahmen; der Zaun am sonnigen Vorgarten ist als diagonal verflochtener Draht modelliert. Das verdeckte westliche Dachfeld wurde nicht neu interpretiert. Grundlage: LGL LoD2 und [KartaView 1571501/64](https://kartaview.org/details/1571501/64), [65](https://kartaview.org/details/1571501/65) und [66](https://kartaview.org/details/1571501/66) (Juni 2019, © Grab und Beitragende, CC BY-SA 4.0). Maße und genaue Gliederung sind Annäherungen aus den Fotos, nicht vor Ort vermessen.
Der westliche Fußweg schließt an den Abschnitt Richtung Rankengiebel an; Pflasterrand und Zuwegung wurden als eigene, ans Gelände angepasste Flächen ergänzt. Die schmale Konifere ist aus den Straßenaufnahmen rekonstruiert.

### Vorschau 1.45: Nördliches Saubachufer und zweite kleine Zufahrtsbrücke

Das Holz-Metall-Ufergeländer setzt direkt am letzten Pfosten hinter der südlichen Hofbrücke an und läuft 30 Meter bis zur nächsten Einfahrt, wo es kurz ins Ufer abknickt. Schmale Granitrinne, Gras, Steinböschung und Uferpflanzen sind räumlich ausgeführt. Die zweite, nördlichere Zufahrtsbrücke hat eine getrennte Fahrfläche, eine Betonunterseite, verzinkte Rohrgeländer und eigene Anschlüsse. Das Gelände wurde nur am Bachlauf lokal verfeinert, mit unveränderten Höhen an den äußeren Kanten. Grundlage: OSM und [KartaView 1571501/66](https://kartaview.org/details/1571501/66), [67](https://kartaview.org/details/1571501/67), [68](https://kartaview.org/details/1571501/68) (Juni 2019, © Grab und Beitragende, CC BY-SA 4.0). Das Modell gibt fotografisch erkennbare Formen wieder, keine vermessenen Brücken- oder Wasserstandsdaten.

### Vorschau 1.46: Hof hinter der zweiten Saubachzufahrt

Das kleine Nebengebäude DEBW_001000c21oL hinter dem Rankengiebel ist in seiner amtlichen LoD2-Form erhalten und mit hellem Putz, einem abgesetzten Sockel, Ziegeldach, Ortgängen und Dachentwässerung ausgeführt. Die Dachflächen tragen einzeln modellierte Tonziegel. Auf der Ostseite führt die Kieszufahrt jetzt in einen eigenen hellen Hofbelag zwischen den Gebäuden. Grünstreifen, Stauden und eine niedrige rötliche Holzpforte ergänzen den Uferbereich. Die Fotoanlage belegt die Dachfarbe und den hellen Giebel, aber keine Öffnungen hinter der Hecke; entsprechend wurden dort keine Fenster oder Türen hinzuerfunden. Fundamentdetails, Fallrohr und genaue Pfortenposition sind angenähert. Quellen: LGL LoD2, DOP20 sowie [KartaView 1571501/67](https://kartaview.org/details/1571501/67) und [68](https://kartaview.org/details/1571501/68) (Juni 2019, © Grab und Beitragende, CC BY-SA 4.0).
Die benachbarte lange Hofscheune hat zur Zufahrt hin eine texturierte Dachfläche auf der amtlichen Geometrie, eine schlichte Traufkante und einen schmalen Grünsaum. Wandöffnungen sind aus den Vorlagen nicht ablesbar und bleiben offen in der Recherche.

### Vorschau 1.47: Bachbogen hinter dem Rankengiebel

Die Uferflächen des Saubachs reichen jetzt vom Nordende der bisherigen Brückenausarbeitung bis zum nächsten Bachbogen. Auf beiden Seiten liegen separate Steinsäume, Grasböschungen und grüne Gartenränder. Ufersteine, Halme und locker verteilte Blattgruppen stehen als Geometrie im Gelände. Das Bachbett ist entlang der Kartentrasse lokal abgesenkt, der Wasserlauf schließt an das vorhandene Modell an. Hinter dem Rankengiebel liegt ein mineralischer Sockelstreifen. Grundlage sind LGL DOP20 und die OSM-Bachachse; die [KartaView-Aufnahme am Rankengiebel](https://kartaview.org/details/1571501/68) stützt die Vegetations- und Materialanmutung am straßenseitigen Anfang des Abschnitts. Hintere Ufer, Strauchpositionen und Gewässerquerschnitt sind modellierte Näherungen.
Das Nebengebäude am Bachknick (DEBW_001000c21oK) behält die LoD2-Form. Dach und Sockel sind texturiert, Regenrinnen modelliert. Verdeckte Fenster oder Türen wurden nicht ergänzt.

### Vorschau 1.48: Ufer- und Wiesenanschluss zur Ulmer Straße

Die Uferflächen setzen exakt an den letzten Profilen des Bachbogens an und reichen jetzt bis in den bereits ausgearbeiteten Bachabschnitt an der Ulmer Brücke. Westlich folgen ein Kiesstreifen und die helle befestigte Hoffläche dem DOP20, östlich ein breiterer Wiesenrand. Einzelne Kiesel, Gräser und helle Wiesenblüten sind modelliert; zwei nDOM-Standorte erhielten verzweigte Baumkronen. Farbwechsel an der Wasseroberfläche sind weich überblendet, ohne den Verlauf der Bachachse zu ändern. Grundlage: LGL DOP20, nDOM1 und OpenStreetMap. Materialien und Böschungsbreiten sind Näherungen; aus dem Luftbild wurde keine Grundstücksgrenze abgeleitet.
Am Übergang auf den älteren Ulmer Wasserabschnitt blenden Farbe, Glanz und Wellenstärke über die ersten Meter ein, statt mitten im Wasser abrupt zu wechseln.

### Vorschau 1.49: Zugänge zum blauen Fußgängersteg

Beide Zugänge gehen jetzt vom vorhandenen Betondeck über Pflaster und einen feineren Bodenbelag in die kartierten Wege über. Der Anschluss orientiert sich an den tatsächlichen Kanten des vorhandenen Stegmodells und den OSM-Wegrändern; der frühere generische Wegbelag ist innerhalb dieser Abschnitte ausgeschnitten. Pflasteraufweitung, Grasflächen, niedrige Einfassungen und Steine ersetzen die grobe Luftbilddarstellung neben den Zugängen. Die Durchfahrt auf der Straßenbrücke und der separate Fußgängersteg bleiben unverändert. Grundlage: OSM und LGL DOP20. Materialgrenzen und Detailabmessungen sind modelliert, keine Vor-Ort-Vermessung oder Aussage über geprüfte Barrierefreiheit.
Die sichtbaren Böschungen neben den beiden Brücken sind mit Stein- und Grasflächen ausgearbeitet. Der Wasserlauf zwischen den Ufern bleibt frei.

### Vorschau 1.50: Fußweg am östlichen Ortsausgang

Vom östlichen Steganschluss bis zum Ende der kartierten Fußwegspur läuft der Weg auf seinen bestehenden OSM-Kanten, jetzt als eigener, fein strukturierter Belag. An der Fahrbahn liegen ein Kiesrand und ein grüner Trennstreifen, an der Feldseite Splitt, Erde und ein breiterer Wiesenrand. Vier vorhandene nDOM-Baumstandorte haben individuell verzweigte Kronen erhalten. Die Fahrbahn und der Anschluss an den blauen Steg bleiben getrennt. Grundlage: OSM und LGL DOP20/nDOM1. Genaue Materialien, Bepflanzung und Breiten sind Modellannahmen; die OSM-Spur wurde nicht zu einem unbestätigten neuen Übergang verlängert.
Am kartierten Knoten zum Schießberg ist die Fahrbahn ebenfalls als durchgehende Modellfläche sichtbar. Die kurze Restfläche zwischen den drei Straßenarmen wurde ergänzt; der Fußweg bleibt separat bis an den Einmündungsrand.

### Vorschau 1.51: Hof am Abzweig Schießberg/Auhaldenstraße

Der Straßenbogen führt mit eigener Asphaltgeometrie bis hinter den Abzweig. Am inneren Rand liegen ein schmaler Pflasterstreifen, ein befestigter Randweg und die helle Hofzufahrt. Ein Wohnhaus und zwei Flachdachbauten behalten die amtlichen LoD2-Grundformen, haben aber jetzt texturierte Dachflächen, Sockel und Dachkanten. Das Satteldach hat getrennte Firstkappen, Traufen und Regenrinnen. Hang und Vorgarten sind modelliert und mit Strauchgruppen besetzt. Grundlage: LGL LoD2, DOP20 und OSM. Aus dem Luftbild sind keine Fassadenöffnungen ableitbar; diese bleiben bewusst offen.

### Vorschau 1.52: Winkelgiebel und zweite Hofzufahrt am Schießberg

Das versetzte Dach des Gebäudes DEBW_001000c21ui und das Nachbargebäude DEBW_001000c21uk behalten ihre amtlichen LoD2-Formen und bekommen strukturierte Dachflächen, getrennte Firstkappen, Traufen und Sockel. Der Randweg setzt mit identischer Endkante am bisherigen Abschnitt an. Zwei modellierte Hofflächen, begrünte Hänge und Sträucher ersetzen den groben Luftbildboden. Der Stichweg am Schießberg ist als eigene Fahrfläche an die Hauptspur angebunden. Grundlage: LGL LoD2 und DOP20 sowie OSM. Materialgrenzen und Begrünung sind Näherungen, Fassadenöffnungen sind aus dem Luftbild nicht belegbar.
Am Stichweg entstehen beidseitige Splittsäume und begrünte Übergänge vom Fahrbahnrand zum Hofgelände.

### 1.53 – Am Schießberg: dunkler Giebel und Stichweg

Ergänzt das dunkle Giebelhaus c21ur mit 19 Wand- und zwei Dachflächen aus dem LGL-LoD2-Modell. Sockel folgen dem Gelände, Firstkappen, Rinnen und Fallrohre sind Geometrie. DOP20 dient als Referenz für Hofbelag und Grünaufteilung; Fenster, Eingang und exakte Fassadendetails sind hier nicht durch Nahaufnahmen bestätigt. Der Schießberg-Stichweg endet in einem modellierten Vorplatz, und der Wiesenstreifen auf der Gegenseite schließt bündig ans vorhandene Grün an. `node scripts/check-schiessberg153.mjs` prüft Anschluss, Materialüberlagerungen und Modellflächen.

### 1.54 – Am Schießberg: hinterer Hof

Verlängert den befestigten Hof vom vorhandenen Stichwegabschluss rund 23 m bis zum Doppelbau c21uj/c21um und ergänzt den kleineren Bau c21un. Gelände folgt DGM; Grundrisse, Flachdach-Höhen und Versatz des Doppelbaus folgen LGL LoD2, Bodenaufteilung folgt DOP20. Rinnen, Fallrohre und flache Dachblenden sind getrennte 3D-Teile. Die genaue Tor- und Türteilung ist aus dem Luftbild nicht belegbar und bleibt offen. Der Hof ist kein zusätzlicher OSM-Straßenabschnitt. `node scripts/check-schiessberg154.mjs` prüft den gemeinsam genutzten Anschlussrand, Modellflächen und mögliche Überlagerungen.

### 1.55 – Am Schießberg: zwei Giebel und Hanggärten

Amtliche LGL-LoD2-Geometrie der Wohnhäuser c21ul und c21uB und des Gartenbaus i6yCf ersetzt einfache Modellflächen: 22 Wandflächen, sechs Dachflächen, profilierte Firste, Rinnen, Fallrohre und geländeangepasste Sockel. DOP20 zeigt einen begrünten diagonalen Grundstücksrand und eine schmale helle Fläche an der Westwand von c21ul. Die Hecke folgt diesem Verlauf mit einzeln modellierten Ästen und Blättern. Kein neuer Straßenzug, keine erfundenen Fenster, Dachfenster oder Solarpaneele. `node scripts/check-schiessberg155.mjs` prüft die Übergänge und Überlagerungen.

### 1.56 – Am Schießberg: Terrakottagiebel und Hangweg

Ergänzt c21uo mit zwei verschieden getönten Ziegeldachflächen und dem schmalen erhöhten Dachstreifen aus dem amtlichen Modell. c21up und c21uz erhalten ihre flachen, verschieden hellen Dächer; doppelte Innenwände an Gebäudeanschlüssen entfallen. Heller Wegsaum, Wiesenhang und Hof folgen dem DOP20-Luftbild. Der diagonale helle Streifen ist nicht als öffentliche Straße kartiert; der östliche Hof schließt dagegen bündig an die vorhandene Straße Am Schießberg (OSM 83 im Datenexport) an. Keine unbelegten Tür- oder Fensteranordnungen. `node scripts/check-schiessberg156.mjs` prüft die Flächen und den Straßenanschluss.

### 1.57 – Am Schießberg: obere Hofeinfahrt am Straßenknick

DOP20 zeigt nördlich des Straßenknicks eine befestigte Zufahrt zur versetzten Flachdachgruppe. Der Belag im Modell folgt dem Hang und teilt die Kante mit dem vorhandenen Asphalt. Zwei benachbarte Sattelbauten und drei Nebenbauten folgen den LGL-LoD2-Hüllen; am Dachversatz der beiden Sattelbauten bleibt nur der außen sichtbare Wandstreifen, statt zwei Wände ineinander zu legen. Der Baum am Knick nutzt die nDOM-Position und Höhe. Beläge und Bepflanzung sind aus dem Luftbild interpretiert; keine unbelegten Garagentore. `node scripts/check-schiessberg157.mjs` prüft Hofanschluss, Flächen und Geometrie.

### 1.58 – Am Schießberg: Straßenbogen und dunkler Giebel

Die drei Straßenarme am gemeinsamen OSM-Knoten der Abschnitte 83 und 84 nutzen jetzt exakt dieselben Anschlusskanten wie die neu modellierte abgerundete Einmündungsfläche. Keine doppelten Asphaltflächen. Grünkeil und zwei kleinere Hofzufahrten orientieren sich am DOP20-Luftbild; kein durchgehender Gehweg angenommen. Der dunkle c21uI sowie sein niedriger Nachbar c21uJ folgen der amtlichen LoD2-Geometrie. `node scripts/check-schiessberg158.mjs` prüft alle drei Fahrbahnanschlüsse und die angrenzenden Beläge.

### 1.59 – Am Schießberg: getrennte Ortsrandwege

Am östlichen Ende der 5-m-Straße (OSM 84 im Datenexport) trifft ein 1,25 m breiter Weg (136) auf eine getrennte 3 m breite Zufahrt (211). Alle drei Flächen nutzen exakt passende Anschlusskanten am gemeinsamen Knoten; der schmale Weg ist als heller Mineralbelag interpretiert, nicht als zusätzliche Fahrbahn. Die angrenzenden Höfe und Pflanzstreifen folgen DOP20, die dunklen Dachhäuser c21uP/uG und Nebenbauten c21uQ/uH LGL LoD2. Fenster- und Toreinteilungen sind im Luftbild nicht belegbar. `node scripts/check-schiessberg159.mjs` prüft Breiten, Anschlussränder und überlagerungsfreie Bodenflächen.

### 1.60 – Gartenweg bis zur Auhaldenstraße

Der schmale Weg (OSM 136 im Export) endet bündig an der Westkante der Auhaldenstraße. Die letzten Meter öffnen sich trichterförmig; beide Materialien liegen auf den gleichen Geländedreiecken, ohne Überdeckung. Vier weitere Gebäudeteile (c21tX, c21tY, c21sI, c21tW) folgen LGL LoD2, zwei kleine befestigte Flächen und Gartenränder der DOP20-Lesung. Drei einzelne Baumkronen stehen an ihren nDOM-Koordinaten und verwenden die gemessenen Höhen. `node scripts/check-schiessberg160.mjs` prüft Wegende, Gebäudeflächen, Baumlage und mögliche Belagsüberlagerungen.

### 1.61 – Die Höfe gegenüber dem Gartenweg

Auf der Ostseite der Auhaldenstraße bleiben die zwei hellen Zufahrten getrennt. Gegenüber der Mündung des Gartenwegs liegt der Garten, kein Übergang. Der kurze helle Weg im Garten ist eine DOP20-Interpretation. Sieben LoD2-Bauteile (rZDd4/d5/d6/d7/d8/d9/de) bilden zwei Gruppen mit unterschiedlichen Flachdach-Höhen. Gemeinsame Innenwände sind ausgeblendet, nur sichtbare Stufen bleiben. `node scripts/check-schiessberg161.mjs` prüft beide Straßenanschlüsse und die davorliegenden Beläge.

### 1.62 – Feuerwehrhaus und Zunftheim an der Auhaldenstraße

Das Gerätehaus c21sG, das Zunftheim c21sH und der östliche Unterstand i6yzd folgen ihren amtlichen LoD2-Hüllen. Die Ortszuordnung ist im [Gutachten der Gemeinde zum Schießberg Nord](https://www.maselheim.de/fileadmin/Dateien/Gutachten_BPlan_Am_Schiessberg_Nord_-_AEpfingen_9-IV-19_Aktualisiert.pdf#page=18) beschrieben. Die Fläche zwischen den beiden Straßenseiten, schmaler Belag hinter dem Zunftheim und der östliche Feldrain sind am DOP20-Luftbild ausgerichtet. Keine unbelegten Tor- oder Fensteranordnungen. Drei Bäume nördlich des Vorplatzes folgen den nDOM-Positionen und -Höhen. `node scripts/check-schiessberg162.mjs` prüft die Flächen und beide Übergänge zur Straße.

### 1.63 – Westliche Einmündung und Baumgarten

Die drei Arme am gemeinsamen Auhaldenstraßen-Knoten (OSM 66/165 im Export) besitzen jetzt eine einzige abgerundete Verbindungsfläche. Die Fahrbahn westwärts und zum Feuerwehrplatz wird auch im Luftbildmodus durchgängig gerendert. Ein grüner Rand schließt den verbleibenden Keil am Vorplatz. Im Umfeld wurden ein Ziegelhaus und drei kleine Flachdachbauten nach LoD2, zwei helle Bodenflächen nach DOP20 sowie vier einzelne Bäume mit nDOM-Position und -Höhe ergänzt. `node scripts/check-schiessberg163.mjs` prüft alle drei Fahrbahnanschlüsse und die angrenzenden Flächen.

### 1.64 – Mozartweg und Feldrand

Der Mozartweg ist ab der Auhaldenstraße durchgängig texturiert. An der Einmündung der beiden OSM-Segmente 293 und 294 verwenden die drei Arme nun eine gemeinsame abgerundete Fahrbahnfläche. DOP20 unterscheidet den grünen Straßenrand, die große helle Fläche nördlich davon und die offenen Felder im Süden. Der graue Belag ist ohne erfundene Parkplatzmarkierungen dargestellt. Einzelne Grashalme und niederfrequente Materialschattierung brechen großflächige Wiederholungen; ein zusätzlicher Baum steht auf seiner nDOM-Position mit gemessener Höhe. `node scripts/check-schiessberg164.mjs` prüft Flächen, Grüntrennung und Straßenanschlüsse.

### 1.65 · Mozartweg Süd und Anschluss Richtung Schubertweg

Die östliche T-Einmündung folgt den OSM-Achsen und nutzt eine einzige geländegetreue Fläche mit drei gemeinsam genutzten Straßenkanten. Südlich davon verbindet sich die Fahrbahn bis in den Schubertweg. Zwei kurze an das Straßenprofil angesetzte Zufahrten und getrennte Grün-, Kies- und helle Bodenflächen folgen dem DOP20-Luftbild. Die helle Fläche ist bewusst nicht als Parkplatz oder Gebäude bezeichnet. Vier amtliche LGL-LoD2-Körper behalten ihre unterschiedlichen Dachformen, mit sauberer Geometrie am Übergang der zwei westlichen Giebel. Ohne Straßenfoto sind Fassadenoberflächen angenähert; Fenster und Türen werden nicht erfunden. Menü: **Mozartweg · Abzweig und erste Wohnhöfe**.

Die zwei bereits vorhandenen OSM-Gebäude auf der hellen Stelle haben in diesem Datenausschnitt kein amtliches LoD2-Gegenstück und bleiben eigenständige Platzhalter mit geschätzter Höhe. Luftbildoberfläche und OSM-Grundrisse sind dort nicht derselbe verifizierte Bauzustand.

### 1.66 · Östlicher Straßenbogen am Mozartweg

Der östliche Bogen ist jetzt durchgehend als Asphaltmodell ausgebildet und an beiden Knoten mit gemeinsamen Querschnitten ans bestehende Modell angeschlossen. An der inneren Kurve folgt der schmale Seitenweg seiner eigenen Achse und Breite. Wiesen, dunkelgrüner Saum und heller Boden folgen dem LGL-DOP20; Bordsteine, Schilder und Markierungen wurden nicht ergänzt. Die DOP-dunklen Dächer der zwei kartierten OSM-Grundrisse bleiben in Höhe und Form Platzhalter. nDOM-Punkt 520 liegt innerhalb des nördlich angrenzenden OSM-Grundrisses und wird hier nicht als Baum auf dem Dach interpretiert. Menü: **Mozartweg · Östlicher Straßenbogen**.

### 1.67 · Wege am östlichen Waldrand

Die östlichen Feldwege folgen den beiden OSM-Achsen vom Mozartweg bis zum Waldrand. Die schmale Abzweigung und der Übergang vom Asphalt zur helleren Wegoberfläche teilen sich die exakt gleichen Querschnitte mit den angrenzenden Meshes. Offener Acker, Grünsaum und Waldboden folgen dem LGL-Luftbild; Bodenbelag und Bearbeitungsspuren sind visuell angenähert, keine Aussage über den exakten Belag. Sieben sichtbare Kronen verwenden die Standorte und Höhen aus dem nDOM, mit individuell modellierten Ästen. Menü: **Mozartweg · Feldwege und Waldrand**.

### 1.68 · Weiche Übergänge zwischen Bodenmodell und Luftbild

Elf ausgewählte Bodenflächen am Mozartweg und am östlichen Waldrand übernehmen an ihren freien Außenkanten über etwa vier bis neun Meter die Farbe des bereits georeferenzierten LGL-Luftbilds. Das bestehende Gelände und die Feldweg- und Straßen-Meshes bleiben unverändert: Es werden keine neuen überlappenden Flächen oder transparenten Schichten angelegt. Gemeinsame Straßen- und Wegkanten sind nicht als Ausblendkanten markiert. Ist das Luftbild ausgeschaltet, werden wieder ausschließlich die Modellmaterialien gezeigt.

### 1.69 · Waldsaum hinter den Feldwegen

Weitere 19 Kronen am östlichen Waldsaum ersetzen die vereinfachten doppelten Körper. Positionen und Höhen bleiben die im Projekt vorhandenen nDOM1-Werte. Breite, hohe und gestufte Kronen mit unterschiedlich geformten Ästen, Trieben und Blattflächen sind visuell modelliert, keine Bestimmung von Baumarten. Unterholz steht nur außerhalb der drei OSM-Wege und hält auch die schmale, separat kartierte Waldpassage frei. Drei zusammengefasste Meshes für Holz, Kronen und Unterholz. Menü: **Mozartweg · Am Waldrand**.

### 1.70 · Schmaler Waldpfad

Der kartierte Fußpfad im östlichen Wald ist rund 67 m lang und 1,25 m breit. Er bleibt am westlichen Ende unverbunden, im Osten mündet er mit gemeinsamen Kanten in den Wirtschaftsweg. Die Strecke folgt dem vorhandenen Geländemodell statt einer flachen Rampe (Gesamtgefälle rund 12 m). Der Pfaduntergrund ist geschätzte Walderde mit angedeutetem Laub, kleinen Kieseln und Halmen am Rand, keine vermessene Belagsaufnahme. Der frühere Waldboden-Aufleger wurde geometrisch aus dem Pfadprofil ausgeschnitten. Der Fußpfad ist in beiden Luftbildmodi sichtbar. Menü: **Mozartweg · Schmaler Waldpfad**.

Die Krone des nDOM-Punkts 417 bleibt an ihrer Position; der nur geschätzte Stammfuß sitzt daneben am Wegrand, statt den Pfad zu blockieren.

### 1.71 · Durchgehender Wirtschaftsweg am Wald

Der Wirtschaftsweg läuft rund 133 m weiter nach Norden und rund 83 m weiter nach Süden auf den kartierten Achsen. Am südlichen Übergang teilen sich beide OSM-Abschnitte denselben Querschnitt. Die zwei äußeren Enden gehen im Luftbildmodus über etwa zwölf Meter ins georeferenzierte Luftbild über; ohne Luftbild bleibt der Anschluss an die übrigen Weg-Meshes geschlossen. Die unebene Erdoberfläche und zwei dezent angedeutete Fahrspuren sind Visualisierungen, keine Belagsvermessung. Fünf weitere Bäume und schmale Grassäume am Wegrand behalten die Kronenpositionen und Höhen aus dem nDOM; geschätzte Stammfüße bleiben außerhalb des Wegprofils. Menü: **Mozartweg · Wirtschaftsweg am Wald**.

### 1.72 · Dürnach am östlichen Waldsaum

Auf rund 133 m ersetzt ein gegliedertes Bachbett das bisherige flache Farbband. Der Verlauf folgt der kartierten Dürnach. Das lokale Geländeraster bildet Ufer, flache nasse Bereiche und ein eingesenktes Bett; die umliegenden Rasterkanten behalten ihre DGM-Höhen. Die Wasseroberfläche hat eine eigene, animierte Strömungsstruktur mit seitlichem Reflexionsverlauf. Abgerundete Ufer und Gräser sind eine visuelle Rekonstruktion; die Gewässerbreite von rund zwei Metern und die Tiefe sind Modellannahmen, nicht vermessen. Menü: **Dürnach · Am östlichen Waldsaum**.

### 1.73 · Dürnach-Biegung am Wiesenrand

Das detaillierte Bachbett reicht über die alte Endkante hinaus in den nächsten nördlichen Bogen. Die kartierten Stützpunkte bleiben die Grundlage; kurze Rundungen von wenigen Metern mildern harte Polygonknicke. Bachbett, Uferfarbe und animiertes Wasser laufen als ein zusammenhängender Abschnitt weiter. Das nasse Sediment und Ufergras wurden durch den Bogen mitgeführt. Keine Querung oder bauliches Hindernis modelliert. Menü: **Dürnach · Biegung am Wiesenrand**.

Sechs Uferkronen mit nDOM-Position und modellierten Ästen ersetzen einfache Platzhalter. Wo eine senkrechte Stammachse im Wasser gelandet wäre, sitzt nur der geschätzte Stammfuß am Ufer; die Kronenposition bleibt erhalten.

### 1.74 · Dürnach bis zum nördlichen Geländerand

Das animierte Bachbett läuft jetzt vom östlichen Waldsaum bis an die nördliche DGM-Grenze. Das Wasser endet exakt an der Kartenkante, nicht an einer scheinbaren Barriere. Der separat kartierte schmale Graben am Wiesenbogen ist als eigener, mit der Dürnach verbundener Wasserlauf erhalten und ersetzt das frühere gerade blaue Band. Grabenprofil und Gewässerbreite sind angenähert; es wird kein Überflutungsbereich behauptet. Nur die Geländezellen nahe den beiden Läufen werden fein unterteilt; zur nahen Forststraße fällt die Uferform auf das ursprüngliche DGM zurück. Fünf weitere Uferkronen nutzen die vorhandenen nDOM-Punkte. Menü: **Dürnach · Nördlicher Modellrand**.

### 1.75 · Dürnach flussaufwärts am Feldrand

128 m 3D-Bachbett und Wasser flussaufwärts ergänzt; mit dem nördlichen Abschnitt jetzt rund 500 m. Die Dürnach folgt hier dem kartierten Lauf zwischen Wiese und Feld. Die geneigte Wasseroberfläche ist aus dem DGM angenähert und am bisherigen Abschnitt angeschlossen. Neun unterschiedlich modellierte Baumkronen ersetzen entlang des neuen Abschnitts einfache Bäume; ihre Kronenpunkte stammen aus dem nDOM. Der östliche Wirtschaftsweg liegt außerhalb des Uferumbaus. Keine Brücke oder befestigte Ufermauer ergänzt (hier nicht belegt). Menü: **Dürnach · Ufer am Feldrand**.

### 1.76 · Dürnach-Wiesensaum in Bodennähe

Am oberen Dürnachabschnitt ergänzt eine fein wiederholte Grastextur die Farben der vorhandenen DOP20-Wiese. Sie wird direkt auf demselben Geländematerial berechnet und blendet mit der Entfernung aus. Grasbüschel bestehen aus Gelände-verankerten, geknickten Halmen. Wasserbett, Sedimentstreifen und kartierter Wirtschaftsweg bleiben frei. Die Dürnach-Uferbäume haben zusätzlich eine gerichtete Rindenstruktur. Die feinen Materialdetails sind modelliert, nicht einzeln kartiert; DGM, Luftbild und Wasserlauf bleiben unverändert. Menü: **Dürnach · Wiesensaum auf Fußhöhe**.

### 1.77 · Gehölzsaum am östlichen Hang

Der vom Dürnach-Ufer sichtbare Gehölzsaum hat unregelmäßige, unterschiedlich breite 3D-Kronen, eigene Astgabeln und gestaffelte Höhen statt der bisherigen Kugel-Platzhalter. Jede Krone folgt dem nDOM-Punkt und der dort geschätzten Höhe. Baumarten und genaue Stammfüße lassen sich aus dem DOP20 nicht sicher bestimmen. Wo ein aus dem Kronenpunkt abgeleiteter Stamm in einen kartierten Weg geraten würde, wird nur der Stammfuß versetzt. Tests prüfen Geländeanschluss, Straßenfreiheit der Stämme und Ausschluss doppelter Baum-Instanzen. Menü: **Dürnach · Baumkronen am Osthang**.

### 1.78 · Fahrbahn und Parallelweg am Osthang der Dürnach

Rund 270 m der Straße vom östlichen Hang und des getrennten Parallelwegs folgen den vorhandenen Geländedreiecken. Die modellierten Bänder übernehmen die OSM-Breiten von 6 m und 1,25 m; der kurze, kartierte Verbindungsweg im Norden trifft exakt die jeweiligen Kanten. Luftbild und ein eigener Gras-/Schotterton auf dem vorhandenen Gelände erhalten den Grünstreifen. Die Fahrbahn bekommt eine eigene Asphalttextur; helle Markierungsreste sind nur abschnittsweise und angenähert nach DOP20 dargestellt. Der feine Belag des Parallelwegs ist eine Näherung. Die übrigen Wege bleiben im Modell erhalten. Menü: **Dürnach · Osthangstraße und Parallelweg**.

### 1.79 · Nordanschlüsse und Hofzufahrt am Osthang

Die Fahrbahn mit ihrem separaten Parallelweg führt rund 117 m weiter nach Norden. Auf der Westseite schließt der Feldweg an, auf der Ostseite quert die Hofzufahrt den Parallelweg und läuft bis in den nächsten kartierten Wegabschnitt. Die zwei kurzen Zufahrtsmündungen weiten sich nach dem Luftbild auf, außerhalb bleiben die kartierten Wege schmal. Keine Bordsteine, Schilder oder Querungsmarkierungen erfunden. Schwache Randstriche am nördlichen Straßenstück sind nach dem DOP20 angenähert. Ein durchgehender Höhenanschluss und verschnittfreie Flächen sind im Modell getestet. Menü: **Dürnach · Nordanschlüsse und Hofzufahrt**.

### 1.80 · Nordhof an der Dürnach-Zufahrt

Die knapp 48 m lange Halle (`DEBW_001000c2nyi`) und der kleine Giebelbau (`DEBW_001000c2nFM`) behalten exakt die LoD2-Dachflächen und Giebel. Warmer Dachton am Hauptbau und kühles Grau am kleinen Bau folgen dem DOP20. Dachmaterial, First- und Traufabschlüsse sowie Sockel sind modellierte Näherungen. Fassadentore und Fenster lassen sich vom Luftbild nicht belegen und wurden nicht ergänzt. Der helle Hofstreifen an der Westseite und der breitere Bereich im Norden sind bodennah modelliert, ohne in die Hofzufahrt oder die Hallengrundrisse zu ragen. Der Osten bleibt grün. Die Kronen um den Hof folgen den vorhandenen nDOM-Punkten. Menü: **Dürnach · Giebelhalle und Nordhof**.

### 1.81 · Östlicher Wirtschaftsweg bis an den Modellrand

Vom Nordhof führt die helle Wirtschaftswegspur weitere rund 164 m nach Osten bis zur DGM-Kante. Der im DOP20 und in OSM vorhandene nördliche Abzweig am Ende ist auf seinen ersten rund 37 m modelliert. Beide Wege liegen auf der vorhandenen Geländeoberfläche und treffen am Abzweig ohne Überlappung aufeinander. Die mineralische Oberfläche und der grasige Rand sind angenähert; es gibt keine erfundenen Bordsteine, Bemalung oder zweite Zufahrt zur weiter nördlichen hellen Fläche. Elf weitere Saumkronen verwenden die vorhandenen nDOM-Punkte und bleiben neben dem Weg. Menü: **Dürnach · Östlicher Wirtschaftsweg und Abzweig**.

### 1.82 · Wegschleife und Grüninsel am östlichen Modellrand

Der nördliche Abzweig ist nun über weitere rund 156 m bis durch die komplette knapp 123 m lange Schleife als 3D-Oberfläche ausgearbeitet. Die Breite folgt dem sichtbaren Luftbild: enger am Nordbogen, breiter auf dem südlichen Querstück. Drei gerundete Arme treffen am gemeinsamen OSM-Knoten auf exakt denselben Geländerippen. Die üppigere Grüninsel und die zweite begrünte Mulde bleiben frei vom Wegbelag; bodennaher Bewuchs und weiche Erdpartien sind modelliert, nicht einzeln kartiert. Die sichtbaren, aber nicht belegten Spuren außerhalb des Wegs wurden nicht als weitere Straße ausgegeben. Menü: **Dürnach · Wegschleife und Grüninsel**.

### 1.83 · Ackerrandweg hinter dem Gehölzsaum

501 m des separaten Wirtschaftswegs um den östlichen Acker sind als geländebündige 3D-Spur ausgearbeitet, vom südlichen Übergang bis zur östlichen Modellkante. Die kartierte Breite von 2 m bleibt unter der Baumreihe durchgängig erhalten. Helle Fahrspuren, ein unregelmäßiger Grasrand und einzelne modellierte Halme geben dem schmalen Weg Tiefe; der Belag wird nach dem DOP20 nicht als Asphalt ausgegeben. Der Wirtschaftsweg vom Nordhof bleibt innerhalb der Geländekante davon getrennt. Ihre gemeinsame kartierte Verbindung liegt weiter östlich außerhalb des Modells. Menü: **Dürnach · Ackerrandweg hinter dem Gehölzsaum**.

### 1.84 · Kleinbau und Baumfreistellung am Ackerrand

Der kleine, im Luftbild größtenteils überschattete Bau am Ackerrand ist ausschließlich als OSM-Grundriss belegt. Der alte rote, zu hohe Platzhalter weicht einer zurückhaltenden grauen Modellhülle auf genau diesem Grundriss. Höhe und Dachform sind nicht vermessen; Türen und Fenster wurden nicht erfunden. Beim überhängenden Baum nDOM 167 bleiben Kronenstützpunkt und Höhe erhalten, der errechnete Stammfuß sitzt nicht mehr an der Wand. Der Hauptbaum wurde auf geometrische Durchdringungen geprüft. Gras und niedriger Bewuchs ergänzen den Rand. Eine weich auslaufende Nahaufnahme des amtlichen DOP20 wird auf dieselbe Geländeschicht gelegt. Datenquelle: LGL, www.lgl-bw.de, dl-de/by-2-0. Menü: **Dürnach · Kleinbau am Ackerrand**.

### 1.85 · Amtliches Nah-Luftbild über den gesamten Osthang

Rund 19 Hektar zwischen dem Nordlauf der Dürnach, dem Nordhof und der östlichen Modellkante haben im Luftbildmodus ein schärferes Orthofoto. Es stammt aus dem offenen [DOP20-Dienst des LGL](https://www.lgl-bw.de/Produkte/Geodatendienste/Luftbildprodukte/) und kommt mit etwa 20 cm pro Pixel statt rund 70 cm in der Dorfübersicht. Das amtliche Bild bleibt auf den bestehenden Geländedreiecken; West- und Südrand werden über etwa neun Meter eingeblendet. Die neueren Straßenmaterialien nutzen für die Schatten denselben Bildausschnitt. Weder Gebäude noch Baumpositionen oder Höhen wurden dadurch verschoben. Mit **Osthang-Detail an/aus** lässt sich bei unveränderter Kamera direkt vergleichen. Die vier bestehenden Nah-Luftbilder bleiben erhalten. Datenquelle: LGL, www.lgl-bw.de, dl-de/by-2-0.

### 1.86 · Natürlichere 3D-Kronen am Ackerrand

79 Bäume am Osthang, am Nordhof und am Wirtschaftsweg haben unregelmäßig gerundete Kronen mit unterschiedlich großen Laubgruppen. Die alten flachen Stufen sind durch überlappende Volumen mit räumlichen Blattflächen und wieder weicheren Lichtübergängen ersetzt. Einige Silhouetten sind breiter oder einseitig ausladender, orientiert am DOP20. Die nDOM-Kronenpunkte, Höhen, Stammfüße und tragenden Äste wurden nicht verschoben; der Test vergleicht die vollständigen alten Stamm- und Astpuffer. Die Baumarten und feinen Kronenformen sind modelliert, nicht vermessen. Menü: **Dürnach · Baumkronen am Ackerrand**.

### 1.87 · Ackerrandweg am Sonnenrain

- Rund 83 m ergänzen die zuvor nur vereinfachte Südzufahrt am Osthang. Die beiden Fahrspuren enden in einer breiteren Einfahrt am gemeinsamen OSM-Knoten mit dem Sonnenrain. Die Randbreiten und Oberfläche sind aus dem amtlichen DOP20 angenähert, nicht vor Ort vermessen; keine erfundenen Bordsteine oder Fahrbahnmarkierungen.
- Die Oberfläche des Sonnenrains ist als texturierter Asphalt auf denselben Geländedreiecken aufgebaut. Die Feldwegfläche endet exakt an deren Kante; das alte Straßenband wird hier nicht zusätzlich gezeichnet. Der Anschluss ist direkt über „Sonnenrain · Anschluss an den Ackerrandweg“ anfliegbar.
- Prüfen mit `node scripts/check-osthangstrasse178.mjs`: durchgehende Übergänge, kein zweiter Oberflächentreffer, konstante Höhe über dem Geländedreieck und freie Grasränder.
- Ergänzt: ca. 1,8 ha schärferes DOP20-Luftbild (20 cm) um den Anschluss, auf dem vorhandenen Gelände mit weich auslaufenden Rändern. Drei örtliche nDOM-Kronen ersetzen die groben Baumkörper; Höhe und Lage stammen aus den Geodaten, die Verzweigung ist modelliert.

### 1.88 · Hofzufahrt und Solardach am Sonnenrain

- Die Hofeinfahrt ist eine durchgängige 3D-Fläche vom Sonnenrain bis zwischen die vier LoD2-Baukörper. Asphalt und Hof haben eine gemeinsame Kante, keine zweite Schicht. Die Hofumrisse, der helle Streifen neben dem Dach und die niedrige Hecke orientieren sich am DOP20. Die Materialart und Heckenhöhe sind angenähert.
- Vier LoD2-Teile mit zehn amtlichen Dachflächen, getrennten Dach- und Wandmaterialien sowie am Gelände verankerten Sockeln. Eine doppelte Trennwand entfällt. Das Solarfeld ist geometrisch auf die westliche Dachfläche gesetzt; Anordnung und Anzahl der Einzelmodule sind eine Annäherung. Keine unbelegten Türen und Fenster.
- Drei weitere nDOM-Bäume mit verzweigter Krone. Szenentest: `node scripts/check-sonnenhof188.mjs`.

### 1.89 · Einmündung Sonnenrain an der Baltringer Straße

- Die aufgeweitete Einmündung verbindet Baltringer Straße und beide Sonnenrain-Arme. Der separate Parallelweg läuft auf rund 63 m in die Einmündung, mündet aber nicht separat in die Baltringer Straße. Zwei getrennte Graszungen bleiben offen und erhalten niedriges, bodenschlüssiges Gras. Die Einmündungsbreiten orientieren sich am Luftbild; keine neuen Fahrbahnmarkierungen oder erfundenen Bordsteine.
- Eigene 20-cm-LGL-DOP-Fläche (rund 0,83 ha). Zehn nDOM-Baumstandorte mit verzweigten Kronen statt einfacher Platzhalter.
- Test: `node scripts/check-baltringer189.mjs`, mit Querschnitten auf beiden Seiten aller fünf Flächenanschlüsse, Höhenabgleich und Überlappungsprüfung.

### 1.90 · Baltringer Straße und Parallelweg durchgehend

- Die rund 201 m lange Fahrbahn zwischen dem Osthang und der Sonnenrain-Einmündung folgt durchgehend den Geländedreiecken. Der Übergang an der OSM-Grenze zwischen den Straßenabschnitten benutzt dieselbe Kante. Rund 150 m Parallelweg ergänzen das verbleibende Stück; der Grasstreifen bleibt bis auf den kurzen belegten Queranschluss offen.
- Westlicher Feldweg und kurzer Queranschluss aus OSM und LGL-DOP geprüft. Beide enden an der asphaltierten Kante und werden nicht als doppelte Straßenfläche darübergelegt. Keine zusätzlich erfundenen Markierungen.
- Rund 3,1 ha amtliches Nah-Luftbild (20 cm), drei zusätzliche nDOM-Einzelbäume und niedrige Grasbüschel zwischen Fahrbahn und Weg; Höhen und Anschlussmaße bleiben eine Modellannäherung.
- Szenentest: `node scripts/check-baltringer190.mjs`.

### 1.91 · Feldweg bis zur Dürnach

- Die westliche Feldzufahrt reicht jetzt als durchgehender Zweispurweg über insgesamt rund 208 m von der Baltringer Straße bis zur Gabel am östlichen Dürnachufer. Der Anschluss an beide Uferwege nutzt drei gemeinsame Geländekanten. OSM und DOP20 zeigen hier keine Querung der Dürnach; es wurde keine Brücke ergänzt.
- Ca. 2,6 ha amtliches Nah-Luftbild (20 cm), zwei ausgefahrene Spuren mit Gras dazwischen, bodenschlüssige Gräser am Feldrand und detaillierte nDOM-Kronen am Ufer. Breiten und Grasdetails sind angenähert.
- Szenentest: `node scripts/check-feldweg191.mjs`.

### 1.92 · Dürnach-Bachbett an der Ufergabel

- Der vertiefte 3D-Bachlauf setzt sich rund 195 m flussaufwärts bis über die Feldweg-Gabel hinaus fort. Die einfache blaue Fläche wird dort durch ein Bachbett, modellierte feuchte Böschungen, Seggen und bewegtes Wasser ersetzt. Rundungen entlang der OSM-Achse, nicht als neue Seitenarme; keine Brücke ergänzt.
- Nur die fürs Ufer nötigen Geländekacheln werden feiner unterteilt. Die äußeren Kanten, Uferweg-Höhen und der bestehende Detailabschnitt im Norden schließen unverändert an. Wasserstand, Böschungshöhe und Fließprofil sind aus dem Relief angenähert, nicht vor Ort vermessen.
- Szenentest: `node scripts/check-duernach172.mjs`.

### 1.93 · Fußgängerquerung über die Dürnach

- Der östliche Uferweg führt jetzt bis zum in OpenStreetMap markierten Fußgängersteg. Westlicher Fußweg, schmale Gehfläche, beide Rampen und die östliche Weggabel sind als eigene 3D-Oberflächen aneinandergeführt, statt eines über die gesamte Querung schwebenden Standardstreifens.
- OSM belegt die Querung; im LGL-DOP20 liegt die Querung unter Baumkronen. Spannweite, Gehflächenprofil und Material sind daher angenähert. Keine unbelegten Geländer oder Stufen. Die Wegebreiten folgen den vorhandenen Modelldaten.
- Rund 2,2 ha amtliches Nah-Luftbild (20 cm) und verzweigte nDOM-Kronen am Uferweg.
- Rund 180 m mehr modelliertes Bachbett ersetzen den flachen Wasserstreifen unter dem Steg. Der Wasserstand bleibt eine Schätzung, keine Pegelmessung.
- Szenentests: `node scripts/check-steg193.mjs` und `node scripts/check-duernach172.mjs`.

### 1.94 · Wiesenpfad vom Dürnachsteg zum Kreuzweg

- Der etwa 100 m lange Fußweg vom Steg bis zum Kreuzweg ist jetzt durchgehend als schmale, stellenweise überwachsene Trittspur auf dem Gelände modelliert. Der zuvor fehlende Detailabschnitt schließt an den vorhandenen Stegweg an. Das Luftbild zeigt keine asphaltierte Trasse.
- Die Weggabel im Wald verbindet den Wiesenpfad, den Kreuzweg, beide Feldweg-Arme und den Zugang zur kartierten Treppenroute. Die Stufen sind unter dem Blätterdach nicht einzeln erkennbar. Stufenzahl, Geländer und Ausstattung wurden daher nicht ergänzt.
- Rund 1,2 ha amtliches Nah-Luftbild (20 cm), einzelne Laubkronen nach nDOM und Gräser an den Wegrändern. Szenentest: `node scripts/check-kreuzweg194.mjs`.

### 1.95 · Kreuzweg am Waldhang

- Der Kreuzweg reicht als zusammenhängender Hangpfad von der unteren Waldgabel bis zum kartierten Anschluss am Grotteweg. Eingebunden sind der kurze westliche Fußwegabzweig und die letzten Meter des verbindenden Feldwegs. Der getrennte Weg weiter östlich erhält keine erfundene Verbindung.
- Rund 2,9 ha LGL-DOP20 (20 cm), eigene Böschungsvegetation und verzweigte Laubkronen nach nDOM. Unter den Baumkronen ist der Belag nicht sicher erkennbar. Dort bleibt die schmale Trittspur in Lage und Breite angenähert; keine erfundenen Treppen oder Geländer.
- Szenentest: `node scripts/check-kreuzhang195.mjs`.

#### Hausdetail am Grotteweg

- Weißes Giebelhaus DEBW_001000c2nB4: Die beiden amtlichen LoD2-Dachflächen behalten ihre Maße; Anthrazitziegel, First und Rinnen sind eigene 3D-Teile. Bogenfenster auf der Traufseite und die beiden sichtbaren Giebelfenster haben echte Wandöffnungen, Laibungen, Rahmen, Sprossen, Glas und Bänke. Maße der Öffnungen sind visuell geschätzt, nicht vermessen.
- Sichtbezug: [Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1540483,9.8654461&heading=209&pitch=2). Das Panorama ist keine Textur. Verdeckte Rückseiten bleiben unverifiziert.
- Drei unterschiedlich geformte Koniferen und ein Gehweg mit einzelnen niedrigen Bordsteinen.

### 1.96 · Walmdachhaus und Hofgebäude am Grotteweg

- Zwei benachbarte Bauten, DEBW_001000c2nBo und DEBW_001000iiBC3, behalten amtliche LGL-LoD2-Konturen und neun individuelle Dachflächen. Das dunkle Walmdach hat texturierte Flächen, räumliche Traufen und Grate; der helle Nebenbau eine schlanke dunkle Dachblende. Die Sockel schließen bei Bedarf an das DGM an.
- Hof, Hauszugang, Grünfläche und gebogene 3D-Hecke folgen dem [LGL-DOP20](https://www.lgl-bw.de/). Die genaue Pflasterart und Dachdetails sind angenähert; ohne bestätigten Straßenblick keine neuen Fenster oder Tore. Die Luftaufnahme wird nicht auf Hauswände projiziert.
- Szenentest: `node scripts/check-grottehof196.mjs`.

### 1.97 · Straßenfassade und offener Carport

- Die [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1540728,9.8651756&heading=337&pitch=6) bestätigt auf der Südseite zwei graue Garagentore unter einem Balkon, dunkle Glasfelder in der Loggia, Rollläden und einen versetzten Eingang. Öffnungen, Laibungen, Stufen und Brüstung sind echte Geometrie, keine Fototexturen. Abmessungen der kleinen Bauteile aus der Perspektive angenähert.
- Der helle Nebenbau ist kein geschlossener Block, sondern ein offener Carport. Das amtliche Dach steht auf Stahlpfosten und Holzträgern; Pflaster läuft darunter weiter. Die verdeckte Rückseite des Wohnhauses bleibt unverändert.
- Szenentest: `node scripts/check-grottefront197.mjs`.

### 1.98 · Weißes Eckhaus am Übergang Eichweg / Birkengrund

- An DEBW_001000c2nBm sind Giebel und Traufseite nach der [Straßenaufnahme vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1540419,9.8649037&heading=289&pitch=7) räumlich nachgebaut: dreiteiliges Frontfenster, Rollläden, schmale Tür, Holzbalkon und Gartentreppe mit Handlauf.
- Dachform aus LoD2, Solarfläche und Gehwegbogen zusätzlich mit dem amtlichen LGL-DOP20 abgeglichen. Die Breite und Teilung der einzelnen Solarmodule, die vom Foto verdeckten Übergänge und kleine Abmessungen sind angenähert. Die Rückseite bekommt keine erfundenen Fenster.
- Szenentest: `node scripts/check-eichgiebel198.mjs`.
- Ergänzt: zwei einzeln modellierte Gartenbäume nach Luftbild, Bodendecker am Hang und ein Geländeantritt hinter dem oberen Treppenpodest.

### 1.99 · Glasgiebel und verbundene Garagen am Eichweg

- Aus [der Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1539777,9.8646427&heading=250&pitch=6): großer giebelhoher Ausschnitt mit vier Glasfeldern, braune Dachkanten und sichtbare Seitenfenster am Wohnhaus DEBW_001000c2nBl. Verdeckte Rückansichten bleiben am amtlichen LoD2.
- Die niedrigen Nebengebäude DEBW_001000c2nBn und DEBW_001000c2nBk behalten ihre zwei unterschiedlichen Dachflächen und die tatsächliche Gebäudefuge. Die sichtbare Front hat helle profilierte Tore, eine rötliche Bretterverkleidung und einen am Gelände sitzenden Pflasterhof. Kleine Abmessungen und Materialfugen geschätzt.
- Szenentest: `node scripts/check-eichglas199.mjs`.

### 2.00 · Südseite am Eichweg

- Aus [der Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1539777,9.8646427&heading=195&pitch=3): weißes Wohnhaus mit braunem Holzgiebel, zwei Giebelfenstern, Rollläden, dunkler Haustür, Dachrinne und Kamin. Die sichtbaren Öffnungen sind eingeschnitten, verdeckte Hausseiten bleiben bei LoD2.
- Zwei benachbarte Doppelgaragen mit unterschiedlichen Dachhöhen und vier eingelassenen braunen Toren. Dazu Pflasterzufahrt, Gehweg, Eingangsstufen und Hecken. Grundformen aus LGL-LoD2; Feinmaße und rekonstruierte Oberflächen sind angenähert.
- Szenentest: `node scripts/check-eichsued200.mjs`.

### 2.01 · Rundbogenfenster, Dachfenster und Giebelbalkon

- Bei DEBW_001000c2nB3 zeigen [die Straßenbilder von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1540419,9.8649037&heading=195&pitch=3) ein schmales Rundbogenfenster, einen Holzbalkon am Giebel und zwei Dachfenster zur Straße. Die sichtbaren Öffnungen sind geometrisch ausgeschnitten. Podest und Stufen rekonstruieren den dauerhaften Zugang; Gerüst und Dämmplatten aus der Bauphase sind nicht eingebaut.
- Amtliche Dachform aus LoD2, Solarfläche und Zufahrten mit LGL-DOP20 abgeglichen. Kleine Maße und Modulteilung angenähert; keine erfundenen Fenster auf der verdeckten Rückseite.
- Szenentest: `node scripts/check-rundbogen201.mjs`.

### 2.02 · Garage mit Dachterrasse am oberen Eichweg

- Die [Straßenaufnahme von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1536697,9.8639995&heading=270&pitch=4) zeigt zwei weiße Garagentore, eine Dachterrasse mit geschmiedet wirkendem Geländer und eine seitliche Betontreppe. Torlaibungen, Stufen, Dachpodest und die Geländeröffnung sind räumlich gebaut. Autos und das mobile Zelt sind nicht Teil des Gebäudes.
- Grundlage: amtliche Konturen für DEBW_001000c2nBi und DEBW_001000c2nBj. Die gepflasterte Auffahrt und das Solarfeld des Wohnhauses dahinter wurden mit LGL-DOP20 abgeglichen. Kleine Maße und die Modulteilung sind angenähert; die in den Straßenbildern verdeckte Wohnhausfassade hat keine erfundenen Fenster.
- Szenentest: `node scripts/check-terrasse202.mjs`.

### 2.03 · Hanghaus am Äpfinger Berg

- Vom Eichweg in die Kurve zum Äpfinger Berg: weißes Hanghaus mit zwei unterschiedlich hohen Flügeln, rotem Ziegeldach, einzeln modelliertem Dachfenster und den sichtbaren Fenstern der Ostfassade. Die Belege sind die [Straßenaufnahme vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1534999,9.8632733&heading=248&pitch=4) sowie amtliche LoD2-Daten und LGL-DOP20.
- Die vorgelagerte weiße Garage hat zwei eingeschnittene Tore, einen auskragenden Terrassenrand, Metallgeländer, seitliche Füllfelder und eine ans Gelände angepasste Zufahrt. Gartenspielzeug und geparkte Fahrzeuge nicht nachgebaut; verdeckte Bereiche bleiben abstrahiert.
- Szenentest: `node scripts/check-bergterrasse203.mjs`.
- Der höhere Gartenbereich bleibt als Geländeböschung modelliert. Ein hellblauer Bereich im Luftbild ist nicht eindeutig identifiziert und wird nicht als festes Bauteil behauptet.

### 2.04 · Weißer Giebel und offener Carport am Äpfinger Berg

- Am gegenüberliegenden Wohnhaus DEBW_001000c2nBH entstanden vier tief gesetzte Fenster mit rotbraunen Rahmen, Fensterbänken, sichtbare Sparrenköpfe und ein niedriger grauer Carport auf vier Stahlstützen. Der Unterstand bleibt durchsehbar; nicht als geschlossener Block modelliert. [Straßenaufnahme, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1533763,9.863051&heading=195&pitch=5).
- Pflaster, heller Steingarten, einzelne Polsterpflanzen und die Solarfelder auf dem hinteren Dach wurden mit LGL-DOP20 abgeglichen. Kleine Maße und Panelteilung angenähert; keine frei erfundenen Fenster an verdeckten Fassaden.
- Szenentest: `node scripts/check-bergcarport204.mjs`.

### 2.05 · Klinkergiebel und dunkle Garage am Äpfinger Berg

- Am Nachbargrundstück DEBW_001000c2nBP / DEBW_001000c2nBO: sandfarbener Klinkergiebel mit sechs eingeschnittenen Öffnungen, rotem Ziegeldach, gläsernem Eingangsvorbau und dunklem Sektionaltor. [Straßenblick auf Haus und Garage, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1533763,9.863051&heading=207&pitch=3).
- [Die näher aufgenommene Straßenkante](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1532319,9.8626993&heading=207&pitch=3) zeigt eine Naturstein-Stützmauer mit Stabgitter und geschnittener Hecke. Einzelsteine, Draht, Sichtschutzfeld und Pflaster sind modelliert. Zufahrten und Solarfelder mit LGL-DOP20 abgeglichen; Feinmaße und Modulteilung angenähert.
- Szenentest: `node scripts/check-bergmauer205.mjs`.

### 2.06 · Dachlandschaft und Hofzugänge an der nächsten Bergkurve

- Die amtlichen Grund- und Dachformen von DEBW_001000c2nBN, DEBW_001000c2nBM und DEBW_001000c2nBQ bleiben erhalten. Am Wohnhaus sind Ziegelmaterial und das im LGL-DOP20 sichtbare Solarfeld ergänzt, die Modulteilung ist angenähert. Der niedrige angrenzende Anbau und das getrennte Nebengebäude bleiben unterscheidbar.
- Die Einfahrten und Gartenwege folgen den Geländedreiecken, ohne Straße oder einander zu überlagern. Ohne neuen belastbaren Straßenblick sind Fassadenöffnungen noch nicht rekonstruiert.
- Szenentest: `node scripts/check-sattel206.mjs`.

### 2.07 · Glasvorbau und Balkone am Äpfinger Berg

- Die [Straßenaufnahme vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1532319,9.8626993&heading=321&pitch=6) belegt den weißen, asymmetrischen Südostgiebel mit zwei übereinanderliegenden Balkonen und den seitlich versetzten Glasvorbau von DEBW_001000c2nBN.
- Vier eingeschnittene Öffnungen mit tiefen Laibungen, sichtbare Rollläden, dünne Stabgeländer, Dachblende und Sparrenköpfe sind modelliert. Der Glasvorbau ersetzt die vormals geschlossene Wandfläche und trägt sein eigenes Geländer. Feinmaße geschätzt; kein Wohnmobil übernommen.
- Szenentest: `node scripts/check-glas207.mjs`.

### 2.08 · Garagentore und Hangtreppen am Äpfinger Berg

- [Straßenblick auf die westliche Gartengarage, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1531511,9.8624132&heading=348&pitch=2): zwei dicht gelattete Holztore, zweifach gerundete Betonblende und rötlicher Natursteinweg zur seitlichen Treppe. Der [Blick von Osten](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1532319,9.8626993&heading=321&pitch=6) zeigt die weiße Terrassengarage, Metallstäbe über der Einfahrt und die zweite Hangtreppe.
- Drei Öffnungen sind eingeschnitten. Die Stufen sitzen auf dem Gelände und enden in Podesten. Das Felsbeet ist aus Einzelsteinen und Pflanzpolstern modelliert. Maße geschätzt; Fahrzeuge und lose Dinge aus der Aufnahme nicht nachgebaut.
- Szenentest: `node scripts/check-hof208.mjs`.

### 2.09 · Weißer Giebel und Gartenzugang über den Holztoren

- [Straßenblick von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1531511,9.8624132&heading=348&pitch=2): fünf räumlich ausgeschnittene Öffnungen mit dunklen Rahmen, hellen Rollläden und Laibungen. Die versetzten Giebelwände und zwei Dachflächen von DEBW_001000c2nBR bleiben aus LoD2 erhalten.
- Sichtbare Sparren, die linke Terrasse mit modelliertem Rankgitter und unregelmäßigem Laub, sowie der obere Hangzugang bis zum Türpodest sind ergänzt. Die genaue Stufenzahl und Detailmaße sind aus den Bildproportionen geschätzt; nicht sichtbare Fassaden bleiben unverändert.
- Szenentest: `node scripts/check-giebel209.mjs`.

### 2.10 · Holderweg: Solardach, Vorplatz und Schotterspur

- Das Haus mit dunklem Dach und niedrigem Westanbau ist in diesem Bereich im Luftbild LGL-DOP20 erkennbar, aber im verwendeten LoD2-Bestand nicht vorhanden. Die generischen OSM-Körper werden ersetzt, nicht überlagert. Dachkontur und Solarfeld folgen dem Luftbild; Dachhöhen und Modulteilung geschätzt; verdeckte Fassadenöffnungen werden nicht behauptet.
- [Street View am Westabzweig, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1530921,9.862291&heading=315&pitch=3) zeigt die zweispurige Schotterzufahrt mit Grünstreifen, dichten Gehölzen und die Straßenleuchte mit Holderweg-Schild. Das auf einer anderen Zufahrt sichtbare Tor wird dem Solardachgrundstück nicht zugeschrieben.
- Szenentest: `node scripts/check-holder210.mjs`.

### 2.11 · Holderweg Süd: Hofzufahrt, Dachfenster und Gartenrand

- Die amtlichen Dachflächen des hellen Hauses DEBW_001000ijNvq sind erhalten. Die im Luftbild LGL-DOP20 erkennbaren dunklen Dachfenster sind mit ausgeschnittenen Laibungen modelliert, ohne aus der verdeckten Fassadenansicht weitere Fenster zu erfinden.
- Das dunkle, dreiteilige Grundstückstor ist im [Straßenblick von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1530921,9.862291&heading=270&pitch=3) sichtbar. Die Lage quer zur privaten Hofzufahrt basiert auf LGL-DOP20, Feinmaße geschätzt. Die öffentliche Straße bleibt frei.
- [Blick von der L266](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1526658,9.8616624&heading=354&pitch=6): niedrige Natursteinkante, Heckensaum und Grünböschung hinter dem Gehweg.
- Szenentest: `node scripts/check-suedhof211.mjs`.

### 2.12 · Südliche Einmündung vom Äpfinger Berg zur L266

- Die kleine gepflanzte Verkehrsinsel liegt im ankommenden Äpfinger Berg, nicht auf der L266. Ihre Lage und der sich weitende Asphalttrichter sind mit dem LGL-Luftbild abgeglichen. Der [Straßenblick von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1530921,9.862291&heading=180&pitch=3) zeigt Bord, Pflanzung, Leuchte, Rechts-vorbei und Vorfahrt gewähren.
- Zwei Asphaltflanken schließen ohne Überlappungen an den Kartenbestand an. Der westliche Gehwegbogen und der grüne Zwickel bleiben getrennt. An der L266 sind nur Randstriche ergänzt, kein unbelegter Fußgängerüberweg.
- Szenentest: `node scripts/check-suedknoten212.mjs`.

### 2.13 · Hofgruppe hinter der Hecke südlich der L266

- Die acht Dachflächen der vier zusammenhängenden Teile iiBCG, c2nAV, c2nAU und c2nST behalten ihre LoD2-Form. LGL-DOP20 zeigt rote Dächer, drei Solarfelder und den hellen Hof an der östlichen Zufahrt. Die Modulteilungen sind geschätzt.
- Die [Straßenaufnahme von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1528344,9.862654&heading=185&pitch=5) zeigt den geschnittenen Heckenrand und Giebel darüber. Die Hecke hat räumlich modellierte Blätter, und die Zufahrt ist ans Gelände angepasst. Verdeckte Fenster und Türen sind nicht ergänzt.
- Szenentest: `node scripts/check-hofL266-213.mjs`.

### 2.14 · Gemauerter Bogen in der Böschung

- Der [Straßenblick von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1529279,9.86348&heading=180&pitch=4) zeigt einen Ziegelbogen mit grauen Steinwangen, ein davorstehendes geschlossenes Gitter und Bewuchs. Die sichtbare Öffnung hat einen kurzen modellierten Innenbogen; Funktion und weiterer Verlauf sind nicht verifiziert.
- Das Gelände um den Eingang ist fein unterteilt und am sichtbaren Boden abgesenkt, damit das grobe Höhenraster nicht in die Öffnung ragt. Bordnaher Asphalt und Randlinie sind an die Höhen angepasst. Kleine Maße sind aus den Bildproportionen geschätzt.
- Szenentest: `node scripts/check-bogen214.mjs`.
