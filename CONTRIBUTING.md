**English** · [Italiano](CONTRIBUTING.it.md) · [TascaBit](README.md)

# Contributing to TascaBit

Bug reports, translation fixes, artwork and code are welcome. For a possible vulnerability or unintended disclosure of data, follow the [private reporting instructions](SECURITY.md) before opening a public issue or pull request.

## Report a bug or suggest a change

Check existing issues first. For a bug, copy the following list into an issue and fill in the relevant items.

- **Where** — game, theme or menu, language and version or commit if known.
- **Environment** — device, operating system, browser version, browser tab or installed app.
- **Steps** — start from the home screen and describe the controls you used.
- **Expected and actual result** — include how often it happens and whether it also happens in a new game.

Crop personal information from screenshots. Keep private links, browser storage and saved games out of public reports. See [Privacy](PRIVACY.md). For a new game or a major change, describe the player experience and discuss the idea before investing in a large patch.

## Run the project

Work on a branch in your fork. From the repository root, serve the finished app with Python 3.7 or later.

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open [the local home screen](http://127.0.0.1:8765/). Stop the server with `Ctrl+C`. Use a separate browser profile for tests that change or erase data. No build step is needed to play.

## Choose the relevant checks

| If you change… | Check… |
| --- | --- |
| Gameplay or controls | Touch and keyboard input, pause, resume, game over and high scores. For a theme change, verify that switching themes preserves the current game. |
| Saves or settings | Reload, resume, backup recovery, storage being blocked, two open tabs and the relevant reset controls. Keep new stored keys under `tascabit-` and update [data removal](dist/clear-data.mjs) and both privacy guides. |
| Interface text | Update the Italian source and the matching entry in [the English catalogue](dist/languages/en.json). Keep numbered placeholders intact. Check Automatic, Italiano and English, including narrow screens. |
| Artwork or sound | Use local assets. Check scaling and the sound toggle where relevant. Follow the [artwork instructions](README.md#development) if regenerating covers. |
| Documentation | Keep the English and Italian versions in sync. Check relative links, image paths and descriptive alt text. Keep documentation images in [`docs/`](docs/). |

For code changes, add or update tests in [`tests/`](tests/) where applicable. Run the full suite from the repository root using Node.js (tested with version 24).

```sh
node --test tests/*.test.mjs
```

Keep the default Node.js isolation setting, which runs each test file in a separate process. With `--test-isolation=none`, browser mocks in one file can interfere with tests in other files.

Keep the app free of trackers and external runtime dependencies. Preserve the [security controls](SECURITY.md) and check affected screens in both languages.

## Submit a pull request

1. Keep the change focused. Explain the problem, your approach and any effect on existing saves.
2. List tests and devices used, and note anything you could not verify. Include before-and-after screenshots for visible changes when useful.
3. Credit the source and license of contributed assets and include the source files for artwork. Submit only material you have the right to share under the applicable license. Exclude private paths, credentials, personal data and unrelated generated files.

TascaBit’s original code, documentation and artwork use [GPL-3.0-or-later](LICENSE), as described in the [license notice](dist/NOTICE.txt). The **Pocket Bits** font and [its generator](art/pocket-bits.py) use the [MIT License](dist/assets/bubble/pocket-bits.LICENSE.txt). Preserve their notices.
