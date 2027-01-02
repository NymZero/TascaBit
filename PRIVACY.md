**English** · [Italiano](PRIVACY.it.md) · [TascaBit](README.md)

# Privacy and local data

TascaBit runs in your browser without an account. The app uses no cookies, advertising or analytics of its own. It stores your scores, saves and preferences in the browser and does not upload the contents of that storage. There is no cloud backup or sync between devices.

## What stays in your browser

| Data | Purpose |
| --- | --- |
| High scores | Show one personal best per game across its themes. |
| Saved games | Resume a game from its state, including the score. A timestamp and revision help distinguish saves. When space permits, the app keeps a backup to recover from an unreadable save. |
| Preferences | Remember language, sound, home layout, game themes, app icon, arrow controls, the Live Fuse control scheme and the last game played. |
| Installation guide | Remember that the welcome guide has already appeared. |
| Home screen notices | Store the ID of the last new game announced and, separately, the game ID and version of the last update shown. Closing a notice without playing still counts as seeing it. |

TascaBit uses browser storage with keys beginning with `tascabit-`. Persistent data in `localStorage` has no expiry set by the app. It can remain until replaced or deleted, or until the browser clears it. If storage is full or blocked, some data can fall back to `sessionStorage` for the current tab. Other changes may last only on the current page. **Saving can fail if neither store is available.**

Data belongs to a browser profile and an origin (scheme, host and port). Another browser, device or installed copy may have separate storage. Anyone using the same profile may see your progress. Other pages on the same origin can access the same persistent storage, even under a different path.

### Live Fuse

Mine and Factory share a high score and one saved game, including progress towards the bonus objective. The browser stores your [theme and controls](dist/livefuse-choice.mjs) separately under `tascabit-livefuse-theme` and `tascabit-livefuse-controls`. You can reset these preferences without losing your game.

If you played the beta on the same site in the same browser profile, the [upgrade script](dist/livefuse-beta.mjs) looks for earlier data and converts it locally. It does not transfer data between sites or devices.

## How to delete data

On the home screen, open **Settings → Privacy and data** or **Theme → Privacy**. Choose an action and confirm it.

| Action | Effect |
| --- | --- |
| **Reset high scores** | Resets all records. Saves and preferences remain. Resuming a game only updates its record after you earn more points. |
| **Reset preferences** | Restores defaults and forgets the last game played. Keeps scores, saves and the record of which notices have appeared. Reopen games to apply the defaults. |
| **Delete saved games** | Deletes saves and their backups for all games. Scores and preferences remain. |
| **Clear all app data** | Removes all of the above. The welcome guide and notices about new games and updates may appear again. |

**Deletion cannot be undone.** Close other game tabs first. If the app reports an incomplete operation, check site storage permissions and try again. As a last resort, clear site data in your browser. This may also remove data from other applications on the same origin. Repeat separately for any other profile or installation with its own storage.

## Network and device access

- Your browser requests pages, scripts, artwork, translations and other files from the site serving the app. Its operator may log your IP address, request time, browser details and requested paths. Requests for specific files can reveal which game, theme, language or icon you chose. The operator sets its own logging, cookie and retention policies. Clearing app data does not delete server logs.
- The app uses the browser language for **Automatic**, checks the platform to show installation instructions and detects standalone mode. Sound effects are generated locally. Playing requires no camera, microphone or location access.
- **Copy link** writes the installation address for the selected icon to your clipboard when you tap it. If writing fails, the app displays the address for manual copying. It never reads your clipboard.

For technical details, see [save handling](dist/save-state.mjs), [data removal](dist/clear-data.mjs) and [security reporting](SECURITY.md). Avoid sharing saved games or browser storage in public bug reports.
