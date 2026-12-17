# Ortsmodell 2.34: schnellere Szenenvorbereitung

Bei der Bodenanpassung werden nur mögliche überlappende Teilflächen verarbeitet. Für einige große, nicht indizierte Dreiecksflächen werden die Flächennormalen mit identischer Float32-Rundung berechnet. Geometrie, Materialien und Steuerung bleiben erhalten.

Lokaler A/B-Test in Chromium, Hochformat 390 × 780, Touch, WebGL mit SwiftShader und kaltem Seitencache: alle Steuerelemente verfügbar nach 11,25 statt 12,15 s; sichtbare Flugbewegung nach Joystick-Berührung nach 12,94 statt 13,55 s. Zweiter Durchlauf mit Änderung: 11,77 s und 13,47 s. Das sind keine Messungen auf einem physischen Handy.

Der Geometrie-Prüfhash der gesamten Szene war identisch. Am Kirchhof waren alle 304.200 Bildpunkte bei identischer Kamera und denselben Einstellungen gleich. Die Änderung reduziert die Aufbauzeit, nicht die Zahl der angezeigten Dreiecke.
