<p align="center"><img src="dist/assets/icons/joystick-48.png" width="22" alt=""> &nbsp; <a href="README.md">English</a> · <strong>Italiano</strong></p>

# <img src="docs/images/tascabit.svg" width="100%" alt="TascaBit">

<p align="center"><strong>Nove giochi. Una sala giochi in tasca.</strong></p>

TascaBit è una raccolta gratuita e open source di giochi arcade per il browser. Apri un varco tra le rocce, sfreccia lungo la costa o prova un nuovo tavolo da flipper. Nessun account, nessuna pubblicità e nessun acquisto in-app.

<p align="center">
  <a href="docs/screenshots/home-mini-arcade.jpg"><img src="docs/screenshots/home-mini-arcade.jpg" width="30.45%" alt="Home Mini arcade con tutti e nove i giochi e Dinamite in pausa in Miniera"></a>
  <a href="docs/screenshots/pinball-rex-rebound.jpg"><img src="docs/screenshots/pinball-rex-rebound.jpg" width="30.03%" alt="Tavolo da flipper Rex Rebound con il dinosauro, le due rampe e il pulsante per giocare"></a>
  <a href="docs/screenshots/customize.jpg"><img src="docs/screenshots/customize.jpg" width="33.52%" alt="Menu Personalizza con le quattro miniature della home e Mini arcade selezionato"></a>
</p>
<p align="center"><em>Mini arcade &nbsp;·&nbsp; Rex Rebound &nbsp;·&nbsp; Personalizza</em></p>

[Gioca in locale](#gioca-in-locale) · [Giochi e comandi](#giochi-e-comandi) · [Galleria](#personalizzazione) · [Aggiungi alla Home](#aggiungi-alla-home) · [Privacy](#privacy-e-salvataggi) · [Cronologia delle modifiche](CHANGELOG.it.md) · [Sviluppo](#sviluppo) · [Sicurezza](SECURITY.it.md) · [Come contribuire](CONTRIBUTING.it.md) · [Licenze](#licenze)

## Gioca in locale

Scarica ed estrai il progetto oppure clona il repository. Apri un terminale nella cartella principale del progetto ed esegui questo comando con Python 3.7 o una versione successiva.

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Apri [TascaBit su questo computer](http://127.0.0.1:8765/) e scegli un gioco. Lascia aperto il terminale mentre giochi. Per fermare il server premi `Ctrl+C` nel terminale.

Il comando rende la cartella [`dist/`](dist/) accessibile solo da questo computer. Se apri `index.html` direttamente dal disco, il browser potrebbe bloccare il caricamento dei moduli JavaScript e delle traduzioni. L’app funziona senza compilazione, backend o database.

## Giochi e comandi

Nella home di TascaBit tocca una copertina per aprire il gioco. Puoi scegliere tra **18 temi** per otto dei nove giochi. Bruco ha una grafica fissa. Ogni gioco mantiene un unico record per tutti i suoi temi.

| Gioco | Come si gioca | Temi |
| --- | --- | --- |
| <a href="dist/assets/home/mine.webp"><img src="dist/assets/home/mine.webp" width="116" alt="Il minatore con casco giallo accanto ai binari"></a><br>**[Dinamite](#dinamite)** | Piazza cariche a tempo e riparati dietro un angolo. Raccogli cinque cristalli o celle di energia prima che scada il tempo. Ogni quattro livelli devi anche sconfiggere il guardiano. | Miniera · Fabbrica |
| <a href="dist/assets/home/riviera.webp"><img src="dist/assets/home/riviera.webp" width="116" alt="Copertina di Corse con la decappottabile turchese sulla costa"></a><br>**Corse** | L’auto accelera da sola. Trascina il dito di lato per sterzare e sorpassare. Ogni checkpoint raggiunto in tempo ti dà secondi extra e 500 punti. | Riviera · Metropoli |
| <a href="dist/assets/home/patrol.webp"><img src="dist/assets/home/patrol.webp" width="116" alt="Copertina di Pattuglia"></a><br>**Pattuglia** | Tieni premuto e trascina per muoverti e sparare. Ferma ogni ondata prima che ti raggiunga. | Canyon Cadets · Sonar Squad |
| <a href="dist/assets/home/maze.webp"><img src="dist/assets/home/maze.webp" width="116" alt="Copertina di Labirinto"></a><br>**Labirinto** | Scorri prima di un incrocio per anticipare la svolta. Raccogli i punti e prendi una stella per catturare chi ti insegue. | Astro Swerve · Goblin Juke |
| <a href="dist/assets/home/plunder-tilt.webp"><img src="dist/assets/home/plunder-tilt.webp" width="116" alt="Copertina di Flipper"></a><br>**Flipper** | Tieni premuto **Lancia** e rilascia. Tocca i lati del tavolo per azionare le due coppie di palette e accendere i bersagli. | Temple Prowl · Rex Rebound · Plunder Tilt · Nitro Sundown |
| <a href="dist/assets/home/blocks.webp"><img src="dist/assets/home/blocks.webp" width="116" alt="Copertina di Blocchi"></a><br>**Blocchi** | Trascina il pezzo di lato, tocca per ruotarlo e scorri verso il basso per accelerare la caduta. Completa le righe per eliminarle. | Porto Blu · Brass Lift |
| <a href="dist/assets/home/bricks.webp"><img src="dist/assets/home/bricks.webp" width="116" alt="Copertina di Mattoni"></a><br>**Mattoni** | Tocca e rilascia per lanciare. Trascina la racchetta e usa i bordi per indirizzare la pallina verso gli ultimi mattoni. | Quasar Dock · Pagoda Splash |
| <a href="dist/assets/home/bubble.webp"><img src="dist/assets/home/bubble.webp" width="116" alt="Copertina di Bolle"></a><br>**Bolle** | Trascina per mirare e rilascia per tirare. Sfrutta i rimbalzi sulle pareti per unire almeno tre bolle dello stesso colore. | Bumble Blips · Moon Fair |
| <a href="dist/assets/home/caterpillar.webp"><img src="dist/assets/home/caterpillar.webp" width="116" alt="Copertina di Bruco"></a><br>**Bruco** | Scorri per raccogliere il cibo ed evita la coda. Supera un bordo per riapparire dal lato opposto. | Grafica fissa |

<details>
<summary><strong>Comandi da tastiera</strong></summary>

Avvia una partita e seleziona l’area di gioco. Per mettere in pausa, premi `Esc` o usa il pulsante di pausa sullo schermo. Alcune scorciatoie dipendono da dove si trova il focus della tastiera. In Bruco, se un pulsante ha il focus, `Esc` non mette in pausa la partita.

| Gioco | Tasti |
| --- | --- |
| Dinamite | Muoviti con le frecce o con `W` `A` `S` `D`. Premi `Spazio` per piazzare una carica e `P` o `Esc` per mettere in pausa o riprendere. |
| Corse | Usa `←` `→` o `A` `D` per sterzare e `Esc` per mettere in pausa o riprendere. Se nessun pulsante o link ha il focus, premi `Spazio` o `Invio` per avviare o riprendere la gara. |
| Pattuglia | `←` `→` per muoverti, `Spazio` per sparare |
| Labirinto e Bruco | Frecce direzionali o `W` `A` `S` `D` per cambiare direzione |
| Flipper | `←` `→` o `A` `D` per le palette. Tieni premuto e rilascia `Spazio` per lanciare, poi premilo per dare una scossa al tavolo |
| Blocchi | `←` `→` per spostare il pezzo, `↓` per accelerare, `↑` o `X` per ruotare in senso orario, `Z` in senso antiorario, `Spazio` per la caduta immediata |
| Mattoni | `←` `→` o `A` `D` per muovere la racchetta, `Spazio` per lanciare |
| Bolle | `←` `→` per mirare, `Spazio` per tirare |

</details>

<details>
<summary><strong>Bolle · Discesa, scudi e missioni bonus</strong></summary>

Tieni le bolle sopra la linea rosa. Il contatore indica quanti tiri a vuoto ti restano prima che le bolle scendano di una fila. Scendono anche dopo **15 secondi** se non cambi la mira e non tiri. Se devi fermarti, metti in pausa.

Ogni cinque livelli trovi una formazione speciale. Il primo abbinamento rompe lo scudo. Abbina di nuovo la bolla per farla scoppiare oppure staccala dal soffitto eliminando le bolle che la sostengono. Cadrà anche con lo scudo intatto.

Completa la missione facoltativa e libera il campo per ottenere **500 punti extra**. Puoi passare al livello successivo anche senza il bonus. Sia in **Bumble Blips** sia in **Moon Fair** puoi rileggere l’obiettivo nel menu di pausa.

</details>

### Dinamite

Scegli i comandi prima di giocare o durante la pausa. Puoi muoverti in quattro direzioni.

| Comandi | Come muoverti | Come piazzare una carica |
| --- | --- | --- |
| **Croce** | Premi una direzione sulla croce. | Premi il tasto della carica. |
| **Touch + tasto** | Trascina il dito sull’arena. | Premi il tasto della carica. |
| **Solo touch** | Trascina il dito sull’arena. | Tocca brevemente l’arena. Puoi usare un secondo dito mentre ti muovi. |

**Occhio al carrello.** La prima spinta accende la miccia. Hai quattro secondi per metterti al riparo. Le spinte successive spostano il carrello senza far ripartire il conto alla rovescia. Un’esplosione vicina può farlo saltare prima.

Dal secondo livello, nelle arene senza guardiano, puoi guadagnare da 500 a 1.250 punti extra. Al livello 2, per esempio, basta spingere il carrello una volta e superare il livello per ottenere 500 punti extra. Puoi controllare i progressi in pausa.

## Personalizzazione

Apri **Tema** nella home e seleziona un gioco per cambiarne la grafica. In Labirinto e Bruco puoi attivare **Frecce** se preferisci i pulsanti direzionali ai gesti.

In **Tema → Dinamite** scegli **Miniera** per cercare cristalli con il minatore o **Fabbrica** per raccogliere celle di energia con il robot cingolato. Puoi cambiare tema in pausa e riprendere la stessa partita. I due temi condividono il record.

<p align="center">
  <a href="docs/screenshots/livefuse-themes.jpg"><img src="docs/screenshots/livefuse-themes.jpg" width="34.95%" alt="Scelta del tema di Dinamite con Miniera selezionata e Fabbrica accanto"></a>
  <a href="docs/screenshots/livefuse-mine.jpg"><img src="docs/screenshots/livefuse-mine.jpg" width="29.78%" alt="Miniera in modalità Solo touch. Il minatore ha raccolto quattro cristalli su cinque e ha piazzato una carica sotto i binari."></a>
  <a href="docs/screenshots/livefuse-factory.jpg"><img src="docs/screenshots/livefuse-factory.jpg" width="29.27%" alt="Fabbrica in modalità Solo touch. Il robot ha raccolto quattro celle su cinque e una carica è sui binari."></a>
</p>
<p align="center"><em>Dinamite su iPhone &nbsp;·&nbsp; Scelta del tema &nbsp;·&nbsp; Miniera &nbsp;·&nbsp; Fabbrica</em></p>

In **Tema → Corse** scegli **Riviera** per guidare lungo la costa al tramonto con strumenti analogici o **Metropoli** per correre di notte in città con il cruscotto digitale. Puoi cambiare tema anche in pausa. I due temi condividono la stessa partita salvata e lo stesso record.

<p align="center">
  <a href="docs/screenshots/racing-riviera.jpg"><img src="docs/screenshots/racing-riviera.jpg" width="38.38%" alt="Tappa 11 di Riviera, con la decappottabile turchese in curva sulla costa al tramonto e gli strumenti analogici in basso"></a>
  <a href="docs/screenshots/racing-metropolis.jpg"><img src="docs/screenshots/racing-metropolis.jpg" width="39.62%" alt="Tappa 1 di Metropoli, con la coupé argentata e i riflessi dei neon sull’asfalto bagnato. Il cursore sul cruscotto digitale indica l’avanzamento verso il prossimo checkpoint."></a>
</p>
<p align="center"><em>Corse su iPhone &nbsp;·&nbsp; Riviera &nbsp;·&nbsp; Metropoli</em></p>

<details>
<summary><strong>Confronta tutti i 18 temi dei giochi</strong></summary>

Qui trovi le anteprime del menu dei temi e le copertine dei quattro tavoli da flipper. Seleziona un’immagine per aprirla a grandezza naturale.

| Gioco | Tema | Tema |
| --- | :---: | :---: |
| Dinamite | <a href="dist/assets/home/mine-preview.webp"><img src="dist/assets/home/mine-preview.webp" width="160" alt="Minatore e carrello sui binari tra cristalli, rocce e lanterne"></a><br>**Miniera** | <a href="dist/assets/home/factory-preview.webp"><img src="dist/assets/home/factory-preview.webp" width="160" alt="Robot cingolato sui binari tra droni, tubature e scariche elettriche"></a><br>**Fabbrica** |
| Corse | <a href="dist/assets/home/riviera-preview.webp"><img src="dist/assets/home/riviera-preview.webp" width="160" alt="Una decappottabile turchese sulla strada costiera tra le palme al tramonto"></a><br>**Riviera** | <a href="dist/assets/home/metropolis-preview.webp"><img src="dist/assets/home/metropolis-preview.webp" width="160" alt="Una coupé argentata sull’asfalto bagnato tra le insegne al neon della città"></a><br>**Metropoli** |
| Pattuglia | <a href="dist/assets/home/canyon-cadets-preview.webp"><img src="dist/assets/home/canyon-cadets-preview.webp" width="160" alt="Un biplano sul canyon al tramonto"></a><br>**Canyon Cadets** | <a href="dist/assets/home/sonar-squad-preview.webp"><img src="dist/assets/home/sonar-squad-preview.webp" width="160" alt="Un sottomarino tra i coralli"></a><br>**Sonar Squad** |
| Labirinto | <a href="dist/assets/home/astro-swerve-preview.webp"><img src="dist/assets/home/astro-swerve-preview.webp" width="160" alt="Una navicella gialla nel labirinto blu"></a><br>**Astro Swerve** | <a href="dist/assets/home/goblin-juke-preview.webp"><img src="dist/assets/home/goblin-juke-preview.webp" width="160" alt="Un goblin verde nel labirinto viola"></a><br>**Goblin Juke** |
| Flipper | <a href="dist/assets/home/temple-prowl.webp"><img src="dist/assets/home/temple-prowl.webp" width="216" alt="Maschera felina dorata e respingenti verdi"></a><br>**Temple Prowl** | <a href="dist/assets/home/rex-rebound.webp"><img src="dist/assets/home/rex-rebound.webp" width="216" alt="Dinosauro rosso e bersagli infuocati"></a><br>**Rex Rebound** |
| Flipper | <a href="dist/assets/home/plunder-tilt.webp"><img src="dist/assets/home/plunder-tilt.webp" width="216" alt="Teschio pirata e respingenti blu"></a><br>**Plunder Tilt** | <a href="dist/assets/home/nitro-sundown.webp"><img src="dist/assets/home/nitro-sundown.webp" width="216" alt="Auto sportiva al tramonto rosa"></a><br>**Nitro Sundown** |
| Blocchi | <a href="dist/assets/home/porto-blu-preview.webp"><img src="dist/assets/home/porto-blu-preview.webp" width="160" alt="Blocchi colorati davanti a un borgo sul mare"></a><br>**Porto Blu** | <a href="dist/assets/home/brass-lift-preview.webp"><img src="dist/assets/home/brass-lift-preview.webp" width="160" alt="Blocchi metallici nel vano di un ascensore in ottone"></a><br>**Brass Lift** |
| Mattoni | <a href="dist/assets/home/quasar-dock-preview.webp"><img src="dist/assets/home/quasar-dock-preview.webp" width="160" alt="File di mattoni sopra una stazione spaziale"></a><br>**Quasar Dock** | <a href="dist/assets/home/pagoda-splash-preview.webp"><img src="dist/assets/home/pagoda-splash-preview.webp" width="160" alt="Una pagoda accanto a una cascata al tramonto"></a><br>**Pagoda Splash** |
| Bolle | <a href="dist/assets/home/bumble-blips-preview.webp"><img src="dist/assets/home/bumble-blips-preview.webp" width="160" alt="Un’ape sotto una volta di bolle"></a><br>**Bumble Blips** | <a href="dist/assets/home/moon-fair-preview.webp"><img src="dist/assets/home/moon-fair-preview.webp" width="160" alt="Bolle sopra un luna park al chiaro di luna"></a><br>**Moon Fair** |

</details>

In **Tema** puoi anche scegliere come organizzare la home. Sfoglia le schede grandi o la griglia in pixel art, confronta i record o metti in primo piano l’ultimo gioco.

| Classica | Mini arcade | Record | Ultima partita |
| :---: | :---: | :---: | :---: |
| <a href="dist/assets/home/classic.webp"><img src="dist/assets/home/classic.webp" width="146" alt="Grandi schede di gioco in una colonna"></a> | <a href="dist/assets/home/mini.webp"><img src="dist/assets/home/mini.webp" width="146" alt="Griglia di copertine in pixel art"></a> | <a href="dist/assets/home/records.webp"><img src="dist/assets/home/records.webp" width="146" alt="Punteggi accanto ai giochi su sfondo chiaro"></a> | <a href="dist/assets/home/recent.webp"><img src="dist/assets/home/recent.webp" width="146" alt="Ultimo gioco aperto sopra l’elenco"></a> |

- **Lingua** — In **Impostazioni → Lingua** scegli **English**, **Italiano** o **Automatica**. La modalità automatica usa l’italiano se è la lingua principale del browser e l’inglese negli altri casi.
- **Audio** — **Impostazioni → Effetti sonori** regola l’audio per tutti e nove i giochi. Il pulsante con l’altoparlante in ciascun gioco modifica la stessa preferenza.

## Aggiungi alla Home

Apri TascaBit nel browser del telefono usando un indirizzo web raggiungibile dal dispositivo. L’indirizzo locale indicato sopra funziona solo sul computer che esegue il server.

L’icona predefinita è **Joystick**. Prima di installare TascaBit, scegli l’icona che preferisci in **Impostazioni → Icona dell’app**. Tocca **Come aggiungerla alla Home** per aprire la pagina dedicata all’icona scelta.

<p align="center">
  <a href="dist/assets/icons/joystick-180.png"><img src="dist/assets/icons/joystick-180.png" width="17%" title="Joystick" alt="Joystick rosso su fondo giallo"></a>
  <a href="dist/assets/icons/gamepad-180.png"><img src="dist/assets/icons/gamepad-180.png" width="17%" title="Gamepad" alt="Controller viola in pixel art"></a>
  <a href="dist/assets/icons/cabinato-180.png"><img src="dist/assets/icons/cabinato-180.png" width="17%" title="Cabinato" alt="Cabinato turchese"></a>
  <a href="dist/assets/icons/heart-180.png"><img src="dist/assets/icons/heart-180.png" width="17%" title="Pocket Heart" alt="Cuore in pixel art in una tasca blu"></a>
  <a href="dist/assets/icons/arcade-cabinet-v1-180.png"><img src="dist/assets/icons/arcade-cabinet-v1-180.png" width="17%" title="Neon" alt="Cabinato verde luminoso"></a>
</p>
<p align="center"><em>Joystick&nbsp;· Gamepad&nbsp;· Cabinato&nbsp;· Pocket&nbsp;Heart&nbsp;·&nbsp;Neon</em></p>

- **iPhone e iPad** — In Safari tocca **Condividi → Aggiungi alla schermata Home**. Attiva **Apri come app web** se disponibile, controlla l’icona e tocca **Aggiungi**.
- **Android** — In Chrome apri il menu **⋮** e scegli **Aggiungi a schermata Home** o **Installa app**. Conferma l’installazione o crea una scorciatoia se è l’unica opzione disponibile.

**Per cambiare l’icona dall’app già installata**, apri **Impostazioni → Icona dell’app**, scegli la nuova icona e tocca **Copia link**. Incolla il link nella barra degli indirizzi di Safari o Chrome, aprilo e segui i passaggi indicati sopra. Prima di rimuovere il vecchio collegamento, apri quello nuovo e verifica che l’icona sia corretta e che i tuoi salvataggi siano disponibili.

Le voci dei menu e le opzioni di installazione variano in base al browser. I collegamenti esistenti potrebbero conservare l’icona precedente. Aggiungere un collegamento non garantisce il funzionamento offline.

## Privacy e salvataggi

La home presenta l’ultima novità una sola volta per profilo del browser. Può essere un nuovo gioco o un aggiornamento importante di un gioco esistente. Tocca **Prova ora** per aprire il gioco oppure chiudi l’avviso. Se compare prima la guida all’installazione, vedrai la novità alla successiva apertura della home.

TascaBit salva automaticamente la partita mentre giochi, quando metti in pausa e quando esci dal gioco. Nella home, un piccolo cerchio con due barre verticali sulla copertina o sull’icona del gioco indica una **Partita in sospeso**. Riapri il gioco e scegli **Riprendi partita**. Se scegli **Nuova partita**, l’app ti chiede conferma prima di sostituire quella in sospeso.

Record, salvataggi e preferenze restano nel profilo del browser per il sito corrente. Chi usa lo stesso profilo può vederli. Non c’è sincronizzazione cloud. Se il browser blocca il salvataggio permanente, alcuni dati potrebbero restare disponibili solo fino alla chiusura della scheda.

In **Impostazioni → Privacy e dati** puoi azzerare i record, ripristinare le preferenze, eliminare le partite salvate e le copie di sicurezza oppure cancellare tutti i dati dell’app.

> **Cancellando i dati del sito perdi i progressi locali.** Anche la disinstallazione della web app potrebbe eliminarli. Un altro browser o un indirizzo diverso possono usare uno spazio di archiviazione separato.

L’app non integra strumenti di analisi o tracciamento e non invia i punteggi a un server. Il gestore del sito riceve le richieste web e può conservare registri degli accessi. **Copia link** scrive negli appunti solo il collegamento di installazione.

Per sapere cosa viene conservato e come eliminarlo, consulta [Privacy e dati locali](PRIVACY.it.md). Per segnalare una vulnerabilità, segui le [istruzioni per le segnalazioni private](SECURITY.it.md).

## Sviluppo

L’app usa HTML, CSS e moduli JavaScript. Disegna i giochi con Canvas, sintetizza gli effetti sonori con Web Audio e salva i dati locali con Web Storage. Cinque manifest per la web app condividono lo stesso identificativo e offrono icone diverse.

| Percorso | Contenuto |
| --- | --- |
| [`dist/index.html`](dist/index.html) | Home e impostazioni |
| [`dist/`](dist/) | Pagine dei nove giochi, motori, grafica, comandi, moduli condivisi e manifest |
| [`dist/assets/`](dist/assets/) | Immagini, icone e font locali |
| [`dist/languages/en.json`](dist/languages/en.json) | Traduzioni inglesi che usano come chiavi i testi italiani presenti in HTML e JavaScript |
| [`art/`](art/) | Sorgenti grafici, generatori delle copertine e generatore del font |
| [`tests/`](tests/) | Test automatici eseguiti con gli strumenti integrati in Node.js |

Usa `data-announce` su una sola scheda di gioco in `dist/index.html` e traduci il messaggio in `dist/languages/en.json`. Per un **nuovo gioco**, ometti `data-update` e l’avviso userà l’identificativo `data-game`. Per un **aggiornamento importante**, aggiungi `data-update="1.2.0"` con la versione interessata. Lascia invariato il valore per le correzioni minori. Il browser ricorda separatamente l’ultimo gioco e l’ultimo aggiornamento presentati.

### Aggiornamenti su GitHub Pages

Dopo i controlli il workflow manuale di Pages esegue lo [script di preparazione](scripts/prepare-pages.mjs), anche in modalità solo test. Lo script crea una copia separata di `dist/` e aggiunge lo stesso identificativo di versione agli indirizzi delle risorse locali e ai collegamenti tra home e giochi. L’identificativo cambia automaticamente quando cambia un file del sito. I link di installazione e i salvataggi restano invariati.

Il browser può mostrare la home precedente finché la copia in cache non scade. In quel caso riapri la home più tardi, senza cancellare i dati del sito. Per provare il pacchetto in locale, esegui `node scripts/prepare-pages.mjs ../tascabit-pages` con Node.js 24 e avvia il server nella cartella generata. Scegli una cartella nuova a ogni esecuzione.

### Test

Dalla cartella principale del progetto esegui il comando seguente con Node.js (versione verificata 24).

```sh
node --test tests/*.test.mjs
```

I test coprono logica dei giochi, temi, salvataggi e recupero delle partite, record, lingue, audio, impostazioni, privacy, icone e manifest. Per verificare una modifica alle traduzioni esegui solo `node --test tests/language.test.mjs`.

<details>
<summary><strong>Rigenerare le immagini dei giochi</strong></summary>

L’app include le immagini pronte all’uso. Per rigenerarle, rendi disponibile a Node.js il pacchetto locale `@napi-rs/canvas` ed esegui i comandi che ti interessano dalla cartella principale. I comandi sovrascrivono le immagini generate. Per Blocchi rigenera le cornici prima delle copertine.

```sh
node art/block-frames.cjs
node art/block-covers.mjs
node art/brick-covers.mjs
node art/bubble-covers.mjs
node art/maze-covers.mjs
node art/patrol-covers.mjs
```

Per Dinamite, [il generatore](art/livefuse/build.mjs) crea in un solo passaggio i due fogli degli elementi grafici, le copertine, le icone e le anteprime di [Miniera e Fabbrica](ASSETS.it.md#dinamite).

```sh
node art/livefuse/build.mjs
```

Per Corse, rigenera entrambi i temi prima di creare le copertine, le icone e le anteprime. Il generatore di ciascun tema sovrascrive il panorama, il foglio degli elementi grafici e le relative coordinate.

```sh
node art/riviera/build.mjs
node art/metropolis/build.mjs
node art/racing-covers.mjs
```

Dopo aver aggiornato l’elenco dei giochi o le copertine, esegui [`node art/home-previews.mjs`](art/home-previews.mjs) per aggiornare le quattro miniature della home nel menu Tema e in entrambi i README.

I due temi di Blocchi condividono il campo da 10 × 18. Quelli di Labirinto usano la stessa mappa da 21 × 25. Ognuna delle 303 caselle percorribili ha almeno due uscite anche escludendo il tunnel laterale.

</details>

### Pocket Bits

[**Pocket Bits**](dist/assets/bubble/pocket-bits.ttf) è l’unico font distribuito con TascaBit. Il [generatore Python](art/pocket-bits.py) disegna 38 caratteri a partire da griglie di sette righe. Per rigenerare il file TTF installa `fontTools` (versione verificata 4.61.1) ed esegui `python3 art/pocket-bits.py` dalla cartella principale.

## Come contribuire

Puoi segnalare problemi, correggere traduzioni e proporre nuovi temi o giochi originali. La [guida ai contributi](CONTRIBUTING.it.md) spiega come descrivere un problema, verificare una modifica e inviare una pull request.

## Licenze

Copyright (C) 2026 The TascaBit Authors

TascaBit è software libero. Puoi ridistribuirlo e modificarlo secondo i termini della [GNU General Public License](LICENSE) pubblicata dalla Free Software Foundation, versione 3 o, a tua scelta, qualsiasi versione successiva (`GPL-3.0-or-later`). La licenza copre il codice e le risorse originali, inclusi grafica, animazioni, effetti sonori, generatori grafici, test e documentazione. TascaBit è distribuito senza garanzie nei limiti consentiti dalla legge. L’app include [l’avviso di licenza](dist/NOTICE.txt) e il [testo integrale della GPL](dist/LICENSE.txt).

**Pocket Bits e il suo generatore** mantengono la [licenza MIT](dist/assets/bubble/pocket-bits.LICENSE.txt). Se li ridistribuisci, conserva l’avviso di copyright e il testo della licenza. Il file TTF contiene entrambi anche nei metadati.

La guida [Grafica e suoni](ASSETS.it.md) descrive la provenienza delle singole risorse, gli strumenti usati per crearle e le relative licenze.

## Crediti

Gli autori di TascaBit hanno usato strumenti di intelligenza artificiale come supporto per lo sviluppo, i test e la documentazione.
