# Ideen: Nachhilfe Klasse 5 Sachsen — Deutsch & Englisch

Konzept, noch nichts gebaut. Fächer in der **gewohnten Struktur**: Fach-Hub → Themenseiten, je Seite nach Bedarf Rule-Cards, Lernkartei (Flashcards), Quiz, Übungen mit Schritt-für-Schritt-Explainer, Tipp-/Ergebnis-Hamster.

Quellenbasis: Lehrpläne Oberschule Sachsen (schulportal.sachsen.de), Stoffverteilungspläne Klett *deutsch.kombi/deutsch.kompetent* und *Green Line 1*. Inhalte Klasse 5 sind bundeslandübergreifend sehr ähnlich; unten der Kern.

---

## Bausteine, die wir pro Thema haben

Spiegelt die bestehenden Mathe/Chemie-Muster:

| Baustein | Entspricht | Wofür bei Sprachen |
|---|---|---|
| **Rule-Card** (`data/<thema>.js`) | mathe-grundlagen Regelkarten | Regel kurz: Groß/klein, Zeitform, `can`-Bildung … |
| **Lernkartei** (`.card-stack` in Sidebar) | bindungsarten Flashcards | Vokabeln, Wortarten-Beispiele, Signalwörter |
| **Quiz** (`data/quiz-<thema>.js`) | quiz-periodensystem | Multiple-Choice mit Hinweis + Rückmeldung |
| **Übungen** (`data/uebungen-<thema>.js`) | uebungen-grundlagen | Aufgabe → Lösung in Schritten + Explainer |
| **Explainer** (`js/explain/<id>.js`) | oktettregel / formel-umstellen | Satzbau einfärben, Verb umstellen, Konjugation aufbauen |

Wichtig technisch (nicht vergessen beim Bauen): **kein KaTeX nötig** für Sprachen → `MathTex` entfällt, KaTeX-Stylesheet/-Script weglassen. Der Explainer-Werkzeugkasten `D` ist aktuell mathe/chemie-lastig (`makeAtom`, `miniTable`, `\frac`). Für Sprachen brauchen wir textfreundliche Helfer (farbige Wort-/Satzglied-Chips, Pfeil zum Umstellen, Tabellenzeile einblenden) — das wäre eine **Erweiterung von `explainer.js`**, kein 1:1-Spiegel. Erst klären, bevor Explainer-Seiten kommen.

---

## DEUTSCH

Fach-Hub `html/deutsch.html` (Muster `mathe.html`), Akzent eigene Farbe (`--c-deutsch`, z. B. `--amber` oder `--orange` — noch festzulegen). Verlinkt die Themenseiten als `.choice`-Karten.

### 1. Wortarten — `html/deutsch-wortarten.html`
Kerninhalt Kl. 5: Nomen (konkret/abstrakt, Genus/Numerus/Kasus), Verben (Grundform/Personalform), Adjektive (Steigerung), Artikel, Pronomen, Präpositionen.

- **Rule-Cards:** je Wortart eine Karte — Erkennungsmerkmal + „Probe" (z. B. Nomen: Artikel davor setzbar).
- **Lernkartei:** Beispielwort → Wortart (umdrehen).
- **Quiz:** „Welche Wortart ist *schnell*?", Satz mit markiertem Wort.
- **Übung:** Satz, alle Nomen/Verben farbig markieren (Lösung in Schritten).
- **Explainer-Idee:** Satz steht da, nacheinander werden Wortarten eingefärbt (Nomen blau, Verb rot …) mit kurzer Begründung pro Wort.

### 2. Satzglieder & Satzbau — `html/deutsch-satzglieder.html`
Subjekt, Prädikat, Objekte (Akkusativ/Dativ), Umstandsbestimmungen; Satzarten (Aussage/Frage/Aufforderung); Umstellprobe.

- **Rule-Cards:** Subjekt (Wer/Was?), Prädikat (Was tut?), Objekt-Fragen.
- **Quiz:** „Was ist das Subjekt in …?"
- **Übung:** Satzglieder bestimmen per Umstellprobe, Schritt für Schritt.
- **Explainer-Idee (stark):** Satzglieder als farbige Blöcke, **Umstellprobe animiert** — Blöcke tauschen Position, Satz bleibt gültig. Das zeigt „zusammengehörig".

### 3. Zeitformen des Verbs — `html/deutsch-zeitformen.html`
Präsens, Präteritum, Perfekt, Futur I; regelmäßig/unregelmäßig; Signalwörter.

- **Rule-Cards:** je Zeitform Bildung + Beispiel + Signalwörter.
- **Lernkartei:** Infinitiv → Präteritum/Perfekt (unregelmäßige Verben: *gehen–ging–gegangen*).
- **Quiz:** richtige Form einsetzen.
- **Übung:** Satz in andere Zeit umschreiben.

### 4. Rechtschreibung — `html/deutsch-rechtschreibung.html`
Groß-/Kleinschreibung, *das/dass*, s/ss/ß, Dehnung/Schärfung, gleich/ähnlich klingende Laute (ä/e, ei/ai), Silbentrennung.

- **Rule-Cards:** je Phänomen eine Merkregel + Probe (*dass* → ersetzbar durch *dieses/welches*? → dann *das*).
- **Quiz:** Lückenwort, richtige Schreibung wählen.
- **Übung:** Satz korrigieren, Fehler finden.
- **Sortier-Übung (DnD, 3 Zonen):** lange Vokale nach Kennzeichnung ordnen — ohne Kennzeichnung / Dehnungs-h / Doppelvokal (aa, ee, oo). Vorlagentext (z. B. kurzer Lesetext) laut lesen, dann Wörter einsortieren → **Audio/Vorlese**-Aufhänger möglich.
- **Explainer-Idee:** *das/dass*-Entscheidungsbaum: Frage → Pfeil → Antwort → richtige Schreibung leuchtet auf.

### 5. Texte schreiben & verstehen — `html/deutsch-texte.html`
Erzählen (Erlebnis/Fantasie, Spannungsbogen), Beschreiben (Gegenstand/Tier/Vorgang), Berichten (W-Fragen); **Briefe schreiben** (Aufbau, Anrede, Gruß); Märchen/Sagen/Fabeln; Lesestrategien, Wörterbuch nutzen.

- **Rule-Cards:** Aufbau Erzählung, W-Fragen beim Bericht, Brief-Bausteine, Merkmale Märchen.
- **Lernkartei:** Merkmale-Karten (Märchen vs. Sage vs. Fabel).
- **Quiz:** „Welches Merkmal gehört zum Märchen?", Reihenfolge Spannungsbogen, Brief-Teile ordnen.
- Eher Lese-/Theorie-Seite, weniger Rechen-Übung.

### 6. Die vier Fälle (Kasus) — `html/deutsch-faelle.html`
Bei übungskönig ein eigenes großes Übungsthema. Nominativ/Genitiv/Dativ/Akkusativ, Bestimmung über die Fragen (Wer/Was? · Wessen? · Wem? · Wen/Was?).

- **Rule-Cards:** je Fall die Frage + Beispiel im Satz.
- **Lernkartei:** Fall → Frage (umdrehen).
- **Quiz:** „In welchem Fall steht *dem Hund*?"
- **Übung (stark):** Satz, Fall des markierten Nomens bestimmen — Lösung über die Frageprobe Schritt für Schritt.
- **Explainer-Idee:** Frage einblenden → passendes Satzglied leuchtet → Fall erscheint. (Nutzt denselben Satzblock-Baustein wie Satzglieder.)

### 7. Plural (Mehrzahl) — `html/deutsch-plural.html`
Pluralbildung der Nomen: Endungen -e / -er / -en / -s / keine, mit/ohne Umlaut. Dazu der Sonderfall **Nomen mit zwei Pluralformen je Bedeutung**.

- **Rule-Cards:** die Endungs-Typen mit Beispielen; Umlaut-Regel.
- **Lernkartei:** Singular → Plural (Körperteile, Alltagswörter).
- **Sortierspiel (DnD, s. u.):** Wörter nach Plural-Regel in Zonen ziehen — direkt aus der Heft-Vorlage (Umlaut +er / +e / ohne Endung · kein Umlaut +e / ohne Endung).
- **Nomen mit zwei Pluralformen** — eigene kleine Übung, Bedeutung → richtige Form:
  - Mutter → *Mütter* (Verwandte) / *Muttern* (Schraubenteil)
  - Strauß → *Strauße* (Vogel) / *Sträuße* (Blumen)
  - Bank → *Banken* (Geldhaus) / *Bänke* (Möbel)
  - Wort → *Worte* (Ausspruch) / *Wörter* (Sprachbausteine)
  - Band → *Bande* (Fessel) / *Bände* (Bücher)
  - Zeigt: Plural ist nicht beliebig, die Bedeutung entscheidet.

### 8. Gegensätze & Wortschatz — `html/deutsch-gegensaetze.html`
Antonyme (Gegenteil finden) als Wortschatz- und Rechtschreibtraining. Vorlage: böse–lieb, Sonne–Regen, sauer–süß, hoch–tief, schnell–langsam, geben–nehmen, voll–leer, senkrecht–waagerecht …

- **Rule-Cards:** knapp, was ein Gegensatz ist + Beispiele (eher Wortschatz- als Regelseite).
- **Gegensatz-Memory/Matching (Spiel):** Paare aufdecken/verbinden (böse ↔ lieb). Nutzt den Memory-Baustein.
- **Gap-Fill (Spiel):** Gegenteil mit Buchstaben-Lücke ergänzen (`l__b`, `s__ß`) — Antonym *und* Rechtschreibung, selbstkontrollierend.
- **Quiz:** „Was ist das Gegenteil von *breit*?"

### 9. Wortfamilien — `html/deutsch-wortfamilien.html`
*Schlagwort, noch nicht ausgearbeitet.* Wörter mit gemeinsamem Wortstamm (fahr- → fahren, Fahrt, Fahrer, Fahrrad). Abgrenzung zum **Wortfeld** (gleiches Thema, anderer Stamm). Nutzen: Rechtschreibung (Stammschreibung) + Wortschatz.

---

## ENGLISCH

Fach-Hub `html/englisch.html`, eigener Akzent (`--c-englisch`, z. B. `--red` oder `--cyan`). Zweisprachig sparsam: Erklärungen deutsch, Beispiele englisch.

### 1. Grammar — `html/englisch-grammar.html` (ggf. später aufteilen)
Kern Kl. 5 (Green Line 1): **to be / have got**, **Simple Present** (+ 3rd person -s), **Present Progressive** (-ing), **Plural** (-s/-es/irregular), **a/an/the**, **this/that/these/those**, **Possessive** (my/your… + Genitiv 's), **can/can't**, **Imperative**, **question words** + Wortstellung (SVO), **some/any**, **there is/there are**, Präpositionen (in/on/under/at).

- **Rule-Cards:** je Struktur eine Karte — Bildung + Signalwörter + Beispielsatz.
  - *Simple Present*: „He play**s**." + Merkregel „he/she/it → **s** muss mit."
  - *Present Progressive*: am/is/are + -ing, Signalwörter *now, look!, at the moment*.
- **Lernkartei:** irregular verbs (go–went), Plural-Ausnahmen (child–children).
- **Quiz:** richtige Form wählen; Simple Present vs. Progressive unterscheiden (Signalwort gibt Hinweis).
- **Übung — Gap-Fill:** Infinitiv vorgegeben, richtige Form tippen. Deckt Schreib-Sonderfälle ab: *watch→watches, go→goes, have→has*.
- **Übung — Error spotting (Baustein, fächerübergreifend):** fehlerhaften Satz zeigen, Fehler finden + korrigieren. Kern „Is there an s?": *Eric like* → likes · *Paul and Mike eats* → eat (Pluralsubjekt) · *Where do Simon buys* → does Simon buy · *Sally haves* → has. Schult die Entscheidung **-s / do-does / nichts**. Gleicher Typ wie „Satz korrigieren" bei Deutsch-Rechtschreibung.
- **Explainer-Idee:** he/she/it-**s**: Pronomen leuchtet, Verb bekommt animiert das **-s** angehängt. Oder Wortstellungs-Blöcke (Subject–Verb–Object) wie bei den deutschen Satzgliedern — **gleicher Baustein für beide Fächer**.

### 2. Plural (nouns) — `html/englisch-plural.html`
Eigene Seite (wie im Heft ein großes Kl.-5-Thema), zwei Aspekte: **Bildung** und **Aussprache**.

- **Bildung:** regelmäßig +s · +es nach s/x/ch/sh (box→boxes, brush→brushes, dress→dresses) · y→ies · irregular (child→children, man→men).
  - **Rule-Cards:** die vier Bildungsregeln + irregular-Liste.
  - **Lernkartei:** Singular → Plural, inkl. irregulars.
  - **Gap-Fill (Spiel):** Singular steht, Plural tippen — selbstkontrollierend, Fokus -s vs. -es.
- **Aussprache** der Endung: **/s/** (nach p,t,k,f) · **/z/** (nach Vokal/stimmhaft) · **/ɪz/** (nach Zischlaut: s, z, ch, sh, ge, ce).
  - **Sortier-DnD (3 Zonen /s/ · /z/ · /ɪz/):** Wörter einsortieren — **Audio** zum Vorsprechen passt ideal (books, buses, dogs …). Derselbe Sortier-Baustein wie Deutsch-Plural/-Dehnung.
- **Quiz:** richtige Pluralform wählen; „Welche Endung klingt wie /ɪz/?"

### 3. Vocabulary / Wortfelder — `html/englisch-vokabeln.html`
Themenfelder Kl. 5: numbers, colours, days/months, family, school things, pets/animals, home/rooms, food, free time, body. Uhrzeit, Datum.

- **Lernkartei (Herzstück):** EN ↔ DE, Karte umdrehen. Pro Wortfeld ein Stapel (Farbe über `--accent`).
- **Quiz:** Bild/Wort-Zuordnung, „What's the English word for *Katze*?"
- **Übung:** Lückentext mit Wortfeld, Satz übersetzen.
- **Audio:** über GH Pages möglich → Aussprache pro Vokabel (Play-Knopf), optional Hör-Zuordnung.

### 4. Everyday English / Phrases — `html/englisch-phrasen.html`
Classroom phrases, sich vorstellen (name/age/where from), Uhrzeit sagen, höflich fragen (Can I …? / Have you got …?).

- **Rule-Cards:** Situationsphrase + wann man sie nutzt.
- **Lernkartei:** Phrase EN → Bedeutung/Situation.
- **Quiz:** „Wie fragst du nach der Uhrzeit?", passende Antwort wählen.

---

## Spielähnliche Elemente (Klasse 5)

> **Läuft in echt über eine URL (HTTP), nicht `file://`.** Damit sind `localStorage` (echter Origin, zuverlässig), `fetch`, **Audio** und ggf. Build/Backend möglich. Die alte `file://`-Fessel aus DESIGN.md §1 gilt für den Live-Betrieb nicht mehr — siehe offene Entscheidungen, wie weit „nicht statisch" gehen soll. Kein Sound = kein Zwang mehr, nur Design-Wahl.

Reihung nach Aufwand — oben nutzt fast nur Vorhandenes.

### Nutzt bestehende Bausteine fast 1:1
- **Drag-and-Drop-Zuordnung** — den **gibt es schon** (`bindungsarten.html`, drag-and-drop-Quiz). Spiegeln für:
  - Deutsch: Wörter in Wortart-Körbe ziehen · Fall-Karten dem richtigen Fall zuordnen · Satzglieder in Reihenfolge · **Nomen nach Plural-Regel sortieren** (Heft-Vorlage: 5 Zonen Umlaut/Endung, ~20 Chips — bestehendes DnD hat nur 3 Körbe → Datenschema + Zonen-Layout erweitern, Selbstkontrolle automatisch).
  - Englisch: Vokabel zum Bild/Wort · Satzteile in richtige **word order** schieben.
- **Blitz-Quiz / Zeitrunde** — bestehende Quiz-Engine + Countdown je Frage. Schneller = mehr Punkte. Nur Timer + Punktestand ergänzen.
- **Sterne / Streak + Hamster-Belohnung** — Punkte sammeln, bei Serie springt „Prof. Pi" (`D.cheer()` existiert schon). Stimmung wie beim Ergebnis-Hamster (`UI.showResult`). Reiner Zähler in der Sitzung.

### Kleiner neuer Baustein, aber klassisch machbar
- **Satzbau-Puzzle** — Wortkärtchen per Klick/Drag in die richtige Reihenfolge. Deutsch: Umstellprobe; Englisch: SVO + question word order. Verwandt mit dem farbigen Satzblock-Baustein → doppelt verwertbar.
- **Vokabel-Memory** — EN↔DE-Paare aufdecken (CSS-Grid + bisschen JS). Klassisches Kl.-5-Spiel, pro Wortfeld ein Set.
- **Wortsuche / Buchstabensalat** — Vokabeln im Gitter finden. Reines JS, generierbar aus dem Wortfeld.

### Technik-Hinweise
- **Highscore / Fortschritt speichern:** über URL ist `localStorage` zuverlässig → Punkte, Streak, geschaffte Level dauerhaft pro Browser. Serverseitig pro Schüler ginge, falls Backend kommt.
- **Audio jetzt möglich:** damit ist **Hörverstehen** (Deutsch & Englisch) und Vokabel-Aussprache (EN) kein Ausschlusskriterium mehr — eigener Baustein „Hör-Aufgabe" denkbar.
- `prefers-reduced-motion` abschalten beachten (DESIGN §11): Animationen/Timer-Effekte müssen auch ohne Bewegung funktionieren.
- Alles über die vorhandenen Bausteine/Tokens, keine neuen Knopf-Varianten, kein `!important`.

---

## Vorgeschlagene Reihenfolge (Aufwand vs. Nutzen)

1. **Englisch Vokabeln** — reine Lernkartei + Quiz, nutzt bestehende Bausteine fast 1:1, kein neuer Explainer. Schnellster Gewinn.
2. **Deutsch Wortarten** + **Englisch Grammar (Simple Present / to be)** — Rule-Cards + Quiz + einfache Übungen.
3. **Satzglieder / Satzbau-Explainer** — der farbige Satzblock-Baustein, einmal gebaut, trägt Deutsch *und* Englisch (SVO). Hier lohnt die `explainer.js`-Erweiterung.
4. Rechtschreibung, Zeitformen, Texte, Phrasen folgen im selben Muster.

---

## Offene Entscheidungen (vor dem Bauen klären)

- Zielschulart: **Oberschule** oder **Gymnasium**? (Stoff Kl. 5 fast identisch, Tempo/Umfang unterscheidet sich.) — oben neutral gehalten.
- Akzentfarben für `--c-deutsch` / `--c-englisch` festlegen (DESIGN.md §4/§5, nur Tokens).
- Explainer für Sprachen: Werkzeugkasten `D` um Text-Helfer erweitern — ja/nein? Betrifft `js/explainer.js` (Fremdmodul? → prüfen). Bis dahin Sprachseiten **ohne** Schritt-Explainer, nur Rule-Cards/Quiz/Übungen.
- `home.html` existiert laut Repo nicht — brauchen Deutsch/Englisch einen gemeinsamen Einstieg neben Mathe/Chemie, oder je Fach ein Hub verlinkt von wo?
- **Hosting-Stand:** aktuell **GitHub Pages** (statisch) → `localStorage`/`fetch`/Audio ja, aber **kein Backend** → Speichern nur lokal pro Browser, kein Login/kein geräteübergreifender Fortschritt. **Mehrschüler-Tracking erst mit eigenem Host (Phase 2).** Vanilla-JS bleibt, Build/Framework nicht nötig. DESIGN.md §1 + Memory stehen noch auf `file://` → bei Gelegenheit nachziehen.
- **Hörverstehen** war wegen `file://` raus, ist über URL wieder möglich (Audio). Rein ins Konzept oder bewusst weglassen?
