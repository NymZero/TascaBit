[English](ASSETS.md) · **Italiano** · [TascaBit](README.it.md)

# Grafica e suoni di TascaBit

Questa guida descrive l’origine delle immagini e dei suoni di TascaBit e indica i file e gli strumenti usati per crearli. Per le condizioni di licenza consulta l’[avviso del progetto](dist/NOTICE.txt) e la [GNU GPL](LICENSE).

## Licenze in sintesi

Copyright (C) 2026 The TascaBit Authors

| Risorsa | Licenza |
| --- | --- |
| Grafica originale dei giochi e dell’interfaccia, animazioni, effetti sonori, documentazione e generatori grafici | [GPL-3.0-or-later](LICENSE) |
| [Font Pocket Bits](dist/assets/bubble/pocket-bits.ttf) e [generatore Python](art/pocket-bits.py) | [MIT](dist/assets/bubble/pocket-bits.LICENSE.txt) |

Il responsabile del progetto conferma che gli sfondi illustrati di Blocchi, Mattoni e Bolle, le illustrazioni dei quattro tavoli del flipper e le cinque icone dell’app sono stati generati con ChatGPT per il progetto. Non sono stati forniti materiali di terzi come input. La GPL si applica ai diritti che gli autori detengono su queste immagini e sui loro adattamenti. La tutela del diritto d’autore sui contenuti generati con l’IA può variare da un Paese all’altro.

## Grafica dei giochi

Per ogni gioco la tabella indica il codice che disegna la scena e le eventuali immagini di partenza. L’ultima colonna rimanda agli script che generano la grafica della home.

| Gioco e temi | Come viene disegnata la scena | Grafica della home |
| --- | --- | --- |
| **Pattuglia** · Canyon Cadets, Sonar Squad | Le [griglie di pixel e le funzioni di disegno](dist/patrol-art.mjs) definiscono l’aereo, il sottomarino, i bersagli e il paesaggio. | [Copertine di Pattuglia](art/patrol-covers.mjs) |
| **Labirinto** · Astro Swerve, Goblin Juke | I due temi usano [maschere di pixel](dist/maze-art.mjs) e la stessa [mappa di 21 × 25 caselle](dist/maze-engine.mjs). | [Copertine di Labirinto](art/maze-covers.mjs) |
| **Flipper** · Temple Prowl, Rex Rebound, Plunder Tilt, Nitro Sundown | Il [codice di disegno](dist/pinball-art.mjs) seleziona un quadrante dell’[immagine con le quattro illustrazioni](dist/assets/pinball-tables.webp) e aggiunge i dettagli del tavolo e le scritte. | [Quattro copertine e un’icona](dist/assets/home/) in formato WebP |
| **Blocchi** · Porto Blu, Brass Lift | Il [generatore di cornici](art/block-frames.cjs) adatta le illustrazioni al campo di gioco. [Sorgente Porto Blu](art/porto-blu.png) → [cornice](dist/assets/porto-blu.png) · [Sorgente Brass Lift](art/brass-lift.png) → [cornice](dist/assets/brass-lift.png). Il [codice dei blocchi](dist/blocks-art.mjs) disegna i pezzi. | [Copertine di Blocchi](art/block-covers.mjs) |
| **Mattoni** · Quasar Dock, Pagoda Splash | Il [codice di disegno](dist/bricks-art.mjs) seleziona la metà sinistra o destra dello [sfondo](dist/assets/brick-worlds.webp) e disegna gli elementi di gioco. | [Copertine di Mattoni](art/brick-covers.mjs) |
| **Bolle** · Bumble Blips, Moon Fair | Il [codice di disegno](dist/bubble-art.mjs) combina una delle due metà dello [sfondo](dist/assets/bubble/worlds.webp) con i personaggi e le bolle. | [Copertine di Bolle](art/bubble-covers.mjs) |
| **Bruco** · Grafica fissa | Lo [script del gioco](dist/caterpillar.js) disegna il campo, il bruco e il cibo direttamente sul canvas. | [Copertina](dist/assets/home/caterpillar.webp) e [icona](dist/assets/home/caterpillar-icon.webp) in formato WebP |

Le [istruzioni di sviluppo](README.it.md#sviluppo) spiegano come rigenerare le due cornici di Blocchi e 32 immagini della home con Node.js e `@napi-rs/canvas`. Gli script partono dalle illustrazioni esistenti. Il repository non include generatori per le illustrazioni di base, le icone dell’app, le miniature dei temi della home o le copertine e le icone di Flipper e Bruco.

## Home e icone dell’app

- La [cartella della grafica della home](dist/assets/home/) contiene 43 file WebP tra copertine, icone, anteprime dei temi di gioco e miniature dei quattro temi della home. Le miniature mostrano [Classica](dist/assets/home/classic.webp), [Mini arcade](dist/assets/home/mini.webp), [Record](dist/assets/home/records.webp) e [Ultima partita](dist/assets/home/recent.webp). La scritta Sonar Squad nelle miniature Classica e Mini arcade è stata aggiornata in locale con ImageMagick e il carattere Liberation Sans.
- Le cinque [icone dell’app](dist/assets/icons/) sono Joystick, Gamepad, Cabinato (`cabinato`), Pocket Heart (`heart`) e Neon (`arcade-cabinet-v1`). Ogni icona è disponibile in formato PNG da 48, 180, 192 e 512 px. L’[icona per i dispositivi Apple](dist/apple-touch-icon.png) è una copia di [Neon da 180 px](dist/assets/icons/arcade-cabinet-v1-180.png).
- I simboli dell’interfaccia della home sono definiti in [SVG nel codice HTML](dist/index.html) e formattati tramite [CSS](dist/arcade.css).

## Effetti sonori

Tutti e sette i giochi sintetizzano gli effetti nel browser. Il [codice comune basato sulla Web Audio API](dist/sound.mjs) genera toni e rumore e ne regola l’altezza e il volume nel tempo. Il [modulo degli effetti di gioco](dist/game-sounds.mjs) associa i suoni agli eventi di sei giochi. [Flipper](dist/pinball-audio.mjs) ha effetti dedicati per gli urti, le palette e i colpi al tavolo. TascaBit non include campioni registrati o tracce musicali e non scarica audio durante il gioco.

## Caratteri tipografici

Pocket Bits è l’unico font distribuito con TascaBit. Il generatore usa `fontTools` per costruire 38 caratteri a partire da griglie di pixel di sette righe. Quando ridistribuisci il font o il generatore, conserva [l’avviso di copyright e il testo della licenza MIT](dist/assets/bubble/pocket-bits.LICENSE.txt). Entrambi sono inclusi anche nei metadati del TTF.

Gli altri nomi di font presenti nel codice, tra cui DejaVu Sans e DejaVu Serif, si riferiscono a caratteri disponibili sul dispositivo. Gli strumenti di generazione e i font di sistema mantengono le proprie licenze e sono distribuiti separatamente da TascaBit.

## Immagini della documentazione

Il responsabile del progetto ha acquisito su iPhone le schermate della [home Mini arcade](docs/screenshots/home-mini-arcade.jpg), di [Rex Rebound](docs/screenshots/pinball-rex-rebound.jpg) e del [menu di personalizzazione](docs/screenshots/customize.jpg). I README usano i JPEG forniti senza modifiche.

Il [banner di TascaBit](docs/images/tascabit.svg) combina la scritta in Pocket Bits, l’aereo di Canyon Cadets e i cuori della home. L’[anteprima per i social](docs/images/social-preview.png) aggiunge le icone dei sette giochi e una frase in Pocket Bits. Entrambe le immagini sono state composte in locale con script dedicati alla documentazione.

## Contribuire con immagini o suoni

Segui la [guida ai contributi](CONTRIBUTING.it.md). Includi i file sorgente e indica qui autore, provenienza, strumenti, modifiche, licenza ed eventuali attribuzioni obbligatorie. Per i contenuti generati, specifica lo strumento e gli eventuali materiali di terzi usati come input.
