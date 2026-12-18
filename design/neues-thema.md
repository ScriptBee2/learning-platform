# Neues Thema und eigene Seiten

Teil der Design-Richtlinien. Zuerst den Kern lesen: [DESIGN.md](../DESIGN.md).
Beschreibt: Ablauf und Vorlage.
**Inhalte:** siehe Checkliste unten; Aufbau aller Inhaltsdateien: `docs/architektur.md`, „Inhalte“.

## Vorlage für eigene Seiten

Vorbild ist `html/periodensystem.html`. Pflicht:

```html
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="color-scheme" content="light">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title data-i18n="page.title"></title>
  <link rel="icon" href="../assets/favicon/favicon.svg" type="image/svg+xml">
  <link rel="icon" href="../assets/favicon/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="../assets/favicon/favicon-180.png">
  <link rel="manifest" href="../assets/favicon/site.webmanifest">
  <link rel="stylesheet" href="../lib/katex/katex.min.css">   <!-- nur wenn die Seite Formeln zeigt -->
  <link rel="stylesheet" href="../css/theme.css">
  <link rel="stylesheet" href="../css/base.css">
  <link rel="stylesheet" href="../css/lernfenster.css">      <!-- gemeinsame Teile, die die Seite braucht -->
  <link rel="stylesheet" href="../css/<thema>.css">
</head>
<body class="page page--fit page--thema page--with-sidebar" hidden>   <!-- sichtbar erst nach Profilprüfung -->
  <div class="thema-kopf">
    <div class="nav-buttons">
      <a class="back" href="#"></a>     <!-- Holzschild, Ziel und Bild setzt js/page/custom.js -->
      <a class="home" href="#"></a>
    </div>
    <header class="topbar">
      <div class="topbar__row">
        <h1 class="topbar__title" data-i18n="page.heading"></h1>
        <span class="topbar__hint" data-i18n="page.hint"></span>
      </div>
    </header>
  </div>
  <main>…</main>
  <aside class="sidebar" id="sidebar">…</aside>
  <script type="module" src="../js/<fach>/<thema>.js"></script>   <!-- ruft runCustomPage("<modul-id>", start) -->
</body>
</html>
```

Die untere Leiste baut jede Seite selbst: `baueLeiste(...)` aus `js/page/leiste.js` im Startcode der Seite aufrufen (Vorbild `js/chemie/periodensystem.js`; die Themenseite macht das in `js/page/thema.js`). Ohne den Aufruf hat die Seite am Handy keine Leiste.

Reihenfolge der Stylesheets: KaTeX → `theme.css` → `base.css` → gemeinsame Teile (`seiten.css`, `lernfenster.css`) → Engine- bzw. Seiten-CSS. Klassische Bibliotheken (`lib/katex/katex.min.js`) vor den Modulen ans Ende von `<body>`.

1. Modul in `data/catalog.json` eintragen: `id` = `<fach>-<stufe>-<thema>`, `typen` mit Slot, `sprachen`, neu angelegt mit `"draft": true`. Ein Entwurf darf schon in Schüler-Profilen stehen; Schüler sehen ihn erst ohne `draft`.
2. Inhalte nach `data/content/<fach>/<stufe>/<thema>/<typ>.json` (Schemas in `docs/architektur.md`), jeder Text als `"i18n:<schlüssel>"`, die Texte in `i18n/de.json` und `en.json`.
3. Passt keine Engine: neue Engine in `js/engine/` mit `mount(slot, data, ctx)`, eigener CSS-Datei und Gerüst als `<template>` in `html/vorlagen/`, oder eine eigene Seite (Vorlage oben).
4. Nur Bausteine aus `base.css` und den gemeinsamen Dateien, Farben nur aus `theme.css`. Formeln nach [Formeln](../DESIGN.md#formeln-katex), Chemie nach [Chemie-Notation](../DESIGN.md#chemie-notation).
5. Tipp-Maskottchen mit Tipps zum Thema.
6. Prüfen: `npm test`, dann mit dem Lehrer-Profil öffnen, Konsole ohne Fehler, Breiten aus [Maße, Grenzen, Handy](../DESIGN.md#maße-grenzen-handy), alle Dialoge mit Escape schließbar.
7. Fertig: alle Inhaltsdateien da, `draft` entfernen, Modul in die Profile der Schüler eintragen.
