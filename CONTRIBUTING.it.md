[English](CONTRIBUTING.md) · **Italiano** · [TascaBit](README.it.md)

# Come contribuire a TascaBit

Puoi segnalare problemi, correggere traduzioni e contribuire con grafica o codice. Se sospetti una vulnerabilità o un’esposizione involontaria di dati, segui le [istruzioni per le segnalazioni private](SECURITY.it.md) prima di aprire una issue o una pull request pubblica.

## Segnalare un problema o proporre una modifica

Controlla prima le issue esistenti. Per segnalare un problema, copia questo elenco in una issue e compila le voci pertinenti.

- **Dove** — gioco, tema o menu, lingua e versione o commit se li conosci.
- **Ambiente** — dispositivo, sistema operativo, versione del browser, scheda del browser o app installata.
- **Passaggi** — parti dalla home e descrivi i comandi che hai usato.
- **Risultato atteso e osservato** — indica con quale frequenza succede e se accade anche iniziando una nuova partita.

Rimuovi i dati personali dagli screenshot. Evita di pubblicare link privati, contenuti della memoria del browser e partite salvate. Consulta la guida alla [privacy](PRIVACY.it.md). Per un nuovo gioco o una modifica importante, descrivi l’esperienza di chi gioca e discuti l’idea prima di dedicare tempo a un intervento esteso.

## Avviare il progetto

Lavora su un ramo del tuo fork. Dalla cartella principale del repository avvia il server locale con Python 3.7 o una versione successiva.

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Apri [la home in locale](http://127.0.0.1:8765/). Per fermare il server premi `Ctrl+C`. Per le prove che modificano o eliminano dati, usa un profilo del browser separato. Per giocare non serve compilare il progetto.

## Scegliere le verifiche pertinenti

| Cosa modifichi | Cosa verificare |
| --- | --- |
| Gioco o comandi | Touch e tastiera, pausa, ripresa, fine partita e record. Se modifichi un tema, verifica che il cambio di tema conservi la partita in corso. |
| Salvataggi o impostazioni | Ricaricamento, ripresa, recupero dalla copia di sicurezza, memoria bloccata, due schede aperte e relativi comandi di ripristino. Usa il prefisso `tascabit-` per le nuove chiavi e aggiorna la [cancellazione dei dati](dist/clear-data.mjs) e le due guide alla privacy. |
| Testi dell’interfaccia | Aggiorna il testo italiano nel sorgente e la voce corrispondente nel [catalogo inglese](dist/languages/en.json). Conserva i segnaposto numerati. Prova Automatica, Italiano ed English anche su schermi stretti. |
| Grafica o audio | Usa risorse locali. Verifica le proporzioni delle immagini e il comando dell’audio quando pertinente. Per rigenerare le copertine segui le [istruzioni sulla grafica](README.it.md#sviluppo). |
| Documentazione | Mantieni allineate le versioni inglese e italiana. Controlla i collegamenti relativi, i percorsi delle immagini e i testi alternativi. Conserva le immagini della documentazione in [`docs/`](docs/). |

Per le modifiche al codice, aggiungi o aggiorna i test in [`tests/`](tests/) quando opportuno. Esegui l’intera suite dalla cartella principale con Node.js (versione verificata 24).

```sh
node --test tests/*.test.mjs
```

Mantieni l’isolamento predefinito di Node.js, che esegue ogni file di test in un processo separato. Con `--test-isolation=none`, le simulazioni del browser usate in un file possono interferire con i test degli altri file.

Mantieni l’app priva di strumenti di tracciamento e dipendenze esterne durante l’esecuzione. Conserva le [protezioni di sicurezza](SECURITY.it.md) e controlla le schermate interessate in entrambe le lingue.

## Inviare una pull request

1. Concentrati su una modifica alla volta. Spiega il problema, la soluzione e le eventuali conseguenze sui salvataggi esistenti.
2. Elenca i test e i dispositivi usati e indica cosa non hai potuto verificare. Per le modifiche visive, allega schermate prima e dopo l’intervento quando sono utili.
3. Indica fonte e licenza delle risorse che aggiungi e includi i sorgenti della grafica. Invia solo materiale che hai il diritto di condividere con la licenza applicabile. Escludi percorsi privati, credenziali, dati personali e file generati estranei alla modifica.

Il codice, la documentazione e la grafica originali di TascaBit usano la [GPL-3.0-or-later](LICENSE), come indicato nell’[avviso di licenza](dist/NOTICE.txt). Il font **Pocket Bits** e [il suo generatore](art/pocket-bits.py) usano la [licenza MIT](dist/assets/bubble/pocket-bits.LICENSE.txt). Conserva i relativi avvisi.
