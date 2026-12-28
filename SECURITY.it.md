[English](SECURITY.md) · **Italiano** · [TascaBit](README.it.md)

# Sicurezza di TascaBit

## Segnalare una vulnerabilità in privato

Se un problema può esporre dati, consentire l’esecuzione di codice non attendibile o aggirare una protezione, **evita di inserire dettagli in issue, discussioni e pull request pubbliche**.

1. Nel repository GitHub apri **Security → Advisories → Report a vulnerability**, se il pulsante è disponibile.
2. Se la segnalazione privata non è disponibile, usa un contatto riservato indicato da chi gestisce il progetto. Se manca anche questo, apri una issue pubblica con la sola domanda «Come posso contattare in privato chi gestisce il progetto per una segnalazione di sicurezza?».
3. Attendi di avere un canale privato prima di condividere dettagli tecnici. Se il problema riguarda un sito specifico o una copia modificata, avvisa in privato anche il relativo gestore.

Per errori di gioco, traduzioni e altri problemi ordinari, consulta [Come contribuire](CONTRIBUTING.it.md).

## Cosa includere nella segnalazione privata

- Pagina o gioco interessato, versione o commit se li conosci e modalità di utilizzo, nel browser o come web app installata.
- Browser, sistema operativo ed eventuali impostazioni rilevanti per il salvataggio dei dati.
- Risultato atteso, comportamento osservato, persone potenzialmente coinvolte e passaggi minimi per riprodurre il problema con dati di prova tuoi.
- Eventuali soluzioni temporanee. Rimuovi dagli allegati dati personali, credenziali, indirizzi privati e informazioni estranee alla segnalazione.

Usa un profilo del browser separato e una copia sotto il tuo controllo. Evita prove su altri giocatori o servizi in produzione. Concorda con chi gestisce il progetto quando rendere pubblici i dettagli.

## Protezioni e limiti

| Ambito | Come interviene TascaBit |
| --- | --- |
| Salvataggi locali | Il [caricamento](dist/save-state.mjs) verifica lunghezza, formato, gioco e versione. I [controlli specifici di ogni gioco](dist/save-validation.mjs) verificano lo stato prima del ripristino. Questi controlli non impediscono di alterare i punteggi. |
| Interfaccia | L’app inserisce le [traduzioni](dist/language.mjs) come testo. Il [selettore delle icone](dist/app-icon.js) accetta solo gli identificativi previsti. |
| Pagine | Ogni pagina HTML include una Content Security Policy e la regola no-referrer. Se la pagina è incorporata in un’altra pagina, lo [script di protezione](dist/guard.js) nasconde l’interfaccia e disabilita le interazioni. |

Sia le persone che usano lo stesso profilo del browser sia gli script eseguiti sulla stessa origine possono accedere ai dati salvati e modificarli. [Privacy e dati locali](PRIVACY.it.md) spiega quali dati vengono salvati e come eliminarli.

## Verifiche per chi ospita l’app

- Servi solo [`dist/`](dist/) tramite HTTPS. Usa un’origine dedicata se sullo stesso host ci sono applicazioni che non controlli. Percorsi diversi sulla stessa origine condividono la memoria del browser.
- Confronta le intestazioni delle risposte HTTP con [`dist/_headers`](dist/_headers). Alcuni servizi di hosting ignorano questo file. Se il servizio lo consente, configura intestazioni equivalenti.
- Verifica la home, un gioco e una pagina di installazione. In particolare, `frame-ancestors` richiede un’intestazione HTTP. Il tag meta e lo script di protezione non possono impostarla. Controlla anche le restrizioni sui permessi, la protezione dei tipi MIME e l’uso obbligatorio di HTTPS.

Il server locale indicato nel README serve per lo sviluppo e non applica le regole di `_headers`.
