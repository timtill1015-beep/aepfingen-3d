# St. Blasius / Schulstraße
Die Karte und das Straßenmodell sind zwei Genauigkeitsstufen. LoD2 und DGM beschreiben die messbare Basis, nicht die Fassaden. Die Ortsansicht bei St. Blasius basiert auf Kauk0rs gemeinfreier Südaufnahme vom 28.07.2008 und amtlichen Luftbildern.
- DOP20-Ausschnitt: WMS LGL-BW ATKIS DOP20 C, Layer IMAGES_DOP_20_RGB, EPSG:4326, [9.85495,48.15473,9.85727,48.15565], 900 × 540 Pixel. Datenquelle: LGL, www.lgl-bw.de, dl-de/by-2-0. Nur für Lage und ungefähre Dachfarben, keine Ableitung von Fassaden.
- Nähere Kirche: sichtbare Traufen, Regenrohre und Fenster orientieren sich an der Südaufnahme. Dachkreuzung, Abmessungen von Zierrat und Gehwegkanten sind modellierte Näherungen. Der Putz-Schnipsel am Turm stammt aus derselben Aufnahme.
- Baumstandorte/Höhen für zwei Nahbäume aus nDOM1; Verzweigung und sonstige Vegetation sind keine Bestandsaufnahme.
- Für den nächsten Qualitätssprung: zusammenhängende Fassaden mit mehreren Bildwinkeln decken statt weiterer generischer Fassadenelemente. Separate Aufnahmen für die zum Kirchhof gewandten Nachbarfassaden und die Rückseite. Geometrie, Texturen und Quellen jeweils einzeln zuordnen. In hoher Schrägansicht auf doppelte Luftbilddächer und Übergänge prüfen.

## 0.9: Hauptstraße und Anschluss an die Schulstraße
- KartaView, Hauptstraße, Fahrt 30.06.2019, Sequenz 1571501, [Bild 50](https://kartaview.org/details/1571501/50) und [Bild 51](https://kartaview.org/details/1571501/51). Zusätzlich zur Zuordnung verglichen: Sequenz 1577017, Bild 816 vom 05.07.2019. © Grab and KartaView Contributors, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Die beiden Westfronten wurden mit Blickrichtung, Lage, Giebel und Gebäudekontur den LoD2-Objekten DEBW_001000c21qs (Giebel) und DEBW_001000c21qr (Westwand bis zur Traufe) zugeordnet. Mit Projektivtransformation entzerrt. Nicht sichtbare Unterkanten und Dachbereiche bleiben neutral modelliert. Fahrzeuge, Schilder und Gehweg sind nicht in die Fassade eingebacken. Die beiden abgeleiteten Fotoassets werden unter CC BY-SA 4.0 bereitgestellt, nicht die getrennten Geodaten.
- Straße, Pflasteranschlüsse und Vorplatz folgen einer gemeinsamen DGM-Triangulation anstelle unabhängig schwebender Flächen. Straßenkante und Flächenwechsel aus DOP20 und Kartaview-Referenz, Bordhöhen angenähert. Der Bereich außerhalb dieser Kreuzung bleibt vorläufig.

## 0.11: Kirchhof von der Straße
- Die Gebäude- und Geländeansicht ist von der Straße rechts tatsächlich niedrig. Der neue Kamerapunkt lässt sich am gleichen Ort separat in Google Street View öffnen; dort wurde die Aufnahme von August 2023 verglichen. Fotos von Google sind nicht Teil des Modells.
- Landesamt für Geoinformation und Landentwicklung Baden-Württemberg, DGM1-Originalkacheln 32_563_5333 und 32_563_5334 aus dem [Open GeoData Portal](https://opengeodata.lgl-bw.de/), Jahrgang 2018, DHHN2016. Import über ein örtliches 177×129-Punkte-Gitter mit gut 1 m Abstand. Naht auf das Grobraster verblendet. Die Neigung und Querneigung der Fahrbahn sind visualisiert, nicht vermessen.
- Sichtbare Stützmauer, Metallgeländer, Pflaster, Aufgang und Straßenbegleitgrün anhand KartaView 1571501 (Bilder 49–50) und amtlichem DOP20. Profile und Stufenzahl sind angenähert. Keine Google-Inhalte zur Geometrie extrahiert.

## 0.12: Fassaden aus Geometrie, nordwärts bis Hintere Straße
- Die beiden bisherigen Fotofassaden entfernt. Giebelöffnungen, Fenster, Laibungen, Sohlbänke, Putzbänder, Metallrollladen und Tür sind 3D-Geometrie. Südliche Kirchenfenster sitzen in tatsächlichen Öffnungen im 3D-Mauerwerk. Maße der Einzelformen folgen dem visuellen Abgleich, nicht einer Bauaufnahme.
- Hintere Straße: Gehsteige und Kreuzungsfläche anhand OSM/DOP20. Balkon, Läden, sichtbare Gaube und Holzlattenzaun des gegenüber der Einmündung stehenden Hauses nach KartaView 1577017/819 (05.07.2019). DOP20-Nahkachel [9.85625,48.15529,9.85800,48.15625], 700×560 Pixel. Rückseiten bleiben amtliches LoD2 ohne individuelle Details.

## 0.13: Hauptstraße Süd
- Fortsetzung der Fahrbahn und beider Gehsteige südlich der Schulstraße. Die gebogene Straßenlaterne, Beetkante und Hecke sind räumlich gebaut, nach KartaView 1577017/811 visuell angenähert. Randhöhen und interne Pflanzenabstände sind nicht vermessen.
- Zusätzliche amtliche Nahluftbildkachel [9.8555,48.1539,9.8572,48.15474], 672×496 Pixel. Gebäudefassaden im Südabschnitt verbleiben bis auf Weiteres im amtlichen Grundmodell.

## 0.14: Details im bestehenden Hauptstraßen-Abschnitt
- Haus gegenüber: modellierte Öffnungen, Fensterläden, Sockel und Dachkanten nach KartaView 1571501/53. Weißer Giebel: Regenrinne und Fallrohr, PV-Rahmen und Module auf amtlicher Dachfläche, Beet mit niedrigen Gehölzen und Steinblöcken nach Fotos 50/51 und DOP. Modulzahl, Befestigung und Lage einzelner Kleinteile sind angenähert.
- Fahrbahn: keine gefliesten Rissmuster mehr, separater Asphaltstoß, Einlauf, Kanaldeckel und einzelnes Pflasterband am Übergang. Der Versatz der Straßenobjekte ist visuell abgeschätzt.
- Himmel ist neutrales Umgebungslicht und CC0-Himmel von Poly Haven, keine Ortsaufnahme. Die Bauteile werden weiterhin rein räumlich gezeichnet.

## 0.15: Um die Ecke an der Hauptstraße
- Sichtbarer Südteil des Gebäudes DEBW_001000c21qr: echte Öffnungen, Profile für Rollläden und Fensterbänke, ein Eingang mit Stufen, Glasbrüstung mit Pfosten und Dachentwässerung. Vorbild KartaView 1571501/51. Der auf dem Foto verdeckte östliche Flügel bleibt vereinfacht.
- Gegenüberliegendes Gebäude DEBW_001000c21ql: sichtbare südliche Eckpartie mit eingetieften Fenstern, Fensterläden, durchgehendem Sockel und Dachrinne. Nur zwei in der Straßenansicht erkennbare Achsen wurden ergänzt.
- Vorfahrten, Pflasteranschlüsse und die individuelle Leuchte an der Kreuzung nach KartaView 1571501/51, /53, 1577017/819 und LGL-DOP20. Bauteilmaße und kleine Abstände sind angenähert, keine Fassadenfotos sind im Modell.

## 0.16: Südliche Höfe an der Hauptstraße
- KartaView 1571501/38 und 1577017/804, Juni/Juli 2019: weiße Straßenfront des an die Kurve anschließenden Hauses, geschlossene helle Rollläden, aufgeständertes Blechvordach, Ziegelabdeckung auf einer kleinen Putzmauer, markante Leuchte, Felsblock und versetztes Grün. Die Fotos dienen als Bauvorlage für angenäherte Einzelmaße, nicht als Textur.
- Hausdach und Grundriss amtliches LoD2, Modellierung nur entlang sichtbarer Fassadenteile. Straßenanschluss von der DOP20-Nahkachel weiter entlang OSM-Geometrie, Pflasterhöfe und Bordkanten in der Straßenansicht visuell angenähert. Der Außenbereich verbleibt im Geländegrobraster; Hofhöhen sind nicht vermessen.

## 0.17: Gegenseite der Südhöfe
- KartaView 1577017/804 und 1571501/38: Westgiebel mit Brüstung, dunklen Giebeldetails und abgesetztem Sockel; sichtbare Fensterachsen an der Seitenwand. Gegenüber Fenster mit Rollläden oberhalb des Vorbaus. Gebäudekonturen und Dachflächen aus LoD2, Öffnungen und Balkonabstände visuell angenähert; keine Details auf verdeckten Rückseiten ergänzt.
- Hofzufahrt, Einfassung und Grünstreifen an der Straßenbiegung mit dreidimensionaler Bordkante modelliert. Der DGM1-Nahbereich reicht bis über die Südhöfe (193 × 265 Rasterpunkte, etwa 1 m); entnommen aus denselben LGL-Kacheln wie 0.11. Auf der Fahrbahn werden Einzelspitzen geglättet, Querneigung bleibt angenähert.

## 0.18: Unterstand und Einfahrt an der südlichen Kurve
- [KartaView 1571501/37](https://kartaview.org/details/1571501/37) (30.06.2019) zeigt den offenen Unterstand im Vordergrund, die davorliegende Holzstange sowie eine Bank, die Dachform und ein kleines Schutzgitter gegenüber. Der LoD2-Block DEBW_001000ijNus wurde im Modell innerhalb seines amtlichen Grundrisses durch Pfosten, Streben und ein Walmdach ersetzt. Die Details und die Abstände von Zaun, Kanaldeckel und Asphaltnaht sind aus dem Foto visuell angenähert.
- Die Zufahrt auf der Gegenseite wurde auf den tatsächlich befestigten Ausschnitt begrenzt; das angrenzende höher liegende Gelände ist wieder Grünfläche. Das 1-m-Raster bleibt Grundlage; den visualisierten Fahrbahnrand in der Kurve aus dem gemessenen Längsprofil geglättet, ohne die Böschung außerhalb der Straße abzuflachen. Der Blickpunkt für den Gegengiebel liegt nun jenseits des verdeckenden Schuppens, dessen geschlossene Ansichten noch im amtlichen Grundmodell sind.

## 0.19: Auf dem Weg zum Kirchhof
- KartaView [1571501/46](https://kartaview.org/details/1571501/46), [1571501/48](https://kartaview.org/details/1571501/48) sowie [1577017/811](https://kartaview.org/details/1577017/811) und [1577017/814](https://kartaview.org/details/1577017/814), 2019: Gitterzaun vor Thujahecke, Steinrinne, Schotterauffahrt mit begrüntem Mittelstreifen und graues Scheunentor. Tor, Bretterfugen, Bänder und Rahmen sind 3D-Geometrie. Lage aus LGL-DOP20 und LoD2, Ausschnitt und Kleinmaße aus Straßenansichten angenähert. Der verdeckte Rest der Scheune und die Dachflächen behalten die LoD2-Geometrie; das sichtbare Solarfeld ist aufgesetzt, Modulzahl und Abstände sind angenähert.

## 0.20: Weißer Giebel und Vorgarten
- KartaView [1571501/44](https://kartaview.org/details/1571501/44) und [1571501/45](https://kartaview.org/details/1571501/45) zeigen den weißen Giebel mit heller Balkonbrüstung, Teile der Traufseite und den Einblick zum Backsteinabschnitt. Der weiße Giebel wurde DEBW_001000c21qA über die Lage der Hecke und die LoD2-Kontur zugeordnet; der sichtbare Backsteinabschnitt am Nachbarbau entlang der Straßenseite angenähert. Fenstermaße, Ziegel, Läden und einzelne abgeschattete Details sind keine Vermessung.
- Die neue Thuja-Reihe hat räumlich variierte Kronen und die Sichtschutzwände sind als Lamellen modelliert. Keine Hausfotos sind im Modell.

## 0.21: Einmündung am Kirchhof
- KartaView [1571501/47](https://kartaview.org/details/1571501/47), [1571501/48](https://kartaview.org/details/1571501/48), [1577017/813](https://kartaview.org/details/1577017/813) und [1577017/814](https://kartaview.org/details/1577017/814) (2019): Anschluss des Gehwegs, Steinrinne, auslaufende schmale Kirchhofmauer, Einmündungsmarkierung, Leuchte und Kreuzungswarnschild. Oberflächen folgen dem DGM1-Nahgitter. Positionen von Einlauf und Markierungen sind visuell angenähert; keine Vermessung.
- Die große sichtbare Baumkrone am Straßenrand ist aus eigenen Blattflächen aufgebaut, mit visueller Kronenform nach Foto und bereits verwendeter nDOM-Höhe. Keine flache Bildkulisse.

## 0.22: Lagekorrektur der Scheunenzufahrt
- Die seit Version 0.19 gezeigte Tür saß zu weit südlich am tieferen Anbau. DGM1 zeigt dort eine Senke; die eigentliche helle Zufahrt im LGL-DOP20 steigt rund zwei Meter zum nördlicheren Hofbereich an. Abgleich mit KartaView 1571501/48 und 1577017/814: Giebelvorsatz auf den plausibleren oberen Anschluss gelegt. Die alte niedrige Südseite bleibt wieder als LoD2-Grundmodell sichtbar. Die Lage des Vorsatzes ist eine Rekonstruktion aus Blickrichtung und Gelände, keine Vermessung.
- Die Zufahrt folgt dem vorhandenen Höhenraster, mit getrenntem Grasstreifen, aufgelegten losen Steinen, Schotteranschluss am Tor und durchgehend begrünten Flanken. Das amtliche Höhenraster bleibt unverändert.

## 0.23: Chorabschluss von St. Blasius
- KartaView [1571501/47](https://kartaview.org/details/1571501/47) und [1577017/814](https://kartaview.org/details/1577017/814) zeigen den niedrigen Eingang, das lange Rundbogenfenster und das runde Fenster auf der schrägen Chorfläche. Die Südansicht von Kauk0r (2008) zeigt drei Fenster am Langhaus und eines am Chor; entsprechend wurde die bisherige Viererreihe im Langhaus korrigiert.
- Modelliert sind die vertieften Öffnungen, Rahmen, Bleiruten, Fensterbank, niedrige Holztür und Anschluss von Gesims und Fallrohr. Wandachsen und Dachfläche aus amtlichem LoD2, Größen im Detail aus den Fotos angenähert. Nicht einsehbare Seiten bleiben unverändert.

## 0.24: Kirchhofterrasse und unterer Weg
- KartaView 1571501/47–49 (2019): Begrünte obere Geländefläche, schmaler warmer Belag am Mauerfuß und sichtbarer Treppenanschluss. Übergang zum unteren Weg folgt der Höhe des gemessenen Straßenrands; die dem früheren Luftbild folgenden hellen Flecken innerhalb des Nahbereichs wurden durch getrennte Flächen für Pflaster, Schotter und Rasen ersetzt.
- Das DGM1-Nahgitter bleibt die Basis. Nur der modellierte untere Gehweg und sein schmaler Anschluss (Ausrundung am Mauerfuß) wurden an die Höhenproben des angrenzenden Straßenrands angepasst, um den artifiziellen Knick im Gehweg zu entfernen. Höhenabstand und Steinsetzung sind visuell angenähert, keine Vermessung. Die höher liegende Kirchhofterrasse wurde nicht abgeflacht.

## 0.25: Kirchhofaufgang
- KartaView [1571501/48](https://kartaview.org/details/1571501/48) und [1571501/49](https://kartaview.org/details/1571501/49) zeigen die Unterbrechung der Mauer und Teile der Stufen. Länge und Höhendifferenz des modellierten Laufs sind aus dem DGM1-Nahgitter abgeleitet. Stufenzahl, schmaler Handlauf und Seitenwangen sind visuell angenähert, nicht als exakte Bestandsaufnahme zu lesen.
- Die alte kurze Treppenattrappe wurde durch einen durchgehenden Lauf mit sichtbaren Tritt- und Setzstufen, zwei Podesten und zugehörigem Weg ersetzt. Das Nahgitter wurde nur unmittelbar in der Treppenöffnung geglättet; außerhalb bleiben Böschung und Niveau unverändert.

## 0.26: Hauptstraße, Vorgarten auf der Westseite
- [Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1545375%2C9.8565492&heading=300): die Straßenseite und der seitliche Giebel mit Balkon wurden auf den betreffenden LoD2-Flächen rekonstruiert. Drei unterschiedliche Fensterachsen, geschlossener Rollladen, Fallrohr, Schneefang, Sockel und Garagentür. Fassade, Öffnungen und Balkon sind Geometrie, das Panorama bleibt extern.
- Reale Formen als Vorbild: niedrige Betonwand mit abgesetzter Abdeckung, in Felder unterteilte Gitterelemente, Kiesbeet und einzeln geformte immergrüne Kronen. Detailmaße und Materialtöne sind visuell angenähert; es handelt sich nicht um eine aktuelle Bauaufnahme. Der Sprungpunkt „Hauptstraße · Balkon und Mauer“ zeigt die Szene auf Straßenhöhe.

## 0.27: Weißer Nachbargiebel
- Dieselbe Straßenansicht vom August 2023 zeigt den weißen Giebel links von der Balkonfassade. Die zwei sichtbaren Wandflächen wurden aus der LoD2-Hülle herausgelöst und mit vertieften Öffnungen, Sockel, Giebelblenden, Rinne und Fallrohr modelliert. Dach und Rückseiten bleiben amtliches LoD2. Fenstergrößen, Rollladenstellungen und Maßdetails sind visuell angenähert.

## 0.28: Vorplatz vor dem Kirchhofaufgang
- [Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1552264%2C9.8567877&heading=325): Bogenpflaster, niedrige Betonbegrenzung mit Fugen, Grüninsel und drei deutlich verschiedene Baumformen. Die Bögen bestehen aus einzelnen 3D-Pflastersteinen; das Google-Panorama ist nicht im Modell enthalten.
- Lage am Straßenrand aus DOP20, Grundniveau aus DGM1. Gefälleübergänge, Fugen, Details der Kronen und Einzelsteinmaße sind visuell angenähert. Sprungpunkt „Kirchhof · gepflasterter Vorplatz“.

## 0.29: Scheune nördlich des Balkon-Hauses
- [Street View Südansicht, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1545375%2C9.8565492&heading=320) und [Straßengiebel](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15484%2C9.85665&heading=290). Rote Südwand, breites und kleines Holztor, weißer Straßengiebel, braunes Fallrohr und auf der Südfläche ein PV-Feld. Modelle mit Öffnungen, Planken, Riegeln, Ziegelrelief, Rahmen und Zelllinien; keine Street-View-Bilder im Modell.
- Grundriss, Dachneigungen und First aus LoD2 DEBW_001000c21qC. Die genaue Modulzahl, Fugen, Türgrößen und nicht frontal sichtbare Details wurden angenähert. Die Rückseiten bleiben unverändert.

## 0.30: Hofzufahrt zwischen Scheune und Wohnhaus
- Abgleich LGL-DOP20 und Street View, August 2023: gebogene Grünzunge und Betonfassung, graues Verbundpflaster, Asphaltstück an der Einfahrt, kleiner Einlauf und Gehölze. Höhen aus DGM1; Einlauf, Kleinmaße und Umrisse der laubgedeckten Abschnitte angenähert.
- Das Solarband wurde nach dem amtlichen Luftbild nach Westen verbreitert. Position und belegte Dachfläche stimmen besser überein; Modulzahl bleibt eine modellierte Näherung.

## 0.31: Hofgiebel, Eingang und durchgehende Flächenübergänge
- [Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1547889%2C9.8566269&heading=209): zwei Dachfenster, zwei Fenster in der oberen Etage, ein Fenster unten und eines im Sockel, Vorbau mit Sprossenfenster, Entwässerung und seitlicher Tür mit Stufen. Messbare Hülle aus LoD2, Öffnungen und Kleinmaße aus der Perspektive angenähert. Keine Fassadenfotos eingebettet.
- Die Zufahrt reicht jetzt bis am Vorbau vorbei. Pflaster, asphaltierter Anschluss und Grün sind weiterhin verschiedene Flächen. An der gemeinsamen Grenze teilen sie Koordinaten und DGM-Höhen; Betonfassung und Stufen bleiben räumlich sichtbar. Der Test prüft gemeinsame Kantenpunkte im tatsächlichen Modell.

## 0.32: Boden und Wege um St. Blasius
- DOP20, DGM1 sowie [Street View August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15546%2C9.85687&heading=248) für den nördlichen Anschluss. Separat modellierte, durchgehende Steinrinne und Gehweg; Kirchzugang aus Westen, Weg am Langhaus zum oberen Podest, unterer Treppenanschluss und Zufahrt hinter der Kirche. Gemeinsames Höhenraster, Mantelflächen an aufstehenden Rändern und lokale Übergangsprofile für die Podeste.
- Die Fassung des Bogenpflasters ist bis ins Gelände geschlossen; Straßenseite und Rückseite der Kirchhofmauer sind modelliert. Die Grundstücksgrenzen und Detailhöhen stammen nicht aus einer örtlichen Vermessung. Keine Street-View-Bilder im Modell.

## 0.33: Westplatz an der Schulstraße
- [Street View Mai 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15502%2C9.8561603&heading=8), LGL-DOP20 und DGM1: heller Pflasterbereich links, asphaltierter Kirchzugang rechts, schmale bündige Steinzeile zur Fahrbahn und kleiner Einlauf am Materialwechsel. Der zuvor angenommene durchgehende erhöhte Bord entfällt in der Platzöffnung.
- Pflastersteine sind 3D-Instanzen. Beide Beläge verwenden dieselben Höhen und die gemeinsamen Punkte am Materialwechsel. Die Beete sind eingefasst; Lage und Größe einzelner Pflanzen und Steine sind angenähert.

## 0.34: Treppenaustritt und Baumbeete
- Am oberen Ende ist das Podest aus der Treppenachse konstruiert und geht in einen Weg um den Chor über. Unten verbindet eine durchgehende Platte die ersten Stufen mit dem Gehweg. Ein zu langes Ende der niedrigen Umrandung wurde zurückgenommen.
- Die drei Bäume stehen in zwei Erdbeeten statt an der Einfassung. Die Betonfassung ist nur an der sichtbaren Straßenkante; die anderen Seiten schließen an den Kirchhof an.
- Der Modelltest prüft per senkrechtem Strahl, ob Podeste und Weg an den Kontrollpunkten tatsächlich Geometrie treffen und die Baumstämme auf der Beetoberfläche beginnen.

## 0.35: Chattys Gelände-Patch auf das aktuelle Modell portiert
- Geprüft wurde `Aepfingen-Terrain.patch` gegen die Vorschau 0.34. Kein direktes Anwenden auf die ältere Szene. Die bestehende Detailrekonstruktion sowie die getrennten Brücken, Gewässer, Gleise und das Luftbild bleiben erhalten.
- Grobe Ortshöhen und das DGM1-Nahraster werden als getrennte Kacheln ausgegeben. Positionen, Normalen und Orthofoto-Koordinaten kommen aus einem gemeinsamen Raster; am Wechsel zu DGM1 werden die Randnormalen der gröberen Kacheln interpoliert. Die Geometrie nutzt dieselbe Diagonale wie die Höhenabfrage.
- Standardstraßen und Wege ohne Brückendeck nutzen verbundene Querschnitte mit begrenzten Ecken und liegen 3,5 cm über den tatsächlichen Geländedreiecken. Die individuell modellierten Kirchhofwege und Höfe wurden nicht ersetzt. Für die geometrischen Straßen kann das Luftbild ausgeschaltet werden.
- Die vereinfachten Zusatzgebäude reichen 15 cm tiefer; die Oberkante blieb bei der bisherigen Höhe. Amtliche LoD2-Dächer und modellierte Fassaden bleiben unverändert.

## 0.36: Bachstraße von der Hauptstraße aus
- [Street View August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15433%2C9.8569622&heading=290) zeigt offene Fahrbahn, niedrigen Metallzaun auf der Nordseite und den roten Giebel mit zwei kleinen Segmentbogenfenstern. Die früher dort eingesetzte weiße Balkonfassade und die Lamellen über der Einmündung wurden entfernt. Der neue Zaun steht hinter dem Straßenrand.
- Durchgehendes Asphaltmesh bis zum Rand der Hauptstraße, abgesenkte Gehwegkanten an der Mündung, Grünstreifen und runder Schachtdeckel. Der Backsteinbau hat sichtbar gemauerte Öffnungen, Eckquader, Holzflügel, Lüftungslamellen und Ablaufrohr. Dachhöhe und Hülle nach LoD2; Fugen, Torabstände sowie Kleinmaße nach Luftbild und Straßenansicht angenähert. Keine Fotos auf der Fassade.

### 0.37 · Kirchhof: Laufweg statt nur Kachelgrenzen prüfen

- Der durchgehende Querschnitt fand am oberen Treppenabgang einen Sprung von rund 28 cm sowie einen fehlenden Wegstreifen am Kurvenanschluss. Das Kopfstück verlängert, die oberen Wangen zum Weg hin abgesenkt und den Bogen zum Kirchweg verbreitert. Aufgang, Podest und Weg bleiben einzelne 3D-Flächen; keine Änderungen an den geodätischen Höhen oder der Kirche.
- `node scripts/smoke-scene.mjs`: in etwa 12-cm-Abständen auf Mitte und beiden Seiten. 438 Punkte Kirchhof, 270 Hofzufahrt, 900 Bachstraße, drei Baumbeete. Kontrollfehler (fehlender Anschluss, fehlender Hofasphalt, Zaun auf Fahrbahn, Baum außerhalb des Beets) lösen den Test aus und werden sofort zurückgesetzt. Geometrieprüfung, keine Vermessung oder Barrierefreiheitszusage.
- Der feine Untergrund stammt aus LGL DGM1. DGM025 ist als zusätzlicher Höhenabgleich verfügbar, wurde für 0.37 aber noch nicht angewandt; Trittstufen und Mauer sind weiterhin separat rekonstruiert.

### 0.38 · Kirchhof, Bachstraße und Hauptstraße

- Kirchhof: Geländeflanken folgen der echten Dreieckskante am Podest und Weg; die überflüssige Wand an der gemeinsamen Anschlusskante entfällt. Bestandshöhen beibehalten.
- Drei Nahbäume mit unterschiedlichen Kronen und einzelnen räumlich geknickten Blättern. Baumbeete und Standorte unverändert. Arten und Kronenformen sind Rekonstruktion.
- Gegenüber vom Backsteingiebel: helle Putzflächen, Zinkrinne und gebogenes Fallrohr nach August-2023-Ansicht. Verdeckt liegende Öffnungen nicht ergänzt.
- Bachstraße und Hofzufahrt: schmale modellierte Materialkanten nach Luftbild; Steinabmessungen geschätzt. Die amtlichen Dachkörper und Fahrbahnhöhen bleiben bestehen.
- Hofscheune: offene Dachrinne, Endkappen und einzelne Halter; Profil rekonstruiert, keine Vermessung.
- Touch: laufende Flugsteuerung behält den richtigen Finger, bis dieser loslässt. Synthetischer Mehrfingertest: `node scripts/check-mobile.mjs viewer.js`.
- Veröffentlichung: `node scripts/check-release.mjs .` prüft die statischen Referenzen; mit `--url` auch die ausgelieferten Dateien.

### 0.39 · Einmündung Hintere Straße

- Bordstein und angehobener Gehweg enden jetzt an beiden Ecken, statt quer über die offene Einmündung zu laufen. Beide Fahrbahnen schließen an derselben Höhenkante an. Die DGM-Höhen bleiben unverändert.
- Geländefolgender Holzzaun: 50 einzelne senkrechte Latten und Pfosten, mit dunklem Sockel und geneigten Querstreben. Vorlage: KartaView 1577017/819 vom 05.07.2019. Kein Tor ergänzt, kein Anspruch auf aktuellen Vermessungsstand.
- Das Modell des Balkons hat offene seitliche Geländer und Stützen bis ins Gelände. Lage und Dachkörper bleiben unverändert; die feinen Profile sind Annäherungen.
- Ergänzt: 87 Prüfpunkte in der Einmündung und 50 Lattenanschlüsse.
- Dieselbe Aufnahme zeigt die dreiteilige Gaube. Sie sitzt jetzt über der gemessenen LoD2-Dachfläche statt darin. Die amtliche Dachform bleibt erhalten.

### 0.40 · St. Blasius

- Entfernt die überlappende LoD2-Turmhülle im Bereich mit eigenem Turm. Die sichtbare Form des Stufengiebels bleibt; die Öffnungen/Uhren sitzen an der eigentlichen Turmwand. Der Anschluss des Kirchenschiffs bleibt geschlossen.
- Rekonstruiert den kleinen Eingangs-Vorbau anhand der Südansicht von Kauk0r (2008): abgewalmtes Dach und Rinne, zurückgesetztes Doppeltor mit Oberlicht, beidseitige schmale Fenster mit Laibung. Der fehlende Wandstreifen hinter dem neuen Dach ist geschlossen. Feinmaße sind Annäherungen.
- Neuer Sprungpunkt **Kircheneingang**. Geometrieprüfungen prüfen Turmdoppelung, Öffnungen und den Anschluss des Vorbaus.

### 0.41 · St. Blasius und Kirchhof

- Turmkrone neu nach der Südwestansicht von Kauk0r aus 2008: geneigte Giebel statt grober Stufen, räumliche Steinaufsätze, ein geschlossenes Kreuzdach. Vier Öffnungen für die paarigen Schallfenster, Quadratuhren mit goldenen Marken und südlicher Blendbogenfries. Die sichtbaren Formen sind nach Vorlage modelliert; genaue Abmessungen, verdeckte Seiten und Firsthöhe bleiben Annäherungen.
- Hof: gemeinsame Höhen an Asphalt, Pflaster und Wiesenrand, geschlossene Beeteinfassungen, durchgehender Gehweg bis zur Türschwelle, abgestufter Bord an der Nordzufahrt ohne neue Geländelöcher. Kein Umbau der bestehenden Treppenstufen oder Baumstandorte.
- Prüfungen: 318 Dreierproben an Westplatz/Wiesenrand, 390 Querschnittspunkte an der Nordzufahrt und 171 Proben vor dem Portal zusätzlich zu den bestehenden Streckentests. Die Abweichung ist die Modellnaht und kein Abgleich mit vor Ort gemessenen Zentimeterkoordinaten.

### 0.42 · Durchgehender Kirchhofboden

- Die graue Südfläche war generischer Geländeuntergrund, kein fehlendes Geländedreieck. Laut DOP20 ist dort Wiese. Rasenkante dem Luftbild angeglichen und den untersuchten Hofbereich in fünf separate Modelloberflächen auf denselben Dreiecken aufgeteilt. Die alten vermessungsnahen Stufen, Bordprofile und Wege darüber bleiben erhalten.
- Die blasse Dreiecksfläche am Lampenweg stammte von einer sich kreuzenden Beeteinfassung. Ersetzt durch einen schmalen geschlossenen Modellstreifen.
- 0,5-m-Raster: 8.864 Außenpunkte im abgegrenzten Hof- und Nahbereich, 1.464 Punkte unter amtlichen Dächern ausgenommen; kein fehlender Grund und kein nur generischer Untergrund, auch ohne Luftbild. Das gezielte Ausschalten der Modellflächen lässt den Test fehlschlagen. Grenzen und Materialwechsel aus Luftbild erschlossen, keine Zentimetervermessung.


## 0.43: Anschlüsse über den Saubach

Bachstraße und Hintere Straße: getrennte Brückendecks erhalten die tatsächlichen
Endquerschnitte der angrenzenden Modellstraßen, samt allen Geländekanten. Kurze
Übergänge heben erst abseits der Naht auf das Deckniveau an. Geprüft sind 76
Querproben an vier Anschlüssen und die Decklage über modelliertem Wasser.
Die zwei LoD2-Brückenkörper werden nicht doppelt dargestellt; am Saubach
teilen benachbarte Wassersegmente ihre Kanten.
Das LGL-Luftbild (August 2025) belegt Lage und sichtbare Randstrukturen, ist
aber keine Vermessung von Deckhöhe oder Geländer. Die zwei neuen Sprungpunkte
zeigen die Anschlüsse aus Straßenhöhe.


## 0.44: Ganze Zufahrten und sichtbare Brückendetails

Die beiden Brücken behalten die Zufahrten als dreidimensionale, dem Straßenverlauf
folgende Fahrbahn in beiden Ansichtsmodi. Am Westende der Bachstraße endet der
alte Detailasphalt in einem gemeinsamen Querschnitt. Ein durchgehender Streifen
mit gleichem Material verbindet ihn höhenstetig mit dem Deck.

Straßenreferenzen August 2023: [Bachstraße](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15430,9.85710&heading=118&pitch=-6),
[Hintere Straße](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15560,9.85770&heading=92&pitch=-6).
Rekonstruiert sind runde Rohre und Geranienkästen an der Bachstraße sowie
senkrechte Metallstäbe, Sockel und südseitige Striche an der Hinteren Straße.
Die Abmessungen sind aus Bild und Geodaten angenähert, nicht vor Ort vermessen.
Keine Street-View-Bilder werden als Texturen oder Assets verwendet.


## 0.45: Straßenzüge am Saubach

Bachstraße: An der nordwestlichen Zufahrt sind weißer Putz, mauvegrauer Sockel,
graue Rollläden mit einzelnen Lamellen, Fensterbänke und der hölzerne Sichtschutz
dreidimensional nachgebildet. Gegenüber bekommt das Giebelhaus einzelne
Fensterrahmen und Sohlbänke, die warme Seitenwand und die Holzloggia.
Hintere Straße: westliche Kieszufahrt, einzelne Bordsteine, grasiger Randstreifen,
Holzlattenzaun und schlanke Leuchte. Ausgewählte Uferstreifen des Saubachs
sind den Geodaten angepasst und bepflanzt. Material und einzelne Abmessungen
sind visuell angenähert, unbekannte Rückseiten bleiben unverändert.

Der Fahrbahn-Korridortest deckt jetzt beide Brücken in beiden Luftbildmodi ab.
Neue Modelle werden auf sichtbare Geometrie und passende Lage geprüft.


## 0.46: Acht Gebäude an der Hinteren Straße

Acht verschiedene Gebäude wurden einzeln auf ihrer amtlichen Grundform weitergebaut.
Die Adresse wurde für diese Liste nicht aus dem Kamerastandort abgeleitet.
Straßenreferenzen: [östlich der Brücke, Blick nach Osten](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15559,9.85827&heading=76&pitch=6),
[östlich der Brücke, Blick nach Westen](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15559,9.85847&heading=248&pitch=6), August 2023.
Grundkörper und belegte Dachflächen aus LGL LoD2, zusätzliche Dachmerkmale aus
LGL DOP20 und nDOM. Größen von Rinnen, Fassadendetails und Ziegeln sind Annäherungen.

1. `c21oF`: langes Westuferhaus mit Ziegeldeckung, First, Ortgang und Entwässerung.
2. `c21qv`: asymmetrisches Dach am westlichen Südufer, Straßenputz, Sockel und Rinnen.
3. `c21p9`: Ziegeldach an der Ostzufahrt, First, Ortgänge und Fallrohre.
4. `c21pg`: Satteldach statt flachem Ersatzkörper, graue Verkleidung über rosigem Erdgeschoss, Fenster und Rollläden an der sichtbaren Ecke.
5. `c21pf`: Nebengebäude am Nordufer mit Sockel, Rinnen, Fallrohren und PV-Feld nach Luftbild.
6. `c21pp`: Giebelbau südlich der Straße mit separaten Ziegel-/Putzflächen, First und Geländeanschluss.
7. `c21sp`: östlicher Anbau mit zwei originalen Dachflächen und angepasstem Sockel; die Verbindung zum Nachbarn bleibt unverändert.
8. `c21sz`: kleines Gebäude mit Ziegeldeckung, Dachkanten, Rinnen und Fallrohren.

Nicht eindeutig einem Gebäude zuzuordnende Fenster und Türen wurden nicht
eingefügt. Kein Street-View-Bild ist als Textur im Modell enthalten.


## 0.47: Straßenbild an der Hinteren Straße

Neu sind der weiß-rote Fachwerkgiebel mit plastischen Holzstreben und Balkon,
das weiße Haus am Saubach mit Fensterlaibungen und ziegelgedecktem Vordach
sowie Kalkputz und Sockel am langen Westuferhaus. Der Fachwerkgiebel und
die zugehörigen Fenster sind nach Straßenansichten rekonstruiert, nicht
vermessen. Die unbestätigten Rückseiten bleiben unverändert.

Östlich der Brücke verbinden schmale Asphaltbankette die rekonstruierte
Straße mit Pflasterrinne und Graskeil. Die kurze Stützmauer, Vorgarten mit
Säulenkonifere und blühende Sträucher stammen aus der visuellen Rekonstruktion;
Einzelpositionen und Mauerhöhen sind angenähert. Das Asphaltmaterial setzt
mit durchgehenden UVs über beide Zufahrten und das Deck fort.
Das Programm verwendet gleiche diffuse und Normaltexturen gemeinsam statt
sie pro Material neu anzulegen. UVs, Farbwerte und Reliefstärken bleiben
pro Material beziehungsweise Fläche unabhängig. Keine Handymessung.

## 0.48: Ostzufahrt der Hinteren Straße

Drei straßenseitige Fassaden auf amtlichen Baukörpern neu aufgebaut: zwei
Holzbalkone mit Blumenkästen und Garage (c21sy), weißer Putz mit fünf
vertieften Obergeschossfenstern und kleinem Walmdachvordach (c21st) sowie
verwitterte senkrechte Bretter über hellem Putz (c21sr). Zwei gepflasterte
Vorplätze, durchgehende Bordkanten an den bearbeiteten Stellen und eine
bodenfolgende Hecke mit freier Zufahrt ergänzen den Straßenraum.

Bildbezug: [Straßenblick auf die beiden weißen Häuser](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15559,9.85887&heading=76&pitch=7),
[Hecke und Holzfassade](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15565,9.85932&heading=75&pitch=7),
August 2023. Abmessungen von Fenstern, Balkonen und Pflaster sind geschätzt.
Fotos wurden nicht als Fassadentexturen übernommen.

## 0.49: 60 einzelne Häuser

Das Menü „60 Häuser“ springt zu jedem der 60 bearbeiteten Gebäude.
Die IDs und Baukörper stammen aus dem amtlichen LGL-LoD2-Modell. Für 41
Gebäude wurden die vorhandenen, individuell erstellten 3D-Entwürfe
eingebaut, überwiegend Dachflächen, Firste, Überstände und Dachabschlüsse
nach Luftbild. Bei Nummer 33 bleibt der unbelegte Vorplatz weg. Für die
übrigen 19 stammen die Dachflächen aus den amtlichen Polygonen; Farben
sind aus innen liegenden Luftbildpixeln geschätzt, Kanten und Material
sind modellierte Annäherungen. Bei Nummer 13 wurde nur die nördliche
Dachfläche überarbeitet, da sich die südliche im Grundmodell mit dem
kartierten Straßenrand überschneidet.

60 eindeutige Gebäude im 3D-Modell erkannt; je 60 Kamerasprünge für
Hochformat und Desktop geprüft. Gegen den kartierten Fahrbahnkern
geprüft, keine zusätzlichen Durchfahrtshindernisse durch die neuen
Details erkannt. Dieser Test prüft das Modell, nicht den Feldzustand.
Nicht alle 60 Fassaden sind historisch oder fotografisch belegt; keine
Fenster oder Haustüren für die unbekannten Straßenseiten erfunden.

## 0.50: Ostzufahrt aus Fußgängerperspektive

Zwei Ansichten der Hinteren Straße (August 2023) dienten als Vorlage
für zwei gestreifte Markisen, einen geschlossenen Rollladen, ein
zweiflügeliges Garagentor, einen durchgehenden gepflasterten Garagenvorplatz
mit abgeflachter Einfahrt, einen runden Schachtdeckel und eine flache
Straßenleuchte. Niedrige Mauer und Stahlholme grenzen den gegenüberliegenden
Vorplatz ab. Unter dem Walmdach des Vorbaus sind Rinnen und Fallrohr
modelliert; Maße und Ausführung der kleinen Bauteile sind angenähert.
Die oberen Bretter am Holzgiebel folgen der Dachneigung einzeln, mit
unterschiedlichen grauen Holzfarben und schmalen Kantleisten.

Der neue Sprungpunkt „Hintere Straße · Holzgiebel“ ist zusätzlich zur
Häuseransicht verfügbar. Alle 60 Einträge aus 0.49 bleiben auswählbar.
Die Häuser entlang der Straße sind weiterhin unterschiedlich weit
ausgearbeitet; insbesondere die Rückseiten sind nicht aus diesen
Straßenbildern belegt.

## 0.51: Westdach und Westfassade des weißen Hauses

LGL-LoD2-Fläche 13 mit dem Luftbild überlagert und mit der
[Straßenaufnahme vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15561,9.85895&heading=122&pitch=13)
abgeglichen. Die große und die kleineren Modulgruppen, der Kamin am First
und die verglaste Giebelgaube liegen auf der westlichen Dachhälfte. Die
Module sitzen auf der geneigten Dachfläche, mit eigenen Rahmen und
Geometrie für die sichtbaren Zellfelder. Anzahl und Maße sind eine
Rekonstruktion, keine Bestandsaufnahme.

Eingang und die Fensterzone sitzen auf der Westfassade unterhalb der
Gaube statt auf dem nördlichen Giebel. Der Zugang bindet ans Pflaster
des Vorplatzes an. Der Menüpunkt „Hintere Straße · Dach und Gaube“ zeigt
das Haus aus der Nähe. Die östliche Dachseite bleibt im amtlichen
Grundmodell; nicht sichtbare Details wurden dort nicht ergänzt.

## 0.52: Freistehende Doppelgarage und durchgehende Einfahrt

Die flache Garage südwestlich des weißen Hauses wurde mit dem
amtlichen LoD2-Grundriss rZDcX, dem DOP20 und der
[Straßenaufnahme vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15561,9.85895&heading=122&pitch=13)
abgeglichen. Zwei zurückgesetzte dunkle Tore mit eigenen Zargen und
Schwellen, das seitliche Fenster, Dachblende und Fallrohr sind als
Geometrie ausgeführt. Die beiden Drainpflasterstreifen liegen in einer
zusammenhängenden Pflasterfläche. Die Hecke steht neben, nicht in der
Zufahrt. Maße der Tore und Ausführung der kleinen Details sind geschätzt.

Der Vorplatz nutzt vier lokal unterteilte Geländezellen. Deren Rand
schließt an das unmodifizierte Modell an; die Steigung unmittelbar an der
Garage wurde für die rekonstruierten Schwellen angepasst. Der Test
misst die Modellhöhe, keine Vermessung vor Ort: 28 Proben an der
Fahrbahnkante und 14 Torschwellenproben.

## 0.53: Garten am Westportal

Die Pflasterfläche der Doppelgarage führt jetzt als zusammenhängendes
Mesh bis unter die Stufenkante des Westportals. Der zuvor separat
überlagerte Zugang ist entfernt. Eine niedrige Zwischenstufe teilt
den Höhenversatz zum Eingang. Der Hang zwischen den Gebäuden
hat eine zusammenhängende Grasdecke statt der sichtbaren unscharfen
Luftbildstreifen, dazu ein Mulchbeet, einzelne Sträucher und einen
modellierten, verzweigten Gartenbaum. Die niedrige Wand mit
Abdeckungen und Metallholmen sowie der weiter hinten stehende helle
Sichtschutz greifen die [Straßenaufnahme vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15561,9.85895&heading=122&pitch=13)
auf; Pflanzenarten, Abstände und kleine Höhen sind Annäherungen.
Direktansicht „Hintere Straße · Westgarten“.

## 0.54: Häuserzeile oberhalb des Holzgiebelhauses

Zwei Häuser (LGL LoD2 c21si und c21su) und die niedrigen Verbindungsbauten
c21sh und c21sv anhand der Straßenaufnahmen vom August 2023
([links der Häuserzeile](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15568,9.85947&heading=93&pitch=3),
[näher an den Toren](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15577,9.85971&heading=102&pitch=2))
mit den amtlichen Baukörpern abgeglichen. Der graue Sockel, vertiefte
Fenster, teilweise geschlossene Rollläden, vier einzelne Torgruppen,
zwei unterschiedliche Seitenbalkone und die Dachabschlüsse sind
dreidimensional modelliert. Die Fotoangaben sind ein sichtbarer Abgleich,
keine Vermessung der Fenster oder der Tore; verdeckte Rückseiten bleiben
unverändert.

Kies- und Pflastervorplätze folgen dem Gelände und treffen an der
bestehenden Straße auf dieselbe Höhe. Hinzu kamen der sichtbare
Pflanzsteinrand, Sträucher und ein kurzer Grasstreifen. Die Straßennaht
wurde an 47 Querpunkten geprüft, in der Szene beträgt die maximale
Höhendifferenz an diesen Stellen 1,5 cm. Kamerasprung im Menü:
„Hintere Straße · östliche Häuserzeile“.

## 0.55: Steinmauer und nördlicher Straßenrand

Gegenüber den östlichen Häusern wurden zwei Mauerabschnitte mit
einzelnen Natursteinen und versetzten Fugen, eine durchgehende
Pflasterrinne, ein modellierter Straßeneinlauf und die schmale
Straßenleuchte ergänzt. Die Einfahrt zwischen den Abschnitten bleibt
frei. Die Hecke steht hinter statt vor der Mauer. Eine geschichtete
Konifere ersetzt einen generischen Baum am vorhandenen nDOM-Punkt;
unterschiedliche Strauchkissen ergänzen den begrünten Hang. Form und
Lage der Details wurden mit [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15568,9.85947&heading=93&pitch=3)
und Luftbild verglichen. Maße und Materialdetails sind angenähert.

Modellprüfung: 68 Punkte am Straßenübergang und 48 in der offenen
Einfahrt. Direktansicht „Hintere Straße · Steinmauer“.

## 0.56: Gartentreppe und geschlossener Vorplatz

Kiesvorplatz und Pflaster entlang der Garagen teilen sich jetzt eine
gemeinsame Kante. Die helle, unbedeckte Fuge zum Straßenrand wurde
geschlossen, ohne eine zweite Fläche darüberzulegen. Das Gefälle
direkt an der Garagenschwelle bleibt unverändert.

Der Gartenaufgang zwischen Holzgiebel und heller Häuserzeile ist nach
der [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15568,9.85947&heading=93&pitch=3)
und dem örtlichen Gelände rekonstruiert: sechs Betonstufen mit beidseitigen
Stahlgeländern, Steinwangen, zwei Podesten und einem oberhalb
weiterlaufenden Gartenweg. Das obere Podest steht auf Mauerwerk.
Bepflanzte Ränder schließen die Grasflächen an. Stufenanzahl und Maße
sind Modellschätzungen. Geprüft: 54 Punkte auf den Stufen, 10 auf den
Podesten, 16 an der gemeinsamen Kies-Pflaster-Kante. Aufnahme über
„Hintere Straße · Gartentreppe“.

## 0.57 · Häuser hinter der Gartentreppe

- [Street View, August 2023, Blick zur Gartentreppe](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15568,9.85947&heading=157&pitch=3), visuell nach rechts gedreht; außerdem LGL LoD2 und Orthofoto. Es wurden keine Street-View-Bilder in die Anwendung eingebaut.
- c21so: Die fotografierte Fassade ersetzt nur die beiden äußeren LoD2-Flächen 10/11. Das hohe Sprossenfenster, vier kleinere Fenster und der dunkle Bogen sind echte Öffnungen mit zurückgesetzten Innenflächen. Dachvolumen aus LoD2, farbige Dachziegel und rekonstruierter Ortgang. Fensterbreiten und Laibungstiefen sind aus Straßenansicht geschätzt, nicht vermessen.
- i6yzN: heller mineralischer Putz, Brettschalung, zweiflügeliges Bretttor mit Bändern und Schwelle, Rinne und Fallrohr. Der Kiesvorplatz folgt dem Gelände; Hofdeckel und Nadelbaum sind sichtbare, angenäherte Einzelobjekte.

## 0.58 · Dachüberstand, Hofanschlüsse, Oberflächen

- Hofgiebel c21so: Die relativ tiefen Dachkanten aus der Street-View-Ansicht (August 2023) folgen jetzt an beiden Seiten den Ebenen 17/18 des LoD2-Modells (Index ab null). Die angenäherten Ausladungen von 43/46 cm sind nicht vermessen. Ziegel, Untersicht und gefaste Kanten sind separate Geometrie, auch beim Blick von unten.
- Der untere Treppenanschluss bekommt eine geschlossene Seitenflanke bis ins Gelände. Der Grund bis zur Schuppenwand schließt an den Garten an, ohne einen neuen Streifen Luftbild durchscheinen zu lassen. Ein überzähliger generischer Hofdeckel entfällt; der nachgebildete Gussdeckel bleibt.
- Eigene nahtlose Farb- und Normaltexturen für gekörnten Kies und gealtertes Holz (synthetische Materialstudien, keine Straßenfotos). Beim Kirchhof wird der bestehende Nordzufahrts-Kies von der steinwandartigen Textur auf passenden Schotter umgestellt. Die neue Menüansicht zeigt die Zufahrt direkt.

## 0.59 · Sakristei und Gegenüber am Nordzugang

- [Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15554,9.85659&heading=195&pitch=6), von der Hauptstraße nach rechts zur Kirche und Kieszufahrt gedreht. Die kleine Sakristei ist an den LoD2-Flächen 15/16 neu aufgebaut: hochformatiges Ovalfenster und rechteckiges Sprossenfenster mit ausgeschnittenen Laibungen, Fenstertiefen und Breiten visuell geschätzt, keine Fassadenfotos eingebaut.
- Am gegenüberliegenden Wirtschaftsgebäude, Ostwand LoD2 c21nZ, liegen drei schmale Fenster, eine Tür und kleine Lüftungsschlitze in der neu modellierten Putzfläche. Die sichtbaren Formen und ungefähre Lage stammen aus dem Straßenpanorama; Maße, Materialdetails und die teilweise verdeckten Abschnitte sind keine Vermessung. Der nördliche Flügel bekommt nur den bodengeführten Sockel.
- Die von den bisherigen Quellen nicht belegten Fenster der Hauptwand bleiben offen: Die [Fotodokumentation von Pietschmann, Seite 06 (PDF-Blatt 7)](https://upload.wikimedia.org/wikipedia/commons/c/c7/Kirchenburgen_und_Kirchen_in_Baden-W%C3%BCrttemberg-Kreis_Biberach-2014.pdf#page=7) zeigt trotz der Beschriftung „Nordwesten“ den Westturm mit dem südlichen Vorbau. Diese Ansicht wurde nicht auf das nördliche Langhaus gespiegelt.
- Der Turmkörper und die Giebel erhalten ein zurückhaltendes Putzrelief statt einfarbiger Flächen. An der Geometrie und den belegten Öffnungen des Turms ändert sich nichts.

## 0.60 · Nördliche Einfahrt von der Hauptstraße

- [Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15554,9.85659&heading=195&pitch=6), von der Hauptstraße zur Einfahrt gedreht, und amtliches DOP20. Der Fahrbelag und der abgesenkte Gehweg verwenden dieselbe Kante. Die bisherige überlappende Fugenfläche ist entfernt; Pflastersteine der Entwässerungsrinne sind als flache, in fünf Reihen gesetzte Körper modelliert.
- Die bisher schmale Grünfläche ist entsprechend dem Luftbild nach Norden erweitert. Die niedrige Betonmauer ohne Geländer ist aus der Straßenansicht rekonstruiert; Verlauf und Höhe sind angenähert. Der vorhandene große Laubbaum an der Straße steht nun auf der Grünfläche statt im Pflaster; dabei wurde kein Baum dupliziert. Die Stammposition ist im Rahmen der Vorlagen angenähert.

## 0.61 · Separater gepflasterter Vorplatz an der Hauptstraße

- [Street View, August 2023, Blick auf den Vorplatz rechts vom Kirchhof](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15554,9.85659&heading=267&pitch=-4) und amtliches DOP20. Der Vorplatz liegt an der Hauptstraße. Die Breite Straße ist weiter nördlich. Das Pflaster rechts der Grüninsel und der Kies beim Wirtschaftsgebäude sind getrennte Flächen; zwischen ihnen bleibt der Garten. Belagsgrenzen auf DOP eingepasst, keine vor Ort vermessenen Abmessungen.
- Ergänzt: abgesenkter Pflasteranschluss an die Fahrbahn, Pflanzbeet mit einzelner Steinreihe, niedrige Formschnitt-Sträucher mit unterschiedlichen Höhen, helle Blüten und der runde Deckel im Pflaster. Geometrie und Oberflächen sind nachgebaut; keine Street-View-Bilder im Viewer. Bestehende Zufahrt und große Bäume unverändert.
- Rechteckiges Pflaster mit Fugen und variierenden Steintönen als eigens erzeugte, kachelbare Farb- und Normaltextur. Der durchlaufende Gehweg senkt sich an der Vorplatzzufahrt ab; die abgesenkte Fuge und der ordentliche Anschluss bleiben getrennt von der Kirchhofzufahrt aus 0.60.

## 0.62 · Gaubenhaus am Vorplatz

- [Street View, Hauptstraße, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15554,9.85659&heading=304&pitch=3), für die ganze Fassade nach rechts bis zum sichtbaren Ostgiebel gedreht. Fünf untere und drei versetzte obere Schleppgauben auf der südlichen Dachfläche c21ql (LoD2 Fläche 6). Holzseiten, weiß eingefasste Vertiefungen mit Glas und separate Ziegeldächer sind Geometrie, keine Fototexturen. Lage und Größen sind visuelle Annäherungen zur amtlichen Dachform.
- Die frühere Ausarbeitung der östlichen Giebelseite bleibt. Die lange Hoffassade erhält zusätzliche Fenster mit grünen Läden und eine zusammenhängende Eingangspartie. Der angrenzende Gebäudeteil c21qo hat die zwei deutlich größeren Verglasungen und weitere Öffnungen. Keine Details der nicht sichtbaren Rückseiten ergänzt.
- Vor der Hoffassade: offenes Vordach mit Glasfeldern, Terrasse aus höhenfolgendem Pflaster, vier Gabionenfelder mit räumlichem Drahtgitter, hellen Pfeilern und unterschiedlich hohen Sträuchern im niedrigen Beet. Die genaue Trasse der kleinen Terrassenmauer und Maße der pflanzlichen Details sind angenähert.

## 0.63 · Hofweg westlich des Vorplatzes

- DOP20-Ausschnitt westlich des kleineren Flügels c21qo; [Straßenblick auf den Hofzugang (August 2023)](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15554,9.85659&heading=304&pitch=3). Das schmale, nicht als öffentliche Straße kartierte Wegstück ist nur bis zur im Luftbild erkennbaren Biegung ausmodelliert. Die Fahrfläche folgt dem DGM und schließt mit gemeinsamer Kante bündig am vorhandenen Kieshof an. Keine Fortsetzung in nicht einsehbare Höfe hinein.
- Am Hausflügel gibt es ein separates Pflasterband, dazu zwei Grünflanken, eine niedrige Steinreihe und eine geschnittene Hecke mit gerundetem Gehölz. Pflanzpositionen und Bordabmessungen sind angenähert. Der alte Vorplatz bleibt eigenständig; verwendete Vorlagen wurden nicht als neue Bilder in die Szene übernommen.

## 0.64 · Breite Straße × Hauptstraße

- [Street View an der tatsächlichen Einmündung, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15647,9.85734&heading=277&pitch=-5), auch nach rechts zur Hauptstraße gedreht. DOP20 und gemeinsamer OSM-Knoten stützen den Verlauf. Die Einfahrt trifft mit leicht aufgeweiteter Mündung direkt auf die Fläche der Hauptstraße; keine überlappende dritte Fahrbahnplatte. Die betroffenen Abschnitte verwenden eine Asphaltoberfläche, die auch bei eingeblendetem Luftbild sichtbar bleibt.
- Die niedrige gerundete Gartenmauer, das weiße Geländer mit zwei Rohren, die Wiese sowie die gepflasterte Rinne mit Einlauf und der runde Straßendeckel sind einzeln modelliert. Schmaler heller Gehweg an der südlichen Straßenseite. Höhen folgen dem Geländedatensatz; Mauerhöhe sowie Lage der kleinen Details aus der Straßenansicht angenähert. Gebäude und nicht sichtbare Hofseiten bleiben unverändert.

## 0.65 · Doppelgarage an der Breiten Straße

- [Street View, August 2023, Garagenfront](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.156495,9.85720&heading=321&pitch=0); die östliche Seite mit den Glasbausteinen ist im [Panorama nahe der Einmündung](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15647,9.85734&heading=277&pitch=-5) sichtbar. LoD2 c21pj: Giebelflächen 1 und 4, östliche Traufwand 0. Beide Tore und die zwei Glasbausteinfelder sind tatsächliche Öffnungen mit nach innen versetzten Flächen. Größen und Rasterteilung sind nicht vermessen.
- Holzbretter, Beschläge, rote Sockelziegel, Glasbausteine, Zinkrinne und Fallrohr sind einzeln geometrisch ausgeführt. Die Dachform bleibt, die Oberfläche hat modellbezogene Ziegeltextur. Die vom Luftbild abgeleitete Pflasterfläche schließt an beide Torschwellen und bündig an den vorhandenen Straßenrand an. Temporär abgestellte Gegenstände aus dem Panorama wurden nicht übernommen.

### 0.66 · Weißes Eckhaus an der Breiten Straße
- LoD2 `DEBW_001000c21pO`, Straßenwand #1 und Ostgiebel #2/#3. Die Form des sichtbaren Norddachs ist amtlich; es erhält eine Tonziegeloberfläche und einen First. Die übrigen Außenwände bleiben erhalten.
- [Street View an der Einmündung, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15647,9.85734&heading=250&pitch=-4), dazu amtliches DGM und Orthofoto. Die Aufnahme ist Referenz, kein Fassadenbelag.
- Sechzehn modellierte Öffnungen; Glas, Laibungen, Sohlbänke, Lamellen und französischer Balkon als getrennte Geometrie, Ostgiebel weiß und Straßenseite wärmer. Zwei Sichtfenster im Flügeltor, Ziegelsockel nur in beobachteten Bereichen, Regenrinne und zum Straßenniveau modellierter Pflastervorplatz.
- Fenster- und Detailmaße sind aus der Ansicht geschätzt und nicht vor Ort vermessen; nicht sichtbare Hausseiten wurden nicht rekonstruiert.

### 0.67 · Breite Straße, durchgehender Asphalt
- Rund 255 m Fahrbahn von der Hauptstraße bis zur Ulmer Straße bleiben auch beim Umschalten des Orthofotos als Geländemesh sichtbar. Die beiden OSM-Teilstücke teilen einen einzigen Querschnitt am Knick; die anschließenden Straßenzüge werden vor dem Drapieren an der Hauptfläche abgeschnitten.
- Pflasteranschluss am weißen Eckhaus, schmale Rinnen und Grasstreifen; keine durchgehenden hochgesetzten Gehwege ergänzt. Einzelner Mast und Gusseisendeckel nach [Straßenreferenz August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15639,9.85646&heading=248&pitch=-6), Positionen der Ausstattung und Bordbreiten sind geschätzt.
- Das Modell prüft 960 Punkte auf der Fahrbahn, 224 am früheren Texturende und am westlichen Knick sowie 18 an den Anschlüssen von Schulstraße und Ulmer Straße. Straße und Einmündung wurden nicht vor Ort vermessen.

### 0.68 · Höfe, Grünflächen und Gartenmauer bergauf
- Drei unterschiedlich geformte Pflasterflächen liegen direkt an den modellierten Straßenrinnen. Zwei nördliche Zufahrten bleiben durch einen Rasenbereich voneinander getrennt. Es wurden weder Gebäude versetzt noch flächendeckend Gehwege ergänzt.
- Südlich der Straße: niedrige, mit Pflanzgruppen modellierte Schnitthecke samt Steineinfassung; eine separat geschlossene Betonstützmauer hält den angehobenen Garten. In diesem Garten ist der Übergang hinter der Mauer modelliert. Nördlich sind eine lockere Konifere, ein niedriger Nadelstrauch und eine schmale Thuja mit separaten Stamm- und Kronenteilen ergänzt.
- Belege: Amtliches DOP20, gemappte Straßenränder und [Straßenblick bergauf](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15639,9.85646&heading=248&pitch=-6) plus [Blick auf die Gartenmauer](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15634,9.85630&heading=140&pitch=-4) vom August 2023. Pflanzenpositionen, Höhen und Mauerprofil sind Näherungen, keine Vermessung. Hinterhöfe und noch nicht rekonstruierte Fassaden bleiben offen.
- 70 Stichproben an gemeinsamer Modellkante; größte Höhendifferenz über die jeweils beidseitigen Stichproben etwa 3,9 mm. Die 3,9 mm beschreiben das Modell und nicht die absolute Genauigkeit in der Realität.

### 0.69 · Haus mit Glasvordach und kleinem Garagenflügel
- Modelliert sind fünf vertiefte braune Hausfenster, die helle Tür mit rundem Glasfeld, ein dreiteiliges Glasvordach mit sichtbaren Metallprofilen, Eingangsstufen, Sockel und Regenwasserabläufe. Die Nordwand (#0) und Norddachform (#8) des Haupthauses liegen auf dem amtlichen LoD2-Objekt `DEBW_001000c21pZ`. Die Norddachoberfläche verwendet dunkle, geneigt projizierte Ziegel.
- Der kleine Garagenflügel nach [Straßenblick August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15634,9.85630&heading=140&pitch=-4) ist in LoD2 nicht einzeln abgegrenzt; Tiefe, Position und Neigung sind angenähert. Sektionaltor, Nebenfenster und bündiges Dachfenster sind separate Geometrie, keine Fototexturen. Rückseite schlicht geschlossen; keine unbestätigten Wandöffnungen ergänzt.
- Vor der Garage ersetzt durchgehendes Pflaster die vorherige Überschneidung mit Garten und Mauer. Die Mauer endet nach dem Abgleich neben der Einfahrt. Näherungsmodell, keine Vermessung.

### 0.70 · Weißer Giebel und langes Solarstallgebäude
- Der weiße Wohnhausgiebel `DEBW_001000c21ox` (Flächen #0/#10) behält die gemessene asymmetrische Kontur. Ergänzt wurden die roten Blenden, das kleine Giebelfenster, vertiefte Glasflächen, Laibungen und die Zinkentwässerung. Ein benachbarter bzw. angeschlossener Holzgaragenteil wurde noch nicht verändert.
- Die große Solaranlage gehört nicht zu diesem Wohnhaus, sondern zur separaten Scheune `DEBW_001000c21oq` + `c21op`. Die belegten beiden Solarfelder liegen auf den amtlichen Dachflächen oq #18 und oq #16 / op #17. Das östliche Feld folgt dabei beiden fast fluchtenden Dachflächen. Modelliert sind 118 Module mit plausibel geschätzter Rasterung, Fassungen und Zellen. Die Zahl ist kein Zählergebnis am Original.
- Hofseite der Scheune: echtes großes zweiflügeliges Scheunentor, Holzbrettfelder und Beschläge, lange Stallfensterreihen, Ziegelpfeiler und flache Fugen, Eingang am Wohnteil und Rollläden. Einzelheiten und Maße nach [Straßenblick auf beide Gebäude](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15642,9.85658&heading=321&pitch=2) und [Frontalblick der Scheune](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15645,9.85674&heading=348&pitch=6) (August 2023) sowie amtlichem DOP20/LoD2; nicht vermessen.
- Prüfung: 23 echte Öffnungen, alle Modulmittelpunkte über einer der drei korrekten Dachflächen. Keine Straßenfotos als Textur verwendet. Die graue Hoffläche am Tor, der abgesetzte Pflasterweg, der Gully und die erhöhte Rasenkante aus einzeln modellierten Palisaden ergänzen das Ensemble.

### 0.71 · Orangebraunes Holztor an der Breiten Straße
- Der Garagenbau neben dem weißen Giebel ist `DEBW_001000c21ow`. Der Grundriss bleibt am amtlichen Gebäude, doch die bisherige Pultdach-Geometrie zeigte eine deutlich zu hohe, geschlossene Schulter neben dem Wohnhaus. Das in der Nahaufnahme sichtbare niedrigere Satteldach ersetzt diese Flächen, ohne das Wohnhaus `c21ox` zu verschieben. Nicht sichtbare Seiten bleiben schlicht; Höhe, Überstand und Dachform sind rekonstruiert, nicht vermessen.
- Sichtbar ist ein breites orangebraunes Tor, kein Quellennachweis für zwei getrennte Tore. Im Modell: echte Tor- und Lukenöffnungen, 31 einzelne Torbretter, acht Lukenbretter, Griff, Holzsoffiten und acht Sparrenköpfe, Ziegel, First, Rinnen und Fallrohr.
- Die Zufahrt verbindet die Toröffnung mit dem bestehenden Granitstreifen und dem Nachbarpflaster. Zwei Koniferen sitzen am Grünrand statt auf der neuen Einfahrt. Grundlage: [Nahaufnahme August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15637,9.85638&heading=307&pitch=2), [zweiter Straßenwinkel](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15642,9.85658&heading=298&pitch=0) sowie DOP20/LoD2.
- Kontrolle: beide Ausschnitte frei, Pflaster bis zur Schwelle, 54 Stichproben an den Modellkanten (maximal etwa 2,5 mm Höhe über jeweils beidseitige Stichproben), angrenzende Höfe und Solarscheune beibehalten.

### 0.72 · Gartengiebel und französischer Balkon
- Der vorspringende Gartengiebel gehört zum weißen Haus `DEBW_001000c21ox`. Sie nutzt die bestätigte LoD2-Südwand #3 mit den Rücksprüngen #2 und #4; die bisherige Pultkante wurde durch den beobachteten Quergiebel mit zwei Ziegelflächen, Holzuntersicht und Sparrenköpfen ersetzt. Zwei rechnerisch an den vorhandenen Dachhang gesetzte Kehlen schließen die Flächen.
- Drei hohe Öffnungen im Erdgeschoss (Mitte teilweise geschlossen), vertiefte Balkontür mit gebogenen Geländerstäben, kleines Fenster unter der seitlichen Traufe und rote Rollladenblenden. Drei getrennte Detailsysteme statt Foto auf Wand.
- Auf dem Dach dieses Wohnhauses befinden sich zwei kleinere, von der Solarscheune unabhängige Gruppen, rechts im Foto L-förmig: 16 modellierte Module samt Halterungen, Zahl und Anordnung angenähert. Herkunft: [Nahaufnahme von Balkon und PV](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15631,9.85622&heading=7&pitch=2) und zweiter August-2023-Straßenblick bei 48.15634, 9.85630.
- Niedrige blühende Hecke auf straßenseitiger Steineinfassung (32 Modellsteine); Einfahrt, Leuchte und vorhandene Gehölze bleiben frei. Fünf Öffnungen, Modultragflächen und freier Fahrbahnbereich geprüft. Keine Vermessung der Einzelmaße.

### 0.73 · Weiße und blaue Hausfront Richtung Schulstraße
- Maßgeblich sind die nach Norden gerichteten LoD2-Flächen #0 und #8 von `DEBW_001000c21pY`. Die offiziellen Dachflächen und der Ostgiebel bleiben unverändert. Zwei getrennte Putzfarben bestimmen die Häuserzeile. Elf Öffnungen mit eigenen Laibungen, Fenstern oder Türblättern; Fenster über dem Vordach und im blauen Teil wurden nicht gespiegelt oder wiederholt.
- Das dunkle hölzerne Walmdachvordach besitzt zwei gedrechselte Pfosten, eigene Stützen und Kopfverbinder. Holz-Kassettentür, wandnahe Handläufe, zwei Stufen an der Tür und ein eigener zweistufiger Zugang von der Straße. Im blauen Bereich separat: dunkle Tür, Torsegmente und ein teilweise heruntergelassener Rollladen. Die Garage bleibt in der vorhandenen Gebäudehülle; die Anschlusshöhe ist näherungsweise rekonstruiert.
- Der modellierte Pflasterstreifen folgt dem Gelände, hält die Fahrbahn frei und umschließt nicht die Stufenaussparung. Vor den Eingängen sind einzelne sechseckige Steine, ein runder Deckel und ein Einlauf ergänzt. Nach [Straßenblick August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15629,9.85617&heading=216&pitch=0) und seitlichem Schwenk zur Fassade; alle Einzelmaße sind Näherungen.

### 0.74 · Breite Straße: Holzgiebel und Kieshof
Amtliches LoD2-Gebäude `DEBW_001000pJAZX`: Nordgiebel (Fassaden #1/#4) und östliche Hofseite (#3) mit 18 ausgesparten Öffnungen neu modelliert; Grundriss und Hauptdach bleiben auf den LoD2-Kanten. Nach [Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15628%2C9.85591&heading=195&pitch=-4): waagerechte dunkle Holzschalung, anthrazitfarbenes Tor, geschlossene und teilgeschlossene Rollläden, zwei getrennte Glasbalkone und langes Gaubenband. Aufteilung der Gaubenfenster, genaue Maße der Anbauten und Körnung als visuelle Annäherung. Der Kieshof folgt dem Geländemesh bis zum modellierten Straßenrand; Aufnahmen dienen als Referenz, nicht als Fassadentextur. Test: `node scripts/check-breite-gravel74.mjs`.

### 0.75 · Breite Straße: weißer Giebel hinter dem Kieshof
[Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15628%2C9.85591&heading=173&pitch=-2): weißer Giebel c21q6 und vorgelagerte Garage c21o9 nach vorn zum Kieshof, mit weißem Garagentor und blaugrauem Querband an der westlichen Traufseite. Haus und Garagendach folgen in Höhe und Lage den LoD2-Flächen; ergänzte Ortgangdetails, Anschlüsse und Türmaße sind visuell angenähert. Der überdeckte Eingangsbereich ist tatsächlich offen bis zum zurückgesetzten Eingang. Sieben ausgesparte Fassadenöffnungen, versetztes Hofpflaster, Draufsicht auf den Terrain-Anschluss, Holzlattenzaun und bepflanzter Rand. Geometrieprüfung: `node scripts/check-breite-passage75.mjs`, einschließlich Übergang 0.74 und Desktop-/Mobilblick.

### 0.76 · Breite Straße: Scheune mit offenem Torflügel
[Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15627%2C9.85576&heading=218&pitch=-4): c21q8 (Ostgiebel #3/#7, Nordfront #4, Norddach #8) und anschließender Wohnteil c21q9 (Nordfront #2). Auf der Straßenseite kleines braunes Tor, großes teilweise geöffnetes Holztor, Backsteinstreifen mit Stallfenster und schmale Tür. Die offene obere Torhälfte sitzt als eigener Flügel mit Beschlägen und rückseitigem Verband. Ziegel, Holz und Gelände sind Geometrie; Details sind nach Fotos angenähert, nicht vor Ort vermessen. Wiese, Gully und Kies verbinden Front und Straßenrand. Tests über `scripts/check-breite-barn76.mjs`: acht Ausschnitte, offener Torbereich, Straßenrand und Desktop-/Mobilblick.

### 0.77 · Breite Straße: hofseitiges Doppeltor, Ziergiebel und Kuhfigur
LoD2 `DEBW_001000c21qg`: Nordgiebel #5/#6 ohne Fenster, Westwand #0 mit rotem Doppeltor und Wohnteil; Ostwand #3 und Giebel des niedrigeren Anbaus #10/#13 folgen der Grundform. [Nordansicht im Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15624%2C9.85521&heading=195&pitch=-4) zeigt Zahnleiste, Lisenen und hölzernen Dachüberstand. [Blick von Westen](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15624%2C9.85495&heading=140&pitch=-4) belegt Tore, kleine Stallfenster, seitlichen Hauseingang und die gefleckte Kuhfigur vor dem Obstbaum. Zufahrt und Rasen am Geländemesh ausgerichtet. Detaillierte Maße, Figurenflecken und Bepflanzung angenähert; keine Beschriftung der Figur übernommen. `node scripts/check-breite-farm77.mjs`.

### 0.78 · Breite Straße: hintere Hofscheune, Hofwagen und Maschinenhalle
[Street View August 2023 Richtung Hof](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15624%2C9.85495&heading=154&pitch=-2): Rotdach am angebauten Scheunenteil DEBW_001000c21qe (Westseite #2; an c21qg angeschlossen, kein zusätzlich eingefügter Baukörper). Hinter Obstbäumen und Geräten ist nur die obere Bretterschalung gut sichtbar. [Zweite Ansicht weiter westlich](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15622%2C9.85477&heading=140&pitch=0): zweiter lichter Obstbaum und eigenständige graue Maschinenhalle DEBW_001000c21qd mit Nordfront #8/#17 und Profilblechdach #32. Das teilweise verdeckte Hallenfeld und der Gebäuderücksprung sind angenähert; keine Ausstattung dahinter erfunden. Der rote Gitterwagen ist eine frei modellierte Momentaufnahme der Referenz von 2023 und keine Behauptung über den heutigen Standort. Die Hofflächen übernehmen den gemeinsamen Rand aus 0.77 exakt. Test mit node scripts/check-breite-rear78.mjs.

### 0.79 · Breite Straße: blaugraues Garagendoppeltor, Wohnfront und Drahtzaun
[Google Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15622%2C9.85477&heading=180&pitch=-4): Die niedrige Garage DEBW_001000c21qi hat in der Aufnahme einen weißen Straßengiebel statt des amtlichen Flachdachs. Der amtliche Grundriss bleibt, darüber ist ein Satteldach mit roten Ortgangziegeln ergänzt. Blaugraue Flügel mit einzelnen Brettern, Scharnieren und Schlossblech. Westliches Wohnhaus DEBW_001000c21qh: drei obere Fenster der Nordfront, zwei untere Fenster, Eingang mit flachem Bogen und Stufen, an der Ostseite geschlossene Rollläden. Zaun nach sichtbarem Muster mit weißen Pfeilern, rostbraunen Rahmen und Drahtgitter; die ungefähren Feldgrenzen und die Pflaster-/Rasenkanten sind aus dem Straßenbild interpretiert. Prüfung mit node scripts/check-breite-blue79.mjs.

### 0.80 · Breite Straße: weißer Altgiebel, Holzcarport und moderner Anbau
[Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15620%2C9.85444&heading=184&pitch=-4) nach Westen gedreht: Die Form am Straßenende ist das zusammenhängende Gebäude DEBW_001000c21qk. Der Altgiebel sitzt auf Ostwand #2/#7. Der flache Vorbau liegt am nördlichen LoD2-Vorsprung #8/#12/#9; sichtbare Höhen, Auskragung mit runder weißer Stütze, Fenster und Sockeldetails wurden nach dem Straßenbild rekonstruiert und nicht vor Ort vermessen. Das temporär sichtbare Fahrzeug wurde nicht übernommen. Der dunkle Carport bleibt offen; Zahnung der Kopfstreben, Sprossen und Lamellen sind 3D. Eingang mit fünf modellierten Stufen, Glasfeld und Metallhandlauf. Steinbegrenzung und Einfahrt sind an Straße und Gelände angeschlossen. Test mit node scripts/check-breite-carport80.mjs.

### 0.81 · Breite Straße: Gewächshaus, Gartenschuppen und Blumenstreifen
[Straßenpanorama vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15620%2C9.85444&heading=184&pitch=-6): rosaweiße und gelbe Blütenrispen an der Straße, weiß gepfeilerter Drahtzaun vor dem Beet, Glasgewächshaus, blaues Fass und dunkler Geräteschuppen weiter hinten. Die genaue Position und Größe des kleinen Gewächshauses sind aus seiner Perspektive angenähert; es ist nur ein Gewächshaus modelliert. Der Geräteschuppen DEBW_001000ic3k3 steht auf seiner amtlichen LoD2-Kontur; sichtbare Holzschalung und rote Dachziegel sind ergänzt, der kleinere und verdeckte Schuppen dahinter bleibt unverändert. Wege und Rasen teilen Kanten mit 0.80, Zaun übernimmt den vorhandenen Endpfosten von 0.79. Der Zustand ist eine Rekonstruktion des aufgenommenen Sommers, keine Aussage zum aktuellen Garten. Prüfung mit node scripts/check-breite-garden81.mjs.
In derselben Ansicht ergänzt: sieben Fenster des Westgiebels am Nachbarhaus DEBW_001000c21qh (Flächen #5/#6), aus dem Panorama gelesen.

### 0.82 · Breite Straße: westliche Einmündung zur Ulmer Straße
[Street View August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15617%2C9.85410&heading=254&pitch=-6), nach Nordwesten geschwenkt: durchgehende weite Asphaltmündung, kurze weiße Markierungen, rechter Gehwegbogen und Hecke, gegenüber abgestufte weiße Gartenmauer. Der Straßenverlauf folgt den bestehenden OSM-Knoten, mit Breite Straße 77/222 auf Ulmer Straße 223/244; An der Schnellstraße 82 zweigt am zweiten Knoten ab. Ein lokaler Polygonpatch wird einmal auf das DGM drapiert; abgelöste Straßenstücke werden daran geometrisch beschnitten, nicht übermalt. Vorfahrtsschild, geknickter Leuchtenmast und blaues Radwegschild aus räumlicher Geometrie; Abmessungen, genaue Stellung, Markierungslängen und Heckenprofile sind aus der Aufnahme angenähert. Prüfung mit node scripts/check-breite-west82.mjs und node scripts/check-breite-connection67.mjs.

### 0.83 · Ulmer Straße: hellgraue Halle und verglaste Sektionaltore
Amtliches LoD2-Gebäude DEBW_001000hbeZr mit unverändertem Grundriss und geneigter Pultdachfläche. [Street View aus Richtung Breite Straße, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15625%2C9.85403&heading=254&pitch=-2) zeigt zwei hohe verglaste Sektionaltore, den breiten Eingang und das niedrige Fensterband an der Ostfront (#3). [Seitenansicht von der Ulmer Straße](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15612%2C9.85376&heading=296&pitch=-2) stützt die fünf niedrigen Fenster an der Südwand (#0), Wetterschutz und den Rasenstreifen. Zwei PV-Felder sind im amtlichen Luftbild erkennbar; Anzahl und Raster nachgebildet, nicht inventarisiert. Hofzufahrt folgt An der Schnellstraße, keine Firmenaufschrift und keine vorübergehend sichtbaren Fahrzeuge übernommen. Ausstattungsdetails und Breiten sind visuelle Näherungen. Prüfung mit node scripts/check-ulmer-hall83.mjs.

## 0.84 · Werkhalle nördlich der Abzweigung

- Referenz: [Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15686%2C9.85333&heading=282&pitch=0); Standort und weitgehend unveränderte Dachform aus LGL LoD2, DOP20 zur Orientierung am Hof. Bildpixel wurden nicht auf Fassaden übertragen.
- Neu am Gebäude `DEBW_001000c21zG`: gegliederte Blechfassade, 16 ausgesparte Fenster-, Tür- und Toröffnungen, drei Sektionaltore (zwölf Sichtfenster), Außentreppe mit 14 modellierten Gitterstufen, Podeststützen, Geländer und Rinnen. Das Dach wurde anhand der amtlichen Trauf- und Firsthöhen als graues Falzblech neu aufgebaut. Der rote Traufstreifen und die kleinen Fenster der Nachbarhalle sind nach sichtbarer Lage modelliert.
- Der Südgiebel zeigt den fotografierten Stand, ohne den in LoD2 am Südende modellierten, in der Straßenaufnahme nicht klar sichtbaren separaten Vorsprung `pJB07`. Ein heutiger Vermessungsstand lässt sich aus dem Panorama nicht ableiten. Detailmaße und Bordabschnitte sind angenähert.
- Hof, Treppenfuß und abgesenkte Straßenkante folgen demselben DGM. Prüftest erfasst Fassadenausschnitte, Torfelder, Treppenanschluss und 15 Querschnitte an der Straße sowie zwei Kameras in beiden Displayformaten. Keine Fahrzeuge oder Firmenschilder übernommen.

## 0.85 · Einmündung Berblingerstraße

- [Straßenpanorama vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15686%2C9.85333&heading=36&pitch=-6), LGL DOP20 und DGM, gemeinsamer OSM-Knoten der Berblingerstraße mit An der Schnellstraße. Die weiter nördliche Zufahrt ist nicht Teil dieses Knotens.
- Mittlere Asphaltfläche und drei Anschlüsse aus gemeinsamen Querschnitten auf denselben Geländedreiecken. Die neu modellierten gerundeten Bordkanten trennen Gehweg, Grasstreifen und Kiesfläche. Auf der Wohnseite: niedriger Mauerfuß mit modellierter Laubhecke hinter dem Gehweg.
- Leuchte mit eigenem Mastfuß, Gehäuse und Streuscheibe, beschriftetes Straßenschild, zwei runde Schachtdeckel und 70 Scheite mit separaten Stirnflächen auf dem Holzplatz. Holzstapel sind eine Annäherung an die Aufnahme und kein dauerhaftes Ortsmerkmal; Maße und Lage der Ausstattung sind nicht vermessen.
- Keine Kartenbeschriftung auf der Fahrbahn. Separater Test der drei Asphaltanschlüsse, Bordteile, Mast und Deckel sowie der zwei Aufrufpunkte im Quer- und Hochformat.

## 0.86 · Holzhalle und befestigter Vorplatz

- [Straßenaufnahme vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15703%2C9.85352&heading=321&pitch=0), LGL LoD2 `DEBW_001000ic3kb` und `DEBW_001000pJB0j`, DOP20 und DGM. Die originale Dachform und der Gebäudeknick sind erhalten; die genaue Position der Tore folgt der sichtbaren Anordnung und ist angenähert.
- Vier vor dem eigentlichen Abschluss ausgesparte Tore mit 16 Sichtfeldern, fünf Fensteröffnungen, geometrische senkrechte Bretter mit unterschiedlich verwitterten Abschnitten, Blechfalze, Rinne, Sparrenköpfe, Fallrohr und das sichtbare Abluftrohr. Keine kopierten Fassadenbilder, Werbegrafiken oder Fahrzeuge.
- Betonvorplatz mit abgesenkten Toranschlüssen und Dehnfugen, Übergang zur Kiesfläche am Holzplatz. Prüftest erfasst Fassadenöffnungen, Torfelder, 21 Übergänge des Vorplatzes und zwei Ansichten im Quer- und Hochformat.

## 0.87 · Wohngiebel und Doppelgarage

- [Straßenaufnahme vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15768%2C9.85408&heading=133&pitch=0); amtliche Gebäudegeometrie `DEBW_001000c21vw` und `DEBW_001000c21vx`, DGM für Vorplatz und Straßenniveau, OSM #80 für den Straßenrand. Fassadendetails sind eine perspektivisch abgeleitete Rekonstruktion und nicht vermessen.
- Grauer Giebel mit Plattenfugen, heller unterer Fassadenbereich, Balkonbrüstung mit Kästen, acht Fenster-/Türöffnungen und zwei getrennte Garagentore. Das in der Referenz offene Tor hat tatsächliche Laibungen und einen einfachen Innenraum; Innenmaße sind nicht belegt. Keine Fahrzeuge oder Fassadenfotos übernommen.
- Gehweg und Einfahrt sind am gleichen Geländemodell aufgebaut, mit abgesenktem Bord, heller Granitzeile, Kiesinsel, bepflanzter Einfassung, Baum, Laterne und zwei Deckeln. Die Pflanzenform ist angenähert.
- Vier Kamerafälle (beide Ansichten im Quer- und Hochformat), 23 Pflaster-/Gehwegproben, zehn Bordanschlüsse und die volle Tiefe der offenen Garage werden separat geprüft.

## 0.88 · Weißes Nachbarhaus und durchgehender Gehweg

- [Straßenaufnahme vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15746%2C9.85388&heading=135&pitch=0); LGL LoD2 `DEBW_001000hbeZx` und `DEBW_001000hbeZw`, Geländemodell und OSM-Straßenachse #80. Die öffentlich sichtbare Front wurde individuell modelliert; exakte Maße und Innenräume sind nicht belegt.
- Weißer Giebel, grauer Vorbau mit Blechabschluss und Fallrohr, teilweise geschlossene Rollläden, Terrasse mit einzelnen Geländerstäben sowie breites anthrazitfarbenes Tor links. Keine Logos, Bewohner, Fahrzeuge oder Fassadenbilder übernommen.
- 3.392 einzeln modellierte Pflastersteine im Halbverband, Entwässerung und Pflanzstreifen. Knapp 31 Meter Gehweg schließen direkt an Version 0.87 an. Die im selben Panorama sichtbare PV-Fläche auf dem grauen Nachbarhaus ist in grober 32er-Teilung nachgebildet; dies ist keine Inventarangabe.
- Prüftest: acht Ausschnitte, 23 Pflaster-/Gehwegproben, neun gemeinsame Nahtproben zum Nachbarabschnitt und zwei Ansichten im Quer- und Hochformat.

## 0.89 · Gehweg und Werkstattgiebel

- [Straßenaufnahme vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15712%2C9.85363&heading=59&pitch=-6), LGL DOP20, DGM, LoD2 `DEBW_001000ic3lg` und OSM #80. Sichtbare Einfahrt, Gehweg und Gartensaum wurden separat nachgebaut. Breiten und Einbaudetails sind abgeleitet, nicht vermessen.
- Rund 48 m eigenständiger Gehweg verbinden die Einmündung und den Wohnabschnitt. Die zwei Stirnseiten teilen sich die identischen Lagekanten ihrer Nachbarstücke, die Höhen passen sich innerhalb der ersten zwei Meter an. 79 Bordsegmente, abgesenkter Bord an der Zufahrt, Granitzeile, Gartensaum, Gabione und Leuchte. Gegenüber bleibt die Wiese ohne erfundenen zweiten Gehweg.
- Werkstattgiebel als Blechfassade mit zwei getrennten Fenstern, Nebentür, breitem Sektionaltor mit sechs Sichtfeldern, profiliertem Überstand und sichtbaren Sparren. Werbung, Fahrzeuge und Personen wurden nicht übernommen.
- Test: 22 Gehweg-Nahtproben, 17 Einfahrtproben, vier Öffnungen und zwei Ansichten im Quer- und Hochformat.

## 0.90 · Wiese und flache Straßenmulde

- [Straßenaufnahme vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15723%2C9.85376&heading=348&pitch=-5), LGL DOP20, DGM, OSM #80. Die offene Wiese, der rückseitige Grünstreifen und die kurze Kieszufahrt zur Holzhalle sind sichtbar. Kein zusätzlich eingezeichneter Gehweg und kein erfundener Querpfad.
- Die flache Mulde am Straßenrand ist mit dem vorhandenen Gelände verzahnt. Ihr relatives Querprofil folgt dem Eindruck im Panorama, nicht einer Vermessung. Auf der Rückseite stehen separate Heckenabschnitte. Holzhalle, ihre Zufahrt und der rückseitige befestigte Nebenplatz wurden ausgespart.
- Modelliert sind 108 niedrige Bordstücke, ein rechteckiger Straßeneinlauf, ein runder Deckel sowie instanzierte Grashalme und vereinzelte gelbe Blüten. Fünf Querschnitte, Einlauf und Kameras wurden separat geprüft.

## 0.91 · Zwei Hallen hinter der Berblinger Wiese

- [Straßenpanorama vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15750%2C9.85403&heading=312&pitch=0), LGL DOP20 und LoD2 `DEBW_001000c21zF` und `DEBW_001000c21S9`. Der Blick über die Wiese trägt die sichtbaren Fassaden; genaue Rahmenmaße und nicht sichtbare Rückseiten lassen sich nicht daraus ableiten.
- Vordere Halle: rotbrauner Giebel mit einzeln modellierten Brettern, versenktes Rundbogenfenster, heller Sockel, langes Fensterband mit getrennten Glasscheiben, Dachrand und Dachentwässerung. Keine provisorischen Geräte oder Werbegrafiken übernommen.
- Höhere Halle dahinter: zwei separat ausgesparte Oberlichtfelder mit senkrechten Profilen und sechs waagrechten Sprossenriegeln. Die vorhandene Höhe und die Dachkontur bleiben erhalten.
- Prüfung: zwölf Fassadenausschnitte, 39 einzeln gerahmte rechteckige Glasfelder plus Rundbogen sowie beide Kameraansichten im Quer- und Hochformat.

## 0.92 · Weiße Halle mit zwei hohen Fenstergruppen

- [Straßenpanorama vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15750%2C9.85403&heading=296&pitch=0) und LGL DOP20. Der helle freistehende Bau am Wiesenrand wurde dem passenden OSM-Grundriss zugeordnet. Es gibt an dieser Stelle kein amtliches LoD2-Modell; Gebäudehöhe, flache Dachneigung und Details bleiben visuell angenähert.
- Zwei tiefe ausgesparte Fenstergruppen mit getrennten hellen Sprossen, abgedunkelten seitlichen Feldern und Fensterbänken. Flaches Satteldach mit Profilrippen, First, Rinnen, Fallrohren und schmalem Kiesstreifen. Zwei niedrige Palettenstapel geben den Stand der Aufnahme wieder, keinen bestätigten heutigen Zustand.
- Der generische OSM-Baukörper wird ersetzt, nicht überlagert. Beide Fenster und das durchgehende Dach wurden unabhängig geprüft.

## 0.93 · Wohnhaus und Vorgarten an der Berblingerkurve

- [Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15784%2C9.85439&heading=320&pitch=0), LGL DOP20, DGM und LoD2 `DEBW_001000c21vo`. Grundriss und Dachfirste stammen aus LoD2; die straßenseitige Traufe am Zwischenflügel wurde nach Foto angenähert. Der hohe Fenstersatz rechts gehört zum Walmdachflügel, nicht zu einem freistehenden Wintergarten.
- Die Straßenfront hat acht echte Öffnungen mit Laibungen, braunen Rahmen, einem hellen Rollladen und drei hohen Fenstern unter dem Walmdach. Dazu kommen modellierte Ziegelreihen, Dachkanten, Rinnen, Fallrohre und ein schmaler Abzug. Nicht einsehbare Fassadendetails wurden nicht ergänzt.
- Die geschwungene Kieszufahrt folgt dem Gelände. Hecke, junger Baum und Findling orientieren sich an der Momentaufnahme. Maße und Positionen dieser Details sind visuell geschätzt, nicht vermessen.
- Sichtstrahlen prüfen alle acht Öffnungen. Vier Dach- und drei Untergrundproben sowie beide Blickpunkte im Quer- und Hochformat wurden getestet.

## 0.94 · Solarhaus, Doppelgarage und Kieszufahrt an der Berblingerkurve

- [Street View im August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15791%2C9.85460&heading=338&pitch=0) und LGL LoD2 `DEBW_001000c21vk` (Haus), `DEBW_001000c21vl` (Garage) und `DEBW_001000c21vt` (Versorgungskasten), mit DOP20 zum Lageabgleich. Amtliche Dachform und Baukörper bleiben erhalten.
- Auf der sichtbaren südlichen Dachfläche liegen versetzte, einzeln geformte dunkle Ziegel, zwei ausgesparte Dachfenster und eine PV-Reihe auf Schienen. Fünf Module sind modelliert; exakte Anzahl und Maße lassen sich aus den Ansichten nicht sicher bestimmen. Keine Bilder als Fassadenbelag.
- Die südliche Putzfront hat vertiefte Fenster. Die Garage hat zwei separat ausgesparte braune Tore. Ein Pflasterplatz am Versorgungskasten, zwei geformte Hecken und eine dem Gelände folgende Kieszufahrt mit 46 Bordstücken ergänzen die Ecke. Höhen und kleine Abstände sind angenähert.
- Getestet: Sichtstrahlen an fünf Fassaden- und Toröffnungen, an beiden Dachfenstern und an allen fünf Modulen, drei Punkte auf der Zufahrt sowie beide Kamerablickpunkte in Hoch- und Querformat.

## 0.95 · Sichtschutz, Pflasterkeil und abgesenkte Bordkante an der Berblingerkurve

- [Street View im August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15791%2C9.85460&heading=321&pitch=-10), LGL DOP20 und DGM. An der Stelle sind drei Anschlüsse ablesbar: heller Kies am Holzpolter, ein kleiner Pflasterkeil am Versorgungskasten und der Kies der Solarhauszufahrt.
- Die alte Überlappung am Übergang ist durch Flächen ersetzt, die auf denselben Knoten und Höhen wie die Fahrbahnkante aufsetzen. 1.084 modellierte Pflastersteine im Halbverband, 48 abgesenkte Bordstücke, separat eingefasstes Pflaster und flacher Kiesanschluss.
- Dunkelgrüne Pfosten, eigene Drahtlinien und helle Flechtstreifen am Sichtschutz; Laubgehölze, rosafarbene Blütendolden und die höheren Koniferen neben dem Schrank. Der Holzpolter zeigt den ungefähren Stand des Panoramas, nicht den heutigen Zustand. Maße der Gegenstände, Bepflanzung und Bordhöhen sind angenähert.
- An 18 Stellen wurden die Fahrbahn und der jeweilige Hofbelag auf beiden Seiten der Anschlusslinie geprüft; vier Kameravarianten und der Solarhaus-Test bestehen weiter.

## 0.96 · Südseite der Berblingerkurve mit Eckhaus

- [Straßenpanorama vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15784%2C9.85466&heading=195&pitch=0) und LGL LoD2 `DEBW_001000c21vu` (Eckhaus) und `DEBW_001000c21vv` (niedrige Garage), mit DOP20 und DGM. Die Grundrisse und Dachkonturen kommen aus LoD2. Fassadendetails, Stufen und Pflanzen sind visuell angenähert.
- Neu sind die helle Straßenfront, sieben ausgesparte Fenster-, Tür- und Toröffnungen, die fünfstufige Außentreppe mit Podest und einzeln modellierten Geländerstäben sowie das rote Dach mit drei vertieften Dachfenstern. Die zwei Garagentore tragen diagonale Fugen.
- Der südliche Gehweg hängt an denselben Knoten wie die Fahrbahnkante und folgt dem Gelände. Der Hof hat einzeln modellierte Pflastersteine, niedrige Borde, Laubkronen, eine gebogene Hecke und eine Leuchte mit rundem Schirm. Das abgestellte Fahrzeug im Panorama wurde nicht nachgebaut.
- Tests: drei Dachfenster, sieben Öffnungen, 24 Fahrbahn-Gehweg-Messpunkte im Modell sowie die zwei Kameras in beiden Bildschirmformaten.
- Die Eingangsstütze endet unter der modellierten Dachunterseite. Diese Verbindung wurde separat am Stützenkopf geprüft.

## 0.97 · Berblingerstraße Ost: Staketenzaun, Bungalow und Entwässerung

- [Gartenfront aus August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15774%2C9.85518&heading=7&pitch=-4) und [Straßenblick aus August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15795%2C9.85495&heading=122&pitch=-11). LGL DOP20, DGM, LoD2 `DEBW_001000rZDcO`, `DEBW_001000rZDdx` und `DEBW_001000rZDdy`. Das vorhandene LoD2-Hauptgebäude hatte einen unplausiblen Flachdachkörper. Die sichtbare eingeschossige Form mit Walmdach wurde nach Straßen- und Luftbild neu rekonstruiert; Trauf- und Firsthöhe bleiben angenähert.
- Neu: dunkles Walmdach mit 1.155 geformten Ziegeln auf der sichtbaren Front, zurückgesetzte Terrasse mit zwei Pfosten, dreiteilige Gartenschiebetür und weißes Sektionaltor. Staketenzaun mit 258 einzeln geformten Hölzern, sichtbarem Draht und zwei rostfarbenen Sichtschutztafeln. Spielturm und Rutsche geben den groben Stand des Panoramas wieder.
- Der südliche Gehweg setzt höhengleich am Straßenmodell an. Die Fahrbahn hat eine echte Öffnung für den Einlauf mit acht einzeln modellierten Roststäben und tieferliegendem Boden; der runde Schachtdeckel hat einen separaten Gussrand. Positionen von Einlauf und Schachtdeckel wurden visuell angenähert.
- Geprüft: drei Öffnungen, fehlender Asphalt über dem Einlauf, Lage des Schachtdeckels auf der Fahrbahn, sechs Übergangsproben und die zwei Blickpunkte in beiden Bildschirmformaten.

## 0.98 · Fachwerkgiebel mit Gasthofschrift an der Ulmer Straße

- [Giebel aus der Berblingerstraße, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15760%2C9.85548&heading=116&pitch=7), [Südseite und Nebentor, Mai 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15748%2C9.85559&heading=70&pitch=6), LGL DOP20 und LoD2 `DEBW_001000c21oE`. Erhalten ist die amtliche Dachform; das sichtbare Holzraster, der übergrünte Bereich und der Sockel sind anhand der Aufnahmen angenähert. Der historische Schriftzug ist kein Hinweis auf einen aktuellen Betrieb.
- Am Giebel sitzen 43 ausmodellierte Hölzer vor den hellen Gefachen. Die sieben Metallbuchstaben von GASTHOF sind extrudierte 3D-Umrisse, keine Bildtafel. Das Nebentor besteht aus 17 vergrauten Bohlen mit geschmiedeten Bändern; der tiefe Anschlag wurde per Sichtstrahl geprüft.
- Neu sind modellierter Efeu, Ranktriebe, gealterter Sockelputz und die räumlich nachgebildeten Schildhalter. Nicht überprüfbare Auslegertexte und Reklame wurden weggelassen. Das in der Seitenaufnahme sichtbare Solarfeld ist in zwei Reihen angenähert; die Zahl der dargestellten Module ist kein Aufmaß.
- Für den Schriftzug wurde die frei lizenzierte Schrift DejaVu Sans Bold als Umrissvorlage verwendet. Blickpunkte im Quer- und Hochformat geprüft.
- Der lokale Asphaltabschnitt an der Ulmer Straße bleibt auch bei eingeschaltetem Luftbild sichtbar und nutzt dieselben Straßenquerschnitte wie der restliche Straßenverlauf.
- An der Einmündung wurden die beiden Asphaltflächen aus derselben Geometrie zugeschnitten, damit sie sich nicht überlagern und flackern.

## 0.99 · Roter Gasthof: Erker, Eingang und gepflasterter Hof

- [Hofgiebel und Erker im August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15774%2C9.85583&heading=122&pitch=-2) und [Straßenfront mit Eingang und Fensterfaschen](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15784%2C9.85596&heading=101&pitch=6), LGL DOP20, DGM und LoD2 `DEBW_001000c21oB`. Dachkontur und große Baukörper sind amtlich gestützt; der vordere Eingangsgiebel und der Erker wurden aus den sichtbaren Fassaden rekonstruiert. Die vom Straßenbild teilweise verdeckte Geometrie ist angenähert.
- Neu: 44 ausgesparte Tür- und Fensteröffnungen, cremefarbene Fensterfaschen mit geometrischem Mäander, fünfflächiger Erker mit dunkler Blechhaube und der zweizeilige, räumliche Schriftzug GAST/HOF am Hofgiebel. Die separate Außentreppe führt zum vertieften Eingang und hat ein segmentiertes gewölbtes Vordach.
- Der Hof ist als höhenfolgende, durchgehende Pflasterfläche modelliert. Efeu, Sträucher und Sockel bleiben eigene räumliche Elemente. Keine Fotos auf die Fassaden projiziert.
- Geprüft: alle 44 Laibungen per Sichtstrahl, drei Punkte auf dem Hofbelag und die drei Kamerastandorte in Hoch- und Querformat.
- Der Straßenbelag und der Gehweg treffen an der bestehenden Fahrbahnkante zusammen; die neue Gehwegfläche reicht bis zum Haussockel.

## 1.00 · Weiße Hofscheune mit hohen Holztoren und großem Solardach

- [Hofseite im August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15774%2C9.85583&heading=154&pitch=7), DOP20, DGM sowie LGL LoD2 `DEBW_001000c21oE`. Die neue Detailfront liegt hofseitig am 0.98-Fachwerkgiebel und gegenüber dem roten Gasthof aus 0.99. Aus amtlicher Traufkante und Dachenden wird die in der Straßenaufnahme als zusammenhängend sichtbare Dachseite rekonstruiert.
- In der verputzten Front liegen zwei unterschiedliche Holztore, zehn schmale Lüftungsöffnungen und acht Stallfenster als echte Aussparungen. Die Tore bestehen aus 44 gegliederten Bohlen, separaten Scharnierbändern, Griffen und einem gedrechselten Zierband. Die Lüftungen haben einzelne geneigte Lamellen statt dunkler aufgemalter Flächen.
- Auf der Hofseite liegt ein durchgehendes PV-Feld mit modellierten Profilen, Glasflächen und Unterkonstruktion. Das simulierte Raster umfasst 179 Elemente; die Aufnahme liefert kein verlässliches Aufmaß der tatsächlichen Modulzahl. Das vorherige Solarfeld der gegenüberliegenden Dachseite bleibt erhalten.
- Geprüft: Tiefe aller 20 Wandöffnungen, Auflage und Freiraum aller Hof-PV-Module auf der Dachfläche, vier Punkte im Pflasteranschluss und beide Blickpunkte im Quer- und Hochformat.
- Die alte untere Außenwand wurde entfernt, damit keine zweite Fläche die neuen Tore verdeckt. Das Hofpflaster verbindet die bisherige Einfahrt mit der hinteren Scheunenecke.

## 1.01 · Hinterer Adler-Hof: Wirtschaftsgiebel und Garagenzufahrt

- Grundlage: [offizielle LGL-Geodaten](https://geodatendienste.lgl-bw.de/Produkte/Open-Data/) (DOP20, DGM, LoD2 `DEBW_001000c21oD`) und die bereits gesichtete [Hofaufnahme von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15774%2C9.85583&heading=154&pitch=7). Der weiße Giebel schließt den Hof hinter Scheune und Gasthaus ab. Die Dachkontur und der Grundriss folgen den amtlichen Messflächen; Anschlüsse, Tor, Lüftung und das Raster des im Luftbild dunkleren Dachbereichs sind angenähert.
- Garagentor mit zwölf separaten Lamellen und Griff, zwei tiefe Giebellüftungen mit je sieben schrägen Holzlamellen, Firstziegel, Ortgang, Rinnen, Regenrohre und 48 einzeln gerahmte PV-Module auf der Ostseite. Alle Fassadendetails sind Geometrie, keine Fototapeten.
- Vor dem Tor liegt ein versetzt verlegtes Feld aus abgefasten, einzeln modellierten Pflastersteinen. Der Pflasteranschluss führt von der Scheune an die Garagenschwelle; der schmale Weg setzt sich entlang der westlichen Wand fort. Aussparungen, Höhenanschlüsse und beide Blickpunkte sind per Sichtstrahl bzw. Projektionsprüfung abgesichert.

## 1.02 · Baumkronen und korrigierte Hofansicht

- [Straßenblick auf den Adler-Hof, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15774%2C9.85583&heading=140&pitch=7), LGL DOP20, DGM, nDOM-Punkte und LoD2. Die erneute Sichtung zeigt das graue Tor und zwei dunkle Luken an der westlichen Längswand, nicht am Nordgiebel. Die Garage, ihre Schwelle und das Einlaufgitter wurden dorthin versetzt. Der Nordgiebel hat jetzt eine einzelne schmale Luke.
- Acht vorhandene Kronenstandorte rund um den Adler wurden übernommen; ersetzt sind die kantigen Platzhalter, nicht zusätzliche Bäume angelegt. Jede Krone hat einen eigenen Umriss, gegabelte Äste, kleinere Zweige und modellierte Blätter mit geknickter Mittelrippe. Die Höhen folgen den nDOM-Schätzungen, Wurzelansätze und Stämme folgen dem DGM. Baumarten und Astlagen sind rekonstruiert, nicht vermessen.
- Für alle acht Bäume werden Bodenanschluss und Blattgeometrie geprüft, für das Wirtschaftsgebäude vier offene Laibungen und die drei Ansichten im Hoch- und Querformat.

## 1.03 · Begrünter Adler-Erker und gepflasterte Hofzufahrt

- Grundlage: [Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15774%2C9.85583&heading=140&pitch=7), LGL DOP20 und DGM. Modelliert sind der dichte Bewuchs am Erker, der niedrige Bewuchs am Fuß und die unterschiedlich belegten Flächen am Hof. Die genaue Wuchsform, Steinmaße und Einfassung sind angenähert.
- Anstelle kugeliger Platzhalter sind Ranken, Zweige, aus mehreren Flächen geformte Blattumrisse, drei unterschiedlich hohe Sträucher und Bodendecker als Geometrie modelliert. Das Beet hat einen eigenen Boden und einzeln ausgeformte Kantensteine.
- Das großflächige Hofpflaster liegt in versetzten Reihen. Die Steine folgen dem Gelände, enden an der Beeteinfassung und liegen über dem bisherigen flächigen Pflastermaterial. Geprüft sind Geometrie, freie Beetfläche und der neue Blickpunkt auf Desktop und Handy.

## 1.04 · Saubachbrücke der Ulmer Straße und blauer Fußgängersteg

- Quelle: [Street View am nördlichen Brückenkopf, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15843%2C9.85659&heading=248&pitch=2), LGL DOP20, DGM, LoD2-Brückenobjekt `DEBW_B010000BQzu` und der OSM-Fahrbahnverlauf. Die Straßenbreite und Höhenanschlüsse folgen den Geodaten; Steg, Geländer, Stützen und Leuchte sind visuell angenähert.
- Neu sind ein eigenes Straßendeck mit Betonunterseite und Widerlagern, zwei Gehwege mit grauen Geländern und segmentierten Bordsteinen, Gullys und eine schmale Asphaltfuge. Der separate Fußgängersteg hat zwei blaue Geländer und eigene stufenlose Gehweganschlüsse. Die Leuchte am nördlichen Brückenkopf ist räumlich nachgebaut.
- Die Straßenzufahrten treffen an identischen Querprofilen zusammen; Fahrbahn und Steg bleiben getrennt. Geprüft: zwölf Punkte an den beiden Asphaltübergängen, 36 Geländerpfosten auf tragenden Flächen, separate Decks und zwei Ansichten im Hoch- und Querformat.

## 1.05 · Bachbett und Ufer am blauen Steg

- Grundlage: OSM-Gewässerachse, LGL DGM/DOP20 und die [Straßenaufnahme des Saubachufers, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15843%2C9.85659&heading=307&pitch=2). Der 51,5 m lange Ausschnitt wurde um die Ulmer Straßenbrücke neu geformt. Bachbreite, Wasserstand und Sohltiefe sind plausible Modellwerte, keine Pegel- oder Vermessungsdaten.
- Das Gelände ist im Ausschnitt auf etwa 0,5 m unterteilt und senkt sich beidseitig bis zur Rinne ab. Die Wasserfläche folgt einem eigenen Höhenprofil und liegt getrennt vom Bachbett; am Rand blendet sie auf die ursprüngliche Strecke über. Die unruhige Oberfläche wird in der Live-Ansicht zusätzlich durch eine prozedurale Normaltextur dargestellt.
- Feuchte Kies- und Erdkanten, einzelne Steine und Seggen an den Böschungen, dazu drei individuell verzweigte Uferbäume an LGL-nDOM-Kronenstandorten. Unter dem Steg bleiben Wasserlauf und Brückendecks getrennt. Geprüft: sieben Querproben der Bachsohle, lückenlose Straßenübergänge und beide neuen Blickpunkte in Hoch- und Querformat.

## 1.06 · Wohnhaus und weißes Eckhaus am westlichen Brückenkopf

- Grundlage: [Hauptstraße aus westlicher Richtung, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15824%2C9.85583&heading=104&pitch=6), [Einmündung am Eckhaus, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15824%2C9.85633&heading=257&pitch=6) und LGL LoD2 `DEBW_001000c21zN` und `DEBW_001000c21zM`, DOP20 und DGM. Unscharfe oder verdeckte Gebäudeteile bleiben als Baukörper aus den amtlichen Daten erhalten; Öffnungsmaße und das Kleinmobiliar auf den sichtbaren Seiten sind angenähert.
- Neu sind u.a. das kleine rote Türvordach, zurückgesetzte Fenster, einzelne Rollladenlamellen, hölzerne Torbohlen, gedeckte Ziegeldächer, Traufrinnen und der Terrassenbereich. Das Eckhaus hat einen niedrigen Zaun aus gekreuzten Latten, modellierte Pflanzkübel und einen Grünstreifen am Giebel. Hof und Terrasse schließen an den bestehenden Geländeverlauf an.
- Geprüft: 18 Aussparungen mit rückversetzten Einsätzen, über 1.400 geformte Dachziegel, über 1.000 einzelne Pflastersteine und zwei Kameras in jeweils zwei Bildschirmformaten.

## 1.07 · Einmündung Hauptstraße / Ulmer Straße

- Grundlage: OSM-Straßenachsen, LGL DOP20/DGM und [Straßenblick aus der Hauptstraße, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15824%2C9.85583&heading=104&pitch=6). Haltelinie, STOP-Schriftbild und Stoppschild sind dem sichtbaren Zustand angenähert; Bordprofile und Rampen sind nicht vermessen.
- Vier Einmündungsarme liegen jetzt auf einem zusammenhängenden Asphaltstück mit ausgerundeten Ecken. Die überlappenden Altflächen wurden zurückgeschnitten. Gehwege und Randstreifen laufen über einzelne Bordsteine und über 3.400 Pflastersteine an den zuvor modellierten Gebäuden vorbei. Zwei Gussdeckel und unterbrochene Mittellinien sind ebenfalls separat modelliert.
- Vor dem Holztor am weißen Eckhaus schließt eine flache Hoframpe den verbleibenden Höhenunterschied. Geprüft: 24 Höhenproben an den vier Zufahrten, beide Rampenenden und beide Kamerastandorte in zwei Bildschirmformaten.

## 1.08 · Balkonhaus und Fensterband-Haus an der Hauptstraße

- Grundlage: [Straßenblick auf die beiden Häuser, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15834%2C9.85559&heading=7&pitch=7), LGL DOP20, DGM und LoD2-Gebäude `DEBW_001000c21zP` und `DEBW_001000c21zR`. Die Fassadendetails orientieren sich an der sichtbaren Straßenseite; Maße, verdeckte Partien, Modulzahl und Bepflanzung sind rekonstruiert.
- Das Balkonhaus hat eine ausgesparte, etwa einen Meter tiefe Loggia mit Rückwand, Bodenplatte, Handlauf, dunklen Brüstungsbrettern und hellen Rollläden. Gegenüber dem Gehweg liegen gepflasterte Auffahrt, eingefasster Vorgartenrasen und eine kleinteilige Hecke. Am westlich benachbarten Fensterband-Haus sind die zwei dunklen Glasbänder über die Ecke geführt; Dachziegel und Solarmodule sind separat modelliert.
- Geprüft: 21 echte Wandöffnungen, 298 Rollladenlamellen, 1.588 Dachziegel, 15 Solarmodule, Rücksprung der Loggia und zwei Ansichten im Hoch- und Querformat.

### 1.09 · Südliche Dachzeile Hauptstraße

Unmittelbar gegenüber vom Balkonhaus: LoD2-Gebäude DEBW_001000c21vK und DEBW_001000c21vP. Vier originalgetreu verortete Dachflächen mit 3.129 reliefierten 3D-Ziegeln, getrennten Firstkappen, offenen geformten Zinkrinnen und Fallrohren. Hinter den Gebäuden durchgehende Geländeauflagen für Garten und hellen Hofstreifen, dazu zwei kleinteilige Hecken. Dachformen/-höhen nach LoD2, Lage der Bodenzonen und Farbunterschiede visuell nach LGL DOP20 (Datenquelle: LGL, www.lgl-bw.de, dl-de/by-2-0). Ziegelmaße, Verblechung und genaue Heckenhöhen sind modelliert, nicht vermessen. Straßenfassaden bleiben ohne neue Details, bis sie sich im Straßenpanorama sicher zuordnen lassen. Prüfung: vier Dachhöhen, zwei Geländeauflagen, je zwei Kameraansichten am Desktop und auf dem Handy, Regressionen aus 1.07 und 1.08.

### 1.10 · Fußweganschlüsse Hauptstraße West

[Street View Hauptstraße 16, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15834%2C9.85559&heading=290&pitch=-6): schmaler, fast bündiger Streifen aus Kleinpflaster beidseitig, größere befestigte Zufahrten und Gussabläufe, keine Mittellinie in diesem westlichen Abschnitt. Das durchgängige Pflasterbett schließt exakt an die beiden alten 1.07-Gehwegrippen an, läuft weitere je 52 m der Hauptstraße nach Westen und wird an der Straßenkante flacher. Sechs Hofaufweitungen und zwei Gussroste sind modelliert; Zielpunkte, Breiten und Einzelmaße sind aus den Ansichten geschätzt, nicht vermessen. 3.914 modellierte Pflastersteine, 136 Geometriesonden auf den durchlaufenden Belägen sowie Prüfung der beiden Anschlüsse und Kameras, Regressionen 1.07/1.09.

### 1.11 · Rundbogentür und Nachbarfassade Hauptstraße

[Street View Hauptstraße 16, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15834%2C9.85559&heading=218&pitch=6), mit Schwenk nach links für das Eingangshaus. Osthälfte DEBW_001000c21vK mit fünf Straßenfenstern, zwei Kellerfenstern, heller Tür mit bogenförmigem Glaseinsatz und diagonalen Sprossen, Wandlaterne und vier breiten Podeststufen. Westhälfte DEBW_001000c21vP mit dunklen Rahmen, teilweise abgesenkten Rollläden und ziegelrotem Sockel; junger Laubbaum und befestigte Vorplätze. 13 tatsächliche Öffnungen mit eigenen Laibungen, 3.685 modellierte Blätter. Dachziegelton anhand der Straßenansicht von hellrot zu verwittertem Braun korrigiert, Dachform und Höhe unverändert. Gebäudeecken aus LoD2, Öffnungen und Stufenproportionen aus der Perspektive geschätzt, keine Fassadenfotos als Textur. Nicht sichtbare Hausseiten bleiben LoD2.

### 1.12 · Verglastes Treppenhaus und Doppelgarage

[Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15845%2C9.85521&heading=216&pitch=6) zeigt die Straßenfront mit vorspringendem Treppenhaus, regelmäßig dreigeteilter Verglasung, dunklem Vordach, zwei Holztoren im niedrigeren Nachbarbau und bepflanzten Beeten. LGL LoD2 DEBW_001000c21vN (Fassaden 5, 7, 14; alle Dächer neu texturiert) und DEBW_001000c21vM (Fassade 0, Dach 6/7). 13 echte Öffnungen, 12 separat modellierte Treppenhaus-Glasfelder mit einzelnen Pfosten und Vorhangfalten, Eingang und Podest, 46 Torbretter, 720 modellierte Garagendachziegel und Dachluke. Befestigte Zufahrt und Eingangsweg folgen dem Gelände; 251 modellierte Kiesel/Lesesteine, 5.280 Blätter und Blüten in den Beeten. Material- und Fenstermaße aus dem Straßenbild geschätzt. Nicht frontal sichtbare Wandseiten bleiben LGL.

### 1.13 · Weißer Giebel, Gewächshaus und alter Hof

[Straßenpanorama vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15857%2C9.85480&heading=195&pitch=6): beiger Putz, braune Klappläden, niedriges rotes Eingangsdach und großes, teilweise geöffnetes Scheunentor. Seitenschwenk zeigt einen weißen Giebel mit blauem Spitzfenster und kleinem Geländer sowie ein niedriges Gewächshaus im Gartenbereich. LGL LoD2 DEBW_001000c21vE Straßenwand 1/4 und c21vM Giebelseite 3/5. 11 ausgeschnittene Öffnungen, Tor aus einzelnen Brettern, Vordach mit Stützen und Vortreppe, 36 bewegungslos gerahmte transparente Rechteckscheiben plus zwei Dreiecksgläser am Gewächshaus. Gewächshausposition und Maße sind aus den Blickwinkeln rekonstruiert und nicht vermessen; Vegetation in Lage/Farbe angenähert. Keine Fahrzeuge oder Personen aus der Referenz übernommen.

### 1.14 · Westliche Hauptstraße: Fahrbahn, Pflasterkante und Hofzufahrten

Beide Straßenseiten folgen jetzt der Geometrie der tatsächlich gerenderten
Asphaltkante statt einer separat extrapolierten Linie. Das Bett des
Kleinpflasters überlappt den Asphalt um 32 mm im Modell. Der frühere Rand
am Einmündungsanlauf liegt ebenfalls an derselben Kante. Das Randband ist
jetzt 86 statt 52 Meter lang je Seite; vier weitere Vorplatzanschlüsse sind
dreidimensional modelliert. Breiten und Zufahrtsgrenzen bleiben Annäherungen
an [Street View, Hauptstraße 10, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15857%2C9.85480&heading=116&pitch=-11).
Die Millimeterangabe ist eine Überlappung im Modell, keine Vermessung vor Ort.

### 1.15 · Balkonhof nördlich der Hauptstraße

LoD2-Körper DEBW_001000c21zV, Straßenfront und Westgiebel. Die öffentliche
[Straßenaufnahme vom August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15857%2C9.85480&heading=47&pitch=6)
diente als Vorlage für Holzgarage, vorspringenden Balkon, dreiteilige Gaube
und Vorplatz. Öffnungen, Laibungen, Stäbe, Pflanzen, Tonziegel und einzelne Pflastersteine
sind Geometrie, keine aufgeklebten Fotos. Die Hofkante trifft die aus 1.14
weiterverwendete reale Modellkante. Detailmaße und Pflanzenpositionen sind
aus der Straßenansicht geschätzt; sie sind keine Vor-Ort-Vermessung.

### 1.16 · Weißer Eckflügel beim Balkonhof

Erneuert wurden LoD2-Teil c21zU sowie der kleine rote Ziergiebel am Übergang
zum Balkonhof c21zV. Die zwei Fensterbänder des weißen Flügels reichen über
die Hausecke; die unteren Raffstores haben einzelne Lamellen. Modelliert
sind außerdem fünf Dachkollektoren entlang der Dachneigung, anthrazitfarbene
Dachpfannen, Kamin, Fallrohr, gepflasterter Vorplatz und eingefasstes Kiesbeet.
Das rote Hauptdach erhielt seine Ziegeltextur auch jenseits der einzeln
geformten Ziegel. Vorlage:
[Street View Hauptstraße 12, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15845%2C9.85521&heading=352&pitch=7).
Detailmaße sind Rekonstruktionen, keine Vor-Ort-Messungen.

### 1.17 · Alter Hof hinter dem Gewächshaus

Rekonstruiert sind die zusammenhängenden Straßenfronten der LoD2-Teile
c21vG und c21vE. Wohnfenster, Ladenpaare und das kleine Vordach liegen nun
auf dem angrenzenden Wohnteil; die Scheune hat die sichtbare offene obere
Torhälfte, den geschlossenen unteren Flügel und gemauerte Fenstereinfassungen.
Der Hof erhielt einen an die Straßenkante angepassten Belag, eine Betonplatte,
zwei Hofdeckel sowie eine Lattenkiste mit einzelnen Scheiten. Auf dem Wohnteil
folgen 725 zusätzliche Ziegel der LGL-Dachfläche. Grundlage:
[Street View Hauptstraße 10, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15857%2C9.85480&heading=211&pitch=6).
Positionen der Hofdetails sind aus der Aufnahme rekonstruiert; Fahrzeuge
wurden bewusst nicht als dauerhafte Geometrie übernommen.

### 1.18 · Schaugarten am westlichen Ortsrand

Nach der Straßenansicht bei [Hauptstraße 1, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1587959%2C9.8540292&heading=219&pitch=0)
wurden Plattenweg und Kiesbeete, Bretterschuppen mit geformtem Wellblech,
ein weiteres Gewächshaus mit 30 einzelnen Scheiben, geflochtener Sichtschutz,
Maschendraht, Rankbogen, Rundpavillon und die charakteristische Thuja-Reihe
räumlich nachgebaut. Der Weg und der Straßenrand folgen dem vorhandenen
Straßenprofil und Geländemodell. Gartenelemente wurden aus dem Panorama
geschätzt; Fotos, Schrift und wechselnde Gegenstände wurden nicht kopiert.

### 1.19 · Wohnhaus und Garagenzufahrt am Ortsrandgarten

Der sichtbare helle Giebel des LoD2-Teils c21vB und der verglaste, offene
Eingangsbereich sind als Geometrie ergänzt. Die Dachflächen bleiben an den
LGL-Dachkanten; auf der sichtbaren Seite sind über 1.800 einzelne Tonziegel ergänzt. Der Gartenweg führt bis zum Eingang.
Die separate Garage c21vA hat ein dunkles Sektionaltor mit sechs Fenstern,
horizontale Holzschalung und eine 3D-Pflasterzufahrt mit 4.150 Steinen,
Betonstützwand, Hofdeckel und Querrinne. Aufnahmen:
[Wohnhaus hinter dem Garten, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1587959%2C9.8540292&heading=195&pitch=7)
und [Zufahrt, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1587201%2C9.8542817&heading=195&pitch=7).
Verdeckte Fassadenteile bleiben ohne erfundene Einzelheiten, die sichtbaren
Rekonstruktionen sind keine Vor-Ort-Vermessung.

### 1.20 · B30-Überführung am westlichen Ortsausgang

Die zwei in OpenStreetMap getrennt erfassten Brückenachsen tragen jetzt
zwei echte Decks für die B30, mit Widerlagern, Betonschürzen, Trägern, acht
modellierten Pfeilern, Leitplanken, Geländern und Markierungen. Die K7504
verläuft auf der vorhandenen Geländeebene darunter; der Saubach bleibt als
eigener Wasserlauf sichtbar. Die Deckachsen und Anschlüsse wurden aus OSM,
der Geländeanschluss aus dem LGL-Raster übernommen. Am Übergang wurden die
vier Rampen an die Deckkanten angepasst. Ansichten als Bauvorlage:
[unter der Brücke, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1589941%2C9.8534052&heading=295&pitch=6)
und [oben auf der B30, September 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1590961%2C9.8529483&heading=285&pitch=7).
Breiten, Pfeilerlage und Deckhöhe sind eine visuelle Rekonstruktion; aus dem
Modell lässt sich keine reale Durchfahrtshöhe ableiten.

### 1.21 · Weißes Gebäude vor der B30-Brücke

Am LoD2-Gebäude c21ve wurden die sichtbare Straßenfront, sechs tiefe Wandöffnungen
mit einer verglasten Doppeltür, der farbige Fassadenstreifen, Fensterprofile und
Rollladen neu aufgebaut. Der Walm zur Straße folgt der beobachteten Silhouette;
der Einschnitt in die übrigen Dachflächen ist eine angenäherte Rekonstruktion.
Drei Dachfenster sind tatsächlich aus dem Dach geschnitten. 483 Reliefziegel
belegen die Straßenfläche des Dachs, über 1.400 einzelne Pflastersteine die Einfahrt.
Die beiden Laubbäume und die unterbrochene Hecke sind räumliche Geometrie;
die Türzufahrt reicht bis an die rekonstruierte K7504-Kante. Vorlage:
[Street View K7504, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1589941%2C9.8534052&heading=220&pitch=4).
Zwei rückwärtige Modulfelder sind nach dem DOP20 angenähert. Oberflächen wurden nachgebaut, nicht als Straßenfoto aufgebracht.

### 1.22 · Holzscheune und T-Einmündung An der Schnellstraße

Die Straßenfront und der Westgiebel der Holzscheune c21vC wurden nach der
[Straßenansicht am Ortsrand, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1589135%2C9.8536543&heading=192&pitch=7)
nachgebaut: 298 einzeln geformte verwitterte Bretter, Traufrohr, zwei
Wagenräder und Nadelbäume. Die beiden LGL-Dachflächen blieben georeferenziert;
ergänzt sind 1.484 modellierte Tonziegel und die
[rückseitig beobachtete Solaranlage](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1586543%2C9.8534758&heading=113&pitch=7)
auf einem geformten Wellblechstreifen; die Modulzahl ist angenähert.
Hauptstraße und An der Schnellstraße treffen in einer zusammenhängenden
Asphaltfläche zusammen. Der Gehweg folgt dem gerundeten Bord; zwei
Kanaldeckel und der Leuchtenmast setzen sichtbare Orientierungspunkte.

### 1.23 · Metallhalle an der Schnellstraße

Beim LoD2-Gebäude ic3kH wurden die sichtbaren Metallflächen mit stehenden
Fugen, zwei vertiefte Sektionaltore mit jeweils sieben einzelnen Elementen
und das leicht geneigte Pultdach mit 62 geformten Falzen ergänzt. Der
Vorplatz aus 1.672 Einzelsteinen schließt über einen abgesenkten Bord an
die Straße an. Gehweg und Bord setzen die Geometrie der 1.22-Einmündung
bis zur Halle fort; die sichtbare Pflanzgruppe ist räumlich nachgebaut.
Vorlage war die [Straßenansicht An der Schnellstraße, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1586543%2C9.8534758&heading=192&pitch=7).
Dach- und Wandgrundform folgen LoD2; Öffnungsmaße und Pflanzen sind
rekonstruiert, nicht vermessen.

## 2.15 · Östlicher Abzweig der Äpfinger Straße

Die Texturgeometrie setzt bei x=602 m direkt an 2.14 an und folgt
denselben Geländedreiecken. Hauptstraße, schmale südliche Zufahrt und
separater Fußweg werden auch im Fotomodus gerendert. Die Zufahrt mündet
nur am kartierten Anschluss in die Hauptstraße; dahinter bleibt der
Grünkeil erhalten. Aufweitungen und Gartenweg sind nach dem amtlichen
DOP20 gesetzt. Ränder unter Baumkronen sind angenähert; keine neuen
Fassadenöffnungen aus dem Luftbild abgeleitet.

## 2.16 · Walmdach und Nebengebäude hinter dem östlichen Gehölzsaum

Das amtliche DOP20 zeigt ein graues Walmdach mit hellem Dachaufsatz und
zwei anschließende braungraue Nebengebäudedächer. Die acht Dachflächen
folgen LoD2, mit getrennten Materialoberflächen, einem modellierten
Dachaufsatz unbekannter Funktion und einem durchgehenden Dachabschluss.
Die Ansicht von August 2023 an der [L266](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.152981,9.8644367&heading=182&pitch=7)
zeigt dort einen dichten mehrstämmigen Gehölzsaum. Pflanzenformen und
genaue Höhen sind Annäherungen. Verdeckte Fenster und Türen wurden nicht
ergänzt.

## 2.17 · Beiger Giebel an der Äpfinger Straße

[Giebel und Straßenfassade, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.152964,9.8657735&heading=102&pitch=2).
Der verputzte LoD2-Baukörper hat zwei ausgeschnittene Giebelfenster, drei
schmale Fenster unterm Traufrand und zwei Öffnungen unten an der Straße.
Rollladen, Laibungen und Fensterbänke sind räumlich ausgeführt. Genaue
Öffnungsmaße und Materialfarben sind visuell angenähert. Der Straßenbelag
setzt am östlichen Abschnitt an und wurde am schmalen Giebelabschnitt mit
dem DOP20 abgeglichen; Kleinsteinpflaster liegt außerhalb der Fahrbahn.

## 2.18 · Graues Nachbarhaus mit Schleppgaube

Die [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1528948,9.8661621&heading=315&pitch=6)
zeigt eine breite Schleppgaube mit drei Fenstern, darunter drei geschlossene
Rollläden und ein liegendes Kellerfenster. Das LoD2-Straßendach wurde
unter der Gaube geöffnet und die Traufe neu modelliert; der LoD2-First
bleibt erhalten. Blechwangen, Falze, Sparrenköpfe, Rinne und Fallrohr
sind Geometrie. Pflaster und einzelne Randsteine folgen der Kurve.
Öffnungsmaße und Traufhöhe sind rekonstruiert, nicht vermessen.

## 2.19 · Einmündung Grotteweg

Die abgerundete Pflasterecke, der gegenüberliegende Saum und die
Entwässerung folgen der [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1528639,9.8662891&heading=352&pitch=-4)
und dem amtlichen DOP20. Der Grotteweg schließt an seinem gemeinsamen
Knoten an die Äpfinger Straße an. Der sichtbare Einlauf hat eine echte
Aussparung und elf getrennte Gitterstäbe neben dem runden Schachtdeckel.
Die genauen Einbaupositionen sind visuell angenähert. Keine parkenden
Fahrzeuge oder Straßenmarkierungen aus dem Foto übernommen.

## 2.20 · Holzgiebel am Grotteweg

Die [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1528639,9.8662891&heading=17&pitch=7)
zeigt dunkle senkrechte Bretter und zwei schmale obere Fenster, weißen
Putz unten, zwei unterschiedlich gefärbte Ziegeldachabschnitte,
geneigtes Dachglas, zwei Kamine, einen Lattenzaun und geschnittenen
Bewuchs. Die Bretter sind einzelne Geometrien und unterbrechen sich
an den Fensteröffnungen. Die Dachkonturen stammen aus LoD2; Öffnungsmaße,
Dachglas-Aufteilung und genaue Zubehörpositionen sind angenähert.
Für das Dachglas ist aus dem Panorama keine Nutzung bestimmt worden.

## 2.21 · Garagenhaus in der Kurve

Die [Ostansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1527665,9.86651&heading=7&pitch=7)
und die [Schrägansicht von der Einmündung](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1528639,9.8662891&heading=17&pitch=7)
zeigen olivgrauen Putz entlang der Straße, einen helleren Giebel, ein
breites dunkles Garagentor, eine Stabantenne und eine helle Schüssel.
Die Torfläche liegt hinter einer echten Öffnung und besteht aus 23
senkrechten Füllungen. Die Vorplatzfläche folgt DOP20 und schneidet
Fahrbahn und Gehweg aus. Verdeckt liegende Details bleiben offen;
Fenster-, Tor- und Antennenmaße sind nicht vermessen.

## 2.22 · Gelbes Giebelhaus an der Kurve

Die [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1527665,9.86651&heading=7&pitch=7)
zeigt drei Rollläden am Giebel, zwei Fenster an der Längsseite, kleine
Sockelöffnungen, ein liegendes Dachfenster und einen Metallzaun mit
Rautenband. Die acht Öffnungen sind geometrisch ausgeschnitten. Zaunstäbe,
Rauten und der Durchgang sind räumlich ausgeführt. Maße der Öffnungen,
genaue Lage des Zauns und die Kiesabgrenzung sind visuell angenähert.

## 2.23 · Backsteinhof und Straßenanschluss hinter der Kurve

Die [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1526516,9.8667174&heading=50&pitch=7)
zeigt den roten Backsteingiebel mit sichtbaren Fachwerkhölzern, den
hell verputzten hinteren Hofteil, graue Tore und einen breiten Kieshof.
Die fünf Dachflächen behalten die LoD2-Geometrie. Balken, Laibungen und
Torbretter sind räumlich ausgeführt; die Ziegeloberfläche ist nach dem
Straßenbild generiert. DOP20 diente als Lagevorlage für Hof, Gehweg und
den Anschluss der L266 an die Bahnhofstraße. Material, Öffnungsmaße
und genaue Hofkanten sind rekonstruiert, nicht vermessen.

## 2.24 · Wohnhof mit Holzläden an der L266

Die [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.152564,9.867393&heading=354&pitch=6)
zeigt zwei unterschiedlich gefärbte Holztore, Fenster mit geöffneten
Holzläden, zwei liegende Dachfenster, ein kleines rotes Vordach, Lattenzaun,
Gabione und hohe Koniferen. Die sieben sichtbaren Fassadenöffnungen und
beide Dachfenster sind ausgeschnitten und vertieft. Die vermessene LoD2-
Dachkontur bleibt; genaue Öffnungsmaße, Zubehör, Pflanzen und Zaunführung
sind visuell rekonstruiert. Die Rückseite wird nicht als vollständig
fotografisch überprüft dargestellt.

## 2.25 · Solarscheune und Dürnachweg

Die [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1525323,9.8678043&heading=354&pitch=6)
und DOP20 zeigen eindeutig zwei getrennte Felder auf dem ziegelroten
Straßendach. Die Anordnung aus 112 gerahmten Modulmodellen ist aus dem
Bild angenähert, keine Anlageninventur. Die Hallenfront erhält
senkrechte Verschalung, echte Lüftungsöffnungen, Holztore und
Fensterlaibungen; Teile der unteren Front sind im Foto verdeckt.
Der geschotterte Vorplatz, die separate gepflasterte Zufahrt und der
durchgehende Anschluss des Dürnachwegs folgen der sichtbaren Lage.
Keine Fahrzeuge auf dem Hof als permanenter Bestandteil übernommen.

## 2.26 · Gegenhof südlich der L266

Die [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1525323,9.8678043&heading=180&pitch=6)
zeigt einen roten Backsteingiebel mit vier Öffnungen und einem hellen
Konsolband, ein weißes Wohnhaus mit drei Dachfenstern, Eingangstreppe
und Geländern sowie eine niedrige Betonfassung vor dem Backsteinbau.
Dachkonturen stammen aus LoD2, die Hoffläche aus DOP20. Öffnungsmaße,
Zubehör und die genaue Betonabgrenzung sind visuell angenähert; der
Betonfassung wird keine Funktion zugeschrieben.

## 2.27 · Weißer Fenstergiebel und Abzweig zur Maselheimer Straße

Die [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.1524772,9.8683799&heading=345&pitch=6)
zeigt elf hohe Giebelfenster, zwei Sockelöffnungen, helle Steineinfassungen,
einen niedrigen Jägerzaun und ein Gewächshaus. Öffnungen und Laibungen
sind echte Geometrie, Scheiben des Gewächshauses liegen einzeln in einem
Rahmen. Lage und ungefähre Form von Zufahrt, Garten und Gehweg folgen
DOP20; der Asphaltknoten verbindet Äpfinger, Baltringer und Maselheimer
Straße. Das vorübergehende Werbeplakat ist nicht Bestandteil des Modells.

## 2.28 · Baltringer Straße bis zur Brückenzufahrt

Das DOP20-Luftbild des LGL zeigt den Straßenbogen, den hellen Hof, die Grünfläche
am östlichen Anbau und den hellen Randstreifen auf der Gegenseite. Die sieben
Dachflächen und die Lage der fünf Baukörper stammen aus LoD2, mit getrennten
Dachflächen, räumlichen Traufen und First. Gegenseitig verdeckte Anschlusswände
sind nicht doppelt modelliert. Die Fassadenöffnungen sind aus den verfügbaren
Aufnahmen an dieser Stelle nicht zuverlässig erkennbar und wurden nicht ergänzt.
Fahrbahn und Vorplätze folgen demselben Geländemesh; die neue Fahrbahn beginnt
außerhalb des schon modellierten Abzweigs. Die Brücke selbst blieb unverändert.

## 2.29 · Sulmingen am Rand des Ortsmodells: Weißer Giebel und Dürnachbrücke

[Street View, August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15268,9.86899&heading=140&pitch=6):
zwei übereinanderliegende Kreuzfenster, Lüftung, dunkles Sektionaltor und
eine schlanke Straßenlaterne. Das Satteldach ersetzt das flache LoD2-Ersatzdach;
die Dachneigung ist anhand der Aufnahme angenähert. Der niedrige Nachbargiebel
hat zwei tatsächlich ausgeschnittene Fenster und ein Gitter vor dem oberen.
Am Übergang über die Dürnach teilen sich Brücke und Straßen die Querschnitte.
Gehwege, Bordkanten und Gittergeländer sind räumlich gebaut. Längen, Höhen und
Abstände der Geländer sind angenähert; Schrift, Fahrzeuge und Pflanzenkästen
sind nicht als historischer oder dauerhafter Bestand rekonstruiert.

## 2.30 · Sulminger Brückenkopf und flüssigere Darstellung

Die [Straßenansicht von August 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=48.15299,9.86939&heading=65&pitch=6)
zeigt den hellen Sockel mit Segmentbogenfenster, dunkle Holzschalung, Lüftung,
Laterne und Wegweiser. Die Dachformen und Grundrisse sind LoD2, Öffnungen und
Bretter sind 3D-Geometrie. Die beiden Gehwege übernehmen die vorhandenen
Brückenquerschnitte; die Bordsteine sind mit dem Geländemesh verbunden.
Entfernungszahlen auf dem Wegweiser wurden nicht geschätzt.

Der Modus **Grafik: Flüssig** zeigt zuerst eine einfache 3D-Übersicht.
In der Vogelperspektive ersetzen zwei zusammengefasste Gebäudemeshes die
Einzelmodelle. Am Boden bleiben die Details sichtbar, der ferne Bereich ist
begrenzt; dynamische Schatten werden im flüssigen Modus ausgelassen.
Im Stillstand werden weniger Frames gezeichnet. **Grafik: Detail** in
den Optionen stellt weite Sicht, dynamische Schatten und die höhere Auflösung wieder her.

## 2.31 · Schnellerer Start ohne Änderung am Flussmodell

Die Uferberechnung durchsucht zunächst die passenden Segmente entlang der
Dürnach und fällt außerhalb des Suchradius auf die vollständige Suche zurück.
Im Vergleich blieben Positionsdaten und Geometrie unverändert. Der Grafikmodus
schaltet das dynamische Sonnenlicht und die Schattenberechnung gemeinsam um.

Die Startanzeige bleibt auch bei geschlossenem Menü sichtbar. Während des
Aufbaus sind Flugmodus, Straßenhöhe und Minikarte gesperrt; Fehler werden
außerhalb des Menüs mit einem Knopf zum Neuladen angezeigt. Das Menü ist auf
kleinen Bildschirmen scrollbar. Die Touch-Sticks müssen ihre Bildschirmposition
nicht bei jedem Bewegungsereignis neu berechnen. In der leichten Übersicht
bleiben die B30-Fahrbahndecks, die Sulminger Brücke und vorhandene OSM-Häuser
erhalten. Die maximale Sichtweite passt sich in der Übersicht dem Zoom an.

Die Straßenperspektive des flüssigen Modus fasst feste Bauteile mit gleichem
Material in 20-m-Zellen zusammen. Bauminstanzen werden in 128-m-Kacheln
angeordnet. In der Sichtfeldprüfung am Kirchhof ging die Zahl der zur
Darstellung eingereichten Objekte von 16.258 auf 2.529 zurück. Das ist
keine Aussage über die Bildrate auf einem bestimmten Gerät.
Siehe [Astra-Prüfprotokoll](ASTRA-PRUEFPROTOKOLL.md).

## 2.32 · Nachladen und Sichtfeld am Fluss

Das detaillierte Dürnach-Ufer bleibt vollständig modelliert, wird im
flüssigen Modus jedoch abschnittsweise gerendert. Auf Touch-Geräten folgen
weiter entfernte Nah-Luftbilder erst bei Annäherung. Der Sulminger
Brückenkopf wurde an Einmündung, Gehwegen, Geländer und Dachanschluss
korrigiert. Siehe [Messungen und Geometrieprüfung](LEISTUNG-232.md).

## 2.33 · Sichtbarkeit hinter Gebäuden, Ortssuche im Menü

Im flüssigen Modus entfallen nicht sichtbare Gruppen hinter nahen,
undurchsichtigen Gebäudeflächen. Öffnungen werden berücksichtigt. Die
Originalgeometrie bleibt erhalten. Das Menü enthält eine lokale Suche
nach Straßen und Motiven. Siehe [Messprotokoll](LEISTUNG-233.md).
