# Commodore 64 Christmas Album – Web Version

**English** · [Deutsch](#deutsch)

A web port of the C64 Ultimate remake **"Commodore 64 Christmas Album"** by [Run Stop Restored](https://www.youtube.com/@RunStopRestored),
plus the **original 1982 Commodore demo**, as a video in the browser and as a real C64 program.

## Running it

- Open `index.html` in a browser (works straight from disk) or put the folder on any web server, e.g. GitHub Pages.
- No install, no dependencies. Runs in current browsers on desktop, phone and tablet.
- **One file to share:** [`single/c64-christmas-album.html`](single/c64-christmas-album.html) (17.5 MB) contains everything – pictures, music and the 1982 video. Download it and open it.

| Key | Function |
|---|---|
| F1 | Level meters bottom / higher / off |
| F3 / F5 (← / →) | Previous / next song |
| F7 | Help and credits |
| F8 | Own colours per picture / standard C64 colours (approximated) |
| RETURN | 1982 original on / off, at the same scene |

## Contents

| File | What |
|---|---|
| `index.html`, `app.js` | Player (HTML, canvas, no framework) |
| `assets.js` | Pictures and animations of the remake, gzip + Base64 |
| `audio/` | Music of the remake (MP3, from the 48 kHz PCM files) |
| `orig82.mp4` | The 1982 original, recorded in the VICE emulator (picture + SID sound) |
| `original-1982/` | The 1982 original as `.prg` and `.d64` for a real C64 or VICE (`LOAD"*",8,1`, `RUN`) |

## How it was made

The remake only runs on the C64 Ultimate (16 MB REU, Ultimate Audio sampler, own palettes), so this is a port rather than an emulator:
the pictures (`.fpi`, 384×256, 4 bit, column-major) and the effect data (candle flame, stained-glass glow, snowman, sales text,
fireplace) are played 1:1 from the original files, in sync with the music. Snowfall, tree sparkle and the intro are recreated;
the remake's sleigh in song 4 is missing.

The 1982 original is stored inside the remake as a memory image (`orig82.bin`, $0D00–$CFFF). For `original-1982/` it was extracted
together with the remake's start code and patched to run without a C64 Ultimate.

## Copyright

- **Remake** "Commodore 64 Christmas Album" for the C64 Ultimate – pictures, animations, new arrangements and program:
  © Run Stop Restored. All rights reserved. https://www.youtube.com/@RunStopRestored · https://www.patreon.com/RunStopRestored
- **Original** "Commodore 64 Christmas Album" (1982) and the names Commodore and Commodore 64: © Commodore and the respective
  rights holders. Music Wayne Eastwood, screens and sprites H. Rex Boucher, design and programming Stephen Murri.
- Wind sound: BOOM Library (Stormy Weather), licensed through Artlist. Night in Tokyo font: DamienG.
- This repository contains only a web player around these works. It is a non-commercial fan project, not affiliated with or endorsed
  by Commodore, Run Stop Restored or the original authors. Rights holders can request removal at any time via an issue.
  See [COPYRIGHT.md](COPYRIGHT.md).

## Credits

Remake: Run Stop Restored. Original "Commodore 64 Christmas Album" (Commodore, 1982): music Wayne Eastwood, screens and sprites
H. Rex Boucher, design and programming Stephen Murri. Night in Tokyo font by DamienG. Wind: BOOM Library (Stormy Weather), licensed
through Artlist. Non-commercial fan project, not affiliated with Commodore or the original authors.

---

<a id="deutsch"></a>
# Commodore 64 Christmas Album – Web-Version

[English](#commodore-64-christmas-album--web-version) · **Deutsch**

Web-Port des C64-Ultimate-Remakes **„Commodore 64 Christmas Album“** von [Run Stop Restored](https://www.youtube.com/@RunStopRestored),
dazu das **Commodore-Original von 1982** als Video im Browser und als echtes C64-Programm.

## Starten

- `index.html` im Browser öffnen (auch direkt von der Festplatte) oder den Ordner auf einen Webserver legen, z. B. GitHub Pages.
- Keine Installation, keine Abhängigkeiten. Läuft in aktuellen Browsern auf Desktop, Handy und Tablet.
- **Eine Datei zum Weitergeben:** [`single/c64-christmas-album.html`](single/c64-christmas-album.html) (17,5 MB) enthält alles – Bilder, Musik und das 1982-Video. Herunterladen und öffnen.

| Taste | Funktion |
|---|---|
| F1 | Pegelanzeige unten / höher / aus |
| F3 / F5 (← / →) | vorheriges / nächstes Lied |
| F7 | Hilfe und Credits |
| F8 | eigene Farben je Bild / C64-Standardfarben (angenähert) |
| RETURN | 1982-Original an derselben Stelle an / aus |

## Inhalt

| Datei | Was |
|---|---|
| `index.html`, `app.js` | Player (HTML, Canvas, kein Framework) |
| `assets.js` | Bilder und Animationen des Remakes, gzip + Base64 |
| `audio/` | Musik des Remakes (MP3, aus den 48-kHz-PCM-Dateien) |
| `orig82.mp4` | Original von 1982, im Emulator VICE aufgenommen (Bild + SID-Ton) |
| `original-1982/` | Original von 1982 als `.prg` und `.d64` für echten C64 oder VICE (`LOAD"*",8,1`, `RUN`) |

## Wie es gemacht ist

Das Remake läuft nur auf dem C64 Ultimate (16-MB-REU, Ultimate-Audio-Sampler, eigene Paletten), deshalb kein Emulator, sondern ein Port:
Die Bilder (`.fpi`, 384×256, 4 bit, spaltenweise) und die Effekt-Daten (Kerzenflamme, Kirchenfenster-Glühen, Schneemann, Werbetext,
Kaminfeuer) werden 1:1 aus den Originaldateien abgespielt, synchron zur Musik. Schneefall, Baumfunkeln und das Intro sind nachempfunden;
in Lied 4 fehlt der Schlitten des Remakes.

Das 1982-Original steckt im Remake als Speicherabbild (`orig82.bin`, $0D00–$CFFF). Für `original-1982/` wurde es mit dem Startcode des Remakes
herausgelöst und so angepasst, dass es ohne C64 Ultimate läuft.

## Copyright

- **Remake** „Commodore 64 Christmas Album“ für den C64 Ultimate – Bilder, Animationen, neue Arrangements und Programm:
  © Run Stop Restored. Alle Rechte vorbehalten. https://www.youtube.com/@RunStopRestored · https://www.patreon.com/RunStopRestored
- **Original** „Commodore 64 Christmas Album“ (1982) sowie die Namen Commodore und Commodore 64: © Commodore und die jeweiligen
  Rechteinhaber. Musik Wayne Eastwood, Grafik und Sprites H. Rex Boucher, Design und Programmierung Stephen Murri.
- Wind-Sound: BOOM Library (Stormy Weather), lizenziert über Artlist. Font Night in Tokyo: DamienG.
- Dieses Repository enthält nur einen Web-Player um diese Werke. Nicht-kommerzielles Fan-Projekt, nicht verbunden mit oder unterstützt
  von Commodore, Run Stop Restored oder den Originalautoren. Rechteinhaber können jederzeit per Issue die Entfernung verlangen.
  Siehe [COPYRIGHT.md](COPYRIGHT.md).

## Credits

Remake: Run Stop Restored. Original „Commodore 64 Christmas Album“ (Commodore, 1982): Musik Wayne Eastwood, Grafik und Sprites H. Rex Boucher,
Design und Programmierung Stephen Murri. Night in Tokyo Font von DamienG. Wind: BOOM Library (Stormy Weather), lizenziert über Artlist.
Nicht-kommerzielles Fan-Projekt, nicht verbunden mit Commodore oder den Originalautoren.
