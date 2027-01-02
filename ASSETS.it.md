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
| **Dinamite** · Miniera, Fabbrica | Il [motore grafico](dist/livefuse-render.mjs) combina i disegni del tema con lo stato dell’arena e le [animazioni](dist/livefuse-motion.mjs). | [Copertine, icone e anteprime](art/livefuse/build.mjs) |
| **Corse** · Riviera, Metropoli | Il [motore grafico](dist/racing-render.mjs) combina il percorso comune con le auto, il paesaggio e gli strumenti del [tema selezionato](dist/racing-themes.mjs). | [Copertine, icone e anteprime](art/racing-covers.mjs) |
| **Pattuglia** · Canyon Cadets, Sonar Squad | Le [griglie di pixel e le funzioni di disegno](dist/patrol-art.mjs) definiscono l’aereo, il sottomarino, i bersagli e il paesaggio. | [Copertine di Pattuglia](art/patrol-covers.mjs) |
| **Labirinto** · Astro Swerve, Goblin Juke | I due temi usano [maschere di pixel](dist/maze-art.mjs) e la stessa [mappa di 21 × 25 caselle](dist/maze-engine.mjs). | [Copertine di Labirinto](art/maze-covers.mjs) |
| **Flipper** · Temple Prowl, Rex Rebound, Plunder Tilt, Nitro Sundown | Il [codice di disegno](dist/pinball-art.mjs) seleziona un quadrante dell’[immagine con le quattro illustrazioni](dist/assets/pinball-tables.webp) e aggiunge i dettagli del tavolo e le scritte. | [Quattro copertine e un’icona](dist/assets/home/) in formato WebP |
| **Blocchi** · Porto Blu, Brass Lift | Il [generatore di cornici](art/block-frames.cjs) adatta le illustrazioni al campo di gioco. [Sorgente Porto Blu](art/porto-blu.png) → [cornice](dist/assets/porto-blu.png) · [Sorgente Brass Lift](art/brass-lift.png) → [cornice](dist/assets/brass-lift.png). Il [codice dei blocchi](dist/blocks-art.mjs) disegna i pezzi. | [Copertine di Blocchi](art/block-covers.mjs) |
| **Mattoni** · Quasar Dock, Pagoda Splash | Il [codice di disegno](dist/bricks-art.mjs) seleziona la metà sinistra o destra dello [sfondo](dist/assets/brick-worlds.webp) e disegna gli elementi di gioco. | [Copertine di Mattoni](art/brick-covers.mjs) |
| **Bolle** · Bumble Blips, Moon Fair | Il [codice di disegno](dist/bubble-art.mjs) combina una delle due metà dello [sfondo](dist/assets/bubble/worlds.webp) con i personaggi e le bolle. Disegna un simbolo diverso per ciascuno dei sei colori e posiziona lo scudo sul bordo per lasciare visibile il simbolo. | [Copertine di Bolle](art/bubble-covers.mjs) |
| **Bruco** · Grafica fissa | Lo [script del gioco](dist/caterpillar.js) disegna il campo, il bruco e il cibo direttamente sul canvas. | [Copertina](dist/assets/home/caterpillar.webp) e [icona](dist/assets/home/caterpillar-icon.webp) in formato WebP |

Le [istruzioni di sviluppo](README.it.md#sviluppo) spiegano come rigenerare con Node.js e `@napi-rs/canvas` le due cornici di Blocchi e 49 immagini della home, comprese le sei di Dinamite e le sette di Corse. Il repository non include generatori per le illustrazioni di base, le icone dell’app o le copertine e le icone di Flipper e Bruco.

### Dinamite

Il [generatore](art/livefuse/build.mjs) disegna i personaggi e gli oggetti su una griglia di 24 × 24 pixel. Il [codice degli scenari](art/livefuse/terrain.mjs) crea le pareti di roccia e le tubature metalliche. I [fotogrammi](art/livefuse/motion.mjs) animano il minatore, il robot e i nemici. I disegni sono definiti nel codice del progetto e non richiedono immagini esterne.

I due temi condividono il [motore di gioco](dist/livefuse-engine.mjs) e le [arene aggiuntive](dist/livefuse-arenas.mjs). Il [codice dell’interfaccia](dist/livefuse-hud.mjs) disegna a pixel i titoli **Dinamite** e **Live Fuse**. I contatori usano Pocket Bits.

Dalla radice del progetto, esegui `node art/livefuse/build.mjs` con Node.js e `@napi-rs/canvas`. Il comando rigenera gli otto file della tabella. Le anteprime del [menu dei temi](dist/livefuse-home.mjs) sono scene disegnate dal gioco a partire dalla prima arena.

| Tema | Foglio grafico PNG | Copertina WebP | Icona WebP | Anteprima WebP |
| --- | --- | --- | --- | --- |
| Miniera | [`mine.png`](dist/assets/livefuse/mine.png) | [`mine.webp`](dist/assets/home/mine.webp) | [`mine-icon.webp`](dist/assets/home/mine-icon.webp) | [`mine-preview.webp`](dist/assets/home/mine-preview.webp) |
| Fabbrica | [`factory.png`](dist/assets/livefuse/factory.png) | [`factory.webp`](dist/assets/home/factory.webp) | [`factory-icon.webp`](dist/assets/home/factory-icon.webp) | [`factory-preview.webp`](dist/assets/home/factory-preview.webp) |

### Corse

I due temi usano lo stesso [generatore di percorsi](dist/racing-road.mjs) per curve, salite e discese. Mentre l’auto avanza, il gioco gestisce il [traffico](dist/racing-traffic.mjs) e disegna la strada in prospettiva.

I due panorami sono stati generati con ChatGPT per TascaBit a partire dalle immagini di riferimento originali del progetto. I generatori grafici disegnano le auto, gli elementi a bordo strada e gli strumenti con le stesse [funzioni di disegno in pixel art](art/riviera/pixels.mjs). I [pannelli del punteggio e dei dati di gara](dist/racing-art.mjs) usano Pocket Bits.

La licenza GPL-3.0-or-later del progetto copre la grafica originale, i generatori grafici e gli effetti sonori. Per i panorami e i loro adattamenti si applica ai diritti detenuti dagli autori. Pocket Bits e il suo generatore mantengono la licenza MIT.

#### Riviera

Il [panorama originale](art/riviera/panorama.png) mostra il mare e un borgo in lontananza al tramonto. La [decappottabile turchese](art/riviera/roadster.mjs), il [traffico e gli effetti](art/riviera/traffic.mjs), gli [elementi della costa](art/riviera/coast.mjs) e gli [strumenti analogici](art/riviera/panel.mjs) sono disegni separati. Durante la gara il gioco disegna la [strada costiera](dist/racing-surface.mjs) e aggiorna le [lancette e le cifre della velocità](dist/riviera-art.mjs).

#### Metropoli

Il [panorama notturno](art/metropolis/panorama.png) fa da sfondo alla [coupé argentata](art/metropolis/coupe.mjs). Il [codice che disegna la città](art/metropolis/city.mjs) adatta i veicoli di Riviera alla guida notturna e aggiunge lampioni, grattacieli e una sopraelevata. Il gioco disegna i [riflessi sull’asfalto bagnato](dist/metropolis-surface.mjs) e aggiorna gli [strumenti digitali](art/metropolis/panel.mjs) tramite il [codice del cruscotto](dist/metropolis-art.mjs). Il cursore sulla linea luminosa indica l’[avanzamento verso il prossimo checkpoint](dist/metropolis-progress.mjs).

#### Come rigenerare la grafica di Corse

Esegui questi comandi in ordine dalla radice del progetto con Node.js e `@napi-rs/canvas`. I generatori dei due temi usano uno [script comune](art/racing-sheet.mjs) per convertire i panorami da PNG a WebP, riunire gli elementi grafici in un foglio per tema e registrarne le coordinate. L’ultimo comando usa entrambi i temi per creare le anteprime del [menu di selezione](dist/racing-home.mjs) e la grafica della home.

| Comando | File generati |
| --- | --- |
| [`node art/riviera/build.mjs`](art/riviera/build.mjs) | [Panorama](dist/assets/racing/riviera/panorama.webp), [foglio di 52 elementi](dist/assets/racing/riviera/atlas.png) e [coordinate](dist/riviera-sprites.mjs) |
| [`node art/metropolis/build.mjs`](art/metropolis/build.mjs) | [Panorama](dist/assets/racing/metropolis/panorama.webp), [foglio di 47 elementi](dist/assets/racing/metropolis/atlas.png) e [coordinate](dist/metropolis-sprites.mjs) |
| [`node art/racing-covers.mjs`](art/racing-covers.mjs) | **Riviera** · [Copertina](dist/assets/home/riviera.webp), [icona](dist/assets/home/riviera-icon.webp) e [anteprima](dist/assets/home/riviera-preview.webp)<br>**Metropoli** · [Copertina](dist/assets/home/metropolis.webp), [icona](dist/assets/home/metropolis-icon.webp) e anteprime con il cruscotto in [italiano](dist/assets/home/metropolis-preview.webp) e in [inglese](dist/assets/home/metropolis-preview-en.webp) |

## Home e icone dell’app

- La [cartella della grafica della home](dist/assets/home/) contiene 56 file WebP tra copertine, icone, anteprime dei temi di gioco e miniature dei quattro temi della home. Le miniature mostrano [Classica](dist/assets/home/classic.webp), [Mini arcade](dist/assets/home/mini.webp), [Record](dist/assets/home/records.webp) e [Ultima partita](dist/assets/home/recent.webp). Il [generatore delle miniature](art/home-previews.mjs) usa l’ordine dei giochi nella home, le copertine e le icone locali. Mostra Dinamite con Miniera nelle prime tre miniature e con Fabbrica in Ultima partita. Non legge i salvataggi del giocatore.
- Le cinque [icone dell’app](dist/assets/icons/) sono Joystick, Gamepad, Cabinato (`cabinato`), Pocket Heart (`heart`) e Neon (`arcade-cabinet-v1`). Ogni icona è disponibile in formato PNG da 48, 180, 192 e 512 px. L’[icona per i dispositivi Apple](dist/apple-touch-icon.png) è una copia di [Joystick da 180 px](dist/assets/icons/joystick-180.png).
- I simboli dell’interfaccia della home sono definiti in [SVG nel codice HTML](dist/index.html) e formattati tramite [CSS](dist/arcade.css).

## Effetti sonori

TascaBit sintetizza gli effetti dei giochi nel browser. Il [codice comune basato sulla Web Audio API](dist/sound.mjs) genera toni e rumore e ne regola l’altezza e il volume nel tempo. Il [modulo degli effetti di gioco](dist/game-sounds.mjs) associa i suoni agli eventi di sei giochi. [Flipper](dist/pinball-audio.mjs) ha effetti dedicati per gli urti, le palette e i colpi al tavolo. TascaBit non include campioni registrati o tracce musicali e non scarica audio durante il gioco.

### Suoni di Dinamite

Il [modulo audio di Dinamite](dist/livefuse-audio.mjs) genera gli effetti con oscillatori e rumore tramite Web Audio. Il tono sale a ogni cristallo raccolto in Miniera o cella di energia raccolta in Fabbrica. La prima spinta del carrello ha un suono diverso dalle successive. I segnali di avvertimento seguono la miccia più vicina all’esplosione.

I [test audio](tests/sound.test.mjs) confrontano 21 effetti per tema e verificano che la pausa e la disattivazione dell’audio interrompano anche i suoni programmati.

### Suoni di Corse

Il [modulo audio di Corse](dist/racing-audio.mjs) sintetizza il suono di un motore a quattro cilindri per Riviera e di uno a sei per Metropoli. La [simulazione](dist/racing-engine.mjs) fornisce lo stesso numero di giri al cruscotto e al modulo audio. Il tono del motore segue i giri e il volume si abbassa per un istante durante le cambiate.

Il rumore filtrato e gli oscillatori simulano il vento, lo slittamento delle gomme e il fruscio dell’asfalto bagnato in Metropoli. Brevi segnali sonori accompagnano il conto alla rovescia, il via, i sorpassi, le strisciate, gli urti, i checkpoint, gli ultimi dieci secondi e la fine della corsa.

## Caratteri tipografici

Pocket Bits è l’unico font distribuito con TascaBit. Il generatore usa `fontTools` per costruire 38 caratteri a partire da griglie di pixel di sette righe. Quando ridistribuisci il font o il generatore, conserva [l’avviso di copyright e il testo della licenza MIT](dist/assets/bubble/pocket-bits.LICENSE.txt). Entrambi sono inclusi anche nei metadati del TTF.

Gli altri nomi di font presenti nel codice, tra cui DejaVu Sans e DejaVu Serif, si riferiscono a caratteri disponibili sul dispositivo. Gli strumenti di generazione e i font di sistema mantengono le proprie licenze e sono distribuiti separatamente da TascaBit.

## Immagini della documentazione

Il responsabile del progetto ha acquisito su iPhone le otto schermate dei README. I JPEG conservano la risoluzione e i pixel originali, senza metadati EXIF.

- In italiano, la [home Mini arcade](docs/screenshots/home-mini-arcade.jpg), il [menu Personalizza](docs/screenshots/customize.jpg), la [scelta del tema di Dinamite](docs/screenshots/livefuse-themes.jpg) e le partite in [Miniera](docs/screenshots/livefuse-mine.jpg) e [Fabbrica](docs/screenshots/livefuse-factory.jpg) in modalità Solo touch.
- In inglese, il tavolo [Rex Rebound](docs/screenshots/pinball-rex-rebound.jpg) e le gare in [Riviera](docs/screenshots/racing-riviera.jpg) e [Metropoli](docs/screenshots/racing-metropolis.jpg).

Il [banner di TascaBit](docs/images/tascabit.svg) combina la scritta in Pocket Bits, l’aereo di Canyon Cadets e i cuori della home. L’[anteprima per i social](docs/images/social-preview.png) aggiunge la frase «Nine games. One arcade in your pocket.» e le nove icone nell’ordine predefinito della home. Per Dinamite usa il minatore del [foglio grafico di Miniera](dist/assets/livefuse/mine.png). Per Corse usa la decappottabile turchese del [foglio di elementi di Riviera](dist/assets/racing/riviera/atlas.png). Le altre sette icone provengono dalla [home](dist/assets/home/).

Per rigenerare in locale il PNG da 1280 × 640 pixel, esegui [`node art/social-preview.mjs`](art/social-preview.mjs) dalla radice del progetto con `@napi-rs/canvas` disponibile.

## Contribuire con immagini o suoni

Segui la [guida ai contributi](CONTRIBUTING.it.md). Includi i file sorgente e indica qui autore, provenienza, strumenti, modifiche, licenza ed eventuali attribuzioni obbligatorie. Per i contenuti generati, specifica lo strumento e gli eventuali materiali di terzi usati come input.
