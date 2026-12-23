# Neues Thema

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md).
Beschreibt: Ablauf und Vorlage.
**Inhalte:** siehe Checkliste unten; Aufbau aller Inhaltsdateien: [data.md](data.md#inhalte).

## Ablauf

Eigene Seiten gibt es nicht. Jedes Thema ist eine Themenseite ([Themenseite](topic-page.md)). Braucht ein Thema etwas ganz Eigenes (wie das Periodensystem), wird es ein eigener Hauptteil der Themenseite (Typ im Katalog, Engine mit `MAIN`, Vorbild [Periodensystem](periodic-table.md)), keine eigene HTML-Seite.

1. Modul in `data/catalog.json` eintragen: `id` = `<subject>-<level>-<topic>`, `types`, neu angelegt mit `"draft": true`. Ein Entwurf darf schon in Schüler-Profilen stehen; Schüler sehen ihn erst ohne `draft`.
2. Inhalte nach `data/content/<subject>/<level>/<topic>/<type>.json` (Schemas in [data.md](data.md#inhalte)), jeder Text als `"i18n:<key>"`, die Texte in `i18n/de.json` und `en.json`.
3. Passt keine Engine: neue Engine in `js/engine/` mit `mount(slot, data, ctx)`, eigener CSS-Datei und Gerüst als `<template>` in `html/templates/`; als Panel (`PANEL`) oder als Hauptteil (`MAIN`).
4. Nur Bausteine aus `base.css` und den gemeinsamen Dateien, Farben nur aus `theme.css`. Formeln nach [Formeln](formulas.md), Chemie nach [Chemie-Notation](chemistry.md), Texte nach [Texte und Sprachen](i18n.md).
5. Tipp-Maskottchen mit Tipps zum Thema.
6. Prüfen: `npm test`, dann mit dem Lehrer-Profil öffnen, Konsole ohne Fehler, Breiten aus [Maße, Grenzen, Handy](../DESIGN.md#maße-grenzen-handy), alle Dialoge mit Escape schließbar.
7. Fertig: alle Inhaltsdateien da, `draft` entfernen, Modul in die Profile der Schüler eintragen.
