[English](PRIVACY.md) · **Italiano** · [TascaBit](README.it.md)

# Privacy e dati locali

TascaBit funziona nel browser senza un account. L’app non imposta cookie e non include pubblicità o strumenti di analisi. Salva record, partite e preferenze nel browser e non invia a un server il contenuto di questa memoria. Non ci sono copie di sicurezza nel cloud né sincronizzazione tra dispositivi.

## Cosa resta nel browser

| Dati | A cosa servono |
| --- | --- |
| Record | Mostrare un unico punteggio migliore per ciascun gioco, condiviso tra i suoi temi. |
| Partite salvate | Riprendere una partita dal suo stato, punteggio compreso. Data, ora e identificativo di revisione distinguono i salvataggi. Se c’è spazio, l’app conserva una copia di sicurezza per recuperare una partita il cui salvataggio principale è illeggibile. |
| Preferenze | Ricordare lingua, audio, aspetto della home, temi dei giochi, icona dell’app, frecce, modalità di controllo di Dinamite e ultimo gioco aperto. |
| Guida all’installazione | Ricordare che la guida iniziale è già apparsa. |
| Avvisi nella home | Ricordare l’identificativo dell’ultimo nuovo gioco presentato e, separatamente, il gioco e la versione dell’ultimo aggiornamento mostrato. L’avviso risulta visto anche se lo chiudi senza giocare. |

TascaBit usa la memoria del browser con chiavi che iniziano per `tascabit-`. L’app non imposta una scadenza per i dati persistenti in `localStorage`. Questi dati possono restare in memoria finché non vengono sostituiti o cancellati. Se lo spazio è esaurito o l’accesso è bloccato, alcuni dati possono essere salvati in `sessionStorage` per la scheda corrente. Altre modifiche possono valere solo per la pagina aperta. **Se entrambi gli spazi sono indisponibili, il salvataggio può fallire.**

I dati sono legati al profilo del browser e all’origine del sito (protocollo, host e porta). Un altro browser, dispositivo o una copia installata possono avere uno spazio separato. Chi usa lo stesso profilo può vedere i tuoi progressi. Altre pagine sulla stessa origine possono accedere alla stessa memoria persistente, anche se hanno percorsi diversi.

### Dinamite

Miniera e Fabbrica condividono un record e una partita salvata, inclusi i progressi dell’obiettivo bonus. Il browser memorizza separatamente il [tema e i comandi](dist/livefuse-choice.mjs) con le chiavi `tascabit-livefuse-theme` e `tascabit-livefuse-controls`. Puoi ripristinare queste preferenze senza perdere la partita.

Se hai giocato alla beta sullo stesso sito e nello stesso profilo, la [procedura di aggiornamento](dist/livefuse-beta.mjs) cerca i dati precedenti e li converte in locale. Non trasferisce dati tra siti o dispositivi.

## Come eliminare i dati

Dalla home apri **Impostazioni → Privacy e dati** oppure **Tema → Privacy**. Scegli un’azione e confermala.

| Azione | Effetto |
| --- | --- |
| **Azzera i record** | Azzera tutti i record. Mantiene partite e preferenze. Quando riprendi una partita, il record si aggiorna solo dopo aver guadagnato altri punti. |
| **Ripristina le preferenze** | Ripristina i valori predefiniti e dimentica l’ultimo gioco aperto. Mantiene record, partite e le informazioni sugli avvisi già mostrati. Riapri i giochi per applicare le modifiche. |
| **Elimina partite salvate** | Elimina le partite e le copie di sicurezza di tutti i giochi. Mantiene record e preferenze. |
| **Cancella tutti i dati dell’app** | Elimina tutti i dati indicati sopra. La guida iniziale e gli avvisi di nuovi giochi e aggiornamenti potrebbero ricomparire. |

**La cancellazione è irreversibile.** Prima chiudi le altre schede di gioco. Se l’app segnala un’operazione incompleta, verifica i permessi di archiviazione del sito e riprova. Come ultima opzione, cancella i dati del sito dal browser. Potresti eliminare anche i dati di altre applicazioni sulla stessa origine. Ripeti l’operazione per ogni altro profilo o installazione con memoria separata.

## Connessione e accesso al dispositivo

- Il browser richiede pagine, script, grafica, traduzioni e altri file al sito che ospita l’app. Il gestore può registrare indirizzo IP, orario, informazioni sul browser e percorsi richiesti. Le richieste di file specifici possono rivelare quale gioco, tema, lingua o icona hai scelto. Il gestore decide come trattare registri, cookie e tempi di conservazione. Cancellare i dati dell’app non elimina i registri del server.
- L’app usa la lingua del browser in modalità **Automatica**, riconosce la piattaforma per mostrare le istruzioni di installazione e verifica se è aperta come web app. Genera gli effetti sonori sul dispositivo. Per giocare non serve accedere a fotocamera, microfono o posizione.
- Quando tocchi **Copia link**, l’app scrive negli appunti l’indirizzo di installazione dell’icona scelta. Se la copia non riesce, mostra l’indirizzo per copiarlo a mano. L’app non legge mai gli appunti.

Per i dettagli tecnici consulta [gestione dei salvataggi](dist/save-state.mjs), [cancellazione dei dati](dist/clear-data.mjs) e [segnalazioni di sicurezza](SECURITY.it.md). Evita di condividere partite salvate o contenuti della memoria del browser nelle segnalazioni pubbliche.
