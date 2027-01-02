<p align="center"><img src="dist/assets/icons/joystick-48.png" width="22" alt=""> &nbsp; <strong>English</strong> · <a href="README.it.md">Italiano</a></p>

# <img src="docs/images/tascabit.svg" width="100%" alt="TascaBit">

<p align="center"><strong>Nine games. One arcade in your pocket.</strong></p>

TascaBit is a free, open source collection of arcade games for your browser. Blast a path through rock, race along the coast or try a new pinball table. No account, ads or in-app purchases.

<p align="center">
  <a href="docs/screenshots/home-mini-arcade.jpg"><img src="docs/screenshots/home-mini-arcade.jpg" width="30.45%" alt="Mini arcade showing all nine games, with Live Fuse (Dinamite) paused in Mine at the top"></a>
  <a href="docs/screenshots/pinball-rex-rebound.jpg"><img src="docs/screenshots/pinball-rex-rebound.jpg" width="30.03%" alt="Rex Rebound pinball table with a dinosaur, two ramps and the Play button"></a>
  <a href="docs/screenshots/customize.jpg"><img src="docs/screenshots/customize.jpg" width="33.52%" alt="Customize menu showing the four home layouts with Mini arcade selected"></a>
</p>
<p align="center"><em>Mini arcade &nbsp;·&nbsp; Rex Rebound &nbsp;·&nbsp; Customize</em></p>

[Play locally](#play-locally) · [Games and controls](#games-and-controls) · [Gallery](#make-it-yours) · [Add to Home Screen](#add-to-home-screen) · [Privacy](#privacy-and-saves) · [Changelog](CHANGELOG.md) · [Development](#development) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Licenses](#licenses)

## Play locally

Download and extract the project or clone the repository. From the project root, run this command with Python 3.7 or later.

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open [TascaBit on this computer](http://127.0.0.1:8765/) and choose a game. Keep the terminal open while you play. Press `Ctrl+C` in the terminal to stop the server.

This command makes [`dist/`](dist/) available only on your computer. Opening `index.html` directly from disk can prevent the browser from loading JavaScript modules and translations. The app needs no build step, backend or database.

## Games and controls

On the TascaBit home screen, tap a cover to open a game. Choose from **18 themes** across eight of the nine games. Caterpillar has a fixed look. Each game keeps one high score across its themes.

| Game | How to play | Themes |
| --- | --- | --- |
| <a href="dist/assets/home/mine.webp"><img src="dist/assets/home/mine.webp" width="116" alt="Miner in a yellow helmet beside the tracks"></a><br>**[Live Fuse](#live-fuse)** | Plant timed charges and take cover around a corner. Collect five crystals or power cells before time runs out. Every fourth level, you also have to defeat the guardian. | Mine · Factory |
| <a href="dist/assets/home/riviera.webp"><img src="dist/assets/home/riviera.webp" width="116" alt="Racing cover with a turquoise convertible on the coast"></a><br>**Racing** | The car accelerates automatically. Drag left or right to steer and overtake. Each checkpoint you reach in time earns you extra seconds and 500 points. | Riviera · Metropolis |
| <a href="dist/assets/home/patrol.webp"><img src="dist/assets/home/patrol.webp" width="116" alt="Cover for Patrol"></a><br>**Patrol** | Hold and drag to move and fire. Clear each wave before it reaches you. | Canyon Cadets · Sonar Squad |
| <a href="dist/assets/home/maze.webp"><img src="dist/assets/home/maze.webp" width="116" alt="Cover for Maze"></a><br>**Maze** | Swipe before a junction to queue a turn. Collect dots and grab a star to turn the tables on your pursuers. | Astro Swerve · Goblin Juke |
| <a href="dist/assets/home/plunder-tilt.webp"><img src="dist/assets/home/plunder-tilt.webp" width="116" alt="Cover for Pinball"></a><br>**Pinball** | Hold **Launch** and release. Tap either side to work its pair of flippers and light the targets. | Temple Prowl · Rex Rebound · Plunder Tilt · Nitro Sundown |
| <a href="dist/assets/home/blocks.webp"><img src="dist/assets/home/blocks.webp" width="116" alt="Cover for Blocks"></a><br>**Blocks** | Drag a piece sideways, tap to rotate and swipe down to speed up its fall. Fill a row to clear it. | Porto Blu · Brass Lift |
| <a href="dist/assets/home/bricks.webp"><img src="dist/assets/home/bricks.webp" width="116" alt="Cover for Bricks"></a><br>**Bricks** | Tap and release to launch. Drag the paddle and use its edges to angle the ball towards the last bricks. | Quasar Dock · Pagoda Splash |
| <a href="dist/assets/home/bubble.webp"><img src="dist/assets/home/bubble.webp" width="116" alt="Cover for Bubbles"></a><br>**Bubbles** | Drag to aim and release to shoot. Bounce shots off the walls to match three or more bubbles of the same colour. | Bumble Blips · Moon Fair |
| <a href="dist/assets/home/caterpillar.webp"><img src="dist/assets/home/caterpillar.webp" width="116" alt="Cover for Caterpillar"></a><br>**Caterpillar** | Swipe to collect food and avoid your tail. Cross an edge to reappear on the opposite side. | Fixed design |

<details>
<summary><strong>Keyboard controls</strong></summary>

Start a game and give the play area focus. To pause, press `Esc` or use the on-screen pause button. Some shortcuts depend on which element has keyboard focus. In Caterpillar, `Esc` won’t pause the game while a button has focus.

| Game | Keys |
| --- | --- |
| Live Fuse | Move with the arrow keys or `W` `A` `S` `D`. Press `Space` to plant a charge and `P` or `Esc` to pause or resume. |
| Racing | Use `←` `→` or `A` `D` to steer and `Esc` to pause or resume. When no button or link has focus, press `Space` or `Enter` to start or resume the race. |
| Patrol | `←` `→` move, `Space` fires |
| Maze and Caterpillar | Arrow keys or `W` `A` `S` `D` steer |
| Pinball | `←` `→` or `A` `D` operate the flippers. Hold and release `Space` to launch, then press it to nudge the table |
| Blocks | `←` `→` move, `↓` speeds up the fall, `↑` or `X` rotates clockwise, `Z` rotates counterclockwise, `Space` drops the piece |
| Bricks | `←` `→` or `A` `D` move the paddle, `Space` launches |
| Bubbles | `←` `→` aim, `Space` shoots |

</details>

<details>
<summary><strong>Bubbles · Drops, shields and bonus missions</strong></summary>

Keep the bubbles above the pink line. The counter shows how many misses you have left before the board drops one row. The board also drops after **15 seconds** without aiming or shooting. Pause if you need a break.

Every fifth level has a special layout. A shield absorbs the first match. Match the bubble again to pop it, or cut its connection to the ceiling to make it fall with its shield intact.

Complete the optional mission and clear the board for **500 extra points**. You can still advance without the bonus. Open the pause menu to check the objective in **Bumble Blips** or **Moon Fair**.

</details>

### Live Fuse

Choose your controls before you play or while paused. You can move in four directions.

| Controls | Move | Plant a charge |
| --- | --- | --- |
| **D-pad** | Press a direction on the pad. | Press the charge button. |
| **Drag + button** | Drag on the arena. | Press the charge button. |
| **Touch only** | Drag on the arena. | Tap the arena. You can tap with a second finger while moving. |

**Watch the cart.** Your first push along the tracks lights a four-second fuse. Further pushes move the cart without restarting the countdown. A nearby blast can set it off early.

From level two onwards, levels without a guardian offer an optional objective worth 500 to 1,250 extra points. For example, push the cart once on level 2 and clear the level to earn 500 extra points. Pause to check your progress.

## Make it yours

Open **Theme** on the home screen and select a game to change its artwork. In Maze and Caterpillar, tap **Arrows** if you prefer direction buttons to swipes.

In **Theme → Live Fuse**, choose **Mine** to hunt for crystals as a miner or **Factory** to collect power cells as a tracked robot. You can switch themes while paused and resume the same game. Both themes share one high score.

<p align="center">
  <a href="docs/screenshots/livefuse-themes.jpg"><img src="docs/screenshots/livefuse-themes.jpg" width="34.95%" alt="Live Fuse theme picker with Mine selected next to Factory"></a>
  <a href="docs/screenshots/livefuse-mine.jpg"><img src="docs/screenshots/livefuse-mine.jpg" width="29.78%" alt="Mine with touch-only controls. The miner has collected four of five crystals and planted a charge below the tracks."></a>
  <a href="docs/screenshots/livefuse-factory.jpg"><img src="docs/screenshots/livefuse-factory.jpg" width="29.27%" alt="Factory with touch-only controls. The robot has collected four of five power cells. A charge sits on the tracks."></a>
</p>
<p align="center"><em>Live Fuse on iPhone (Dinamite in Italian) &nbsp;·&nbsp; Theme picker &nbsp;·&nbsp; Mine &nbsp;·&nbsp; Factory</em></p>

In **Theme → Racing**, choose **Riviera** for a coastal drive at sunset with analogue gauges or **Metropolis** for a night race with a digital dashboard. You can also switch themes while paused. Both themes share the same saved race and high score.

<p align="center">
  <a href="docs/screenshots/racing-riviera.jpg"><img src="docs/screenshots/racing-riviera.jpg" width="38.38%" alt="Riviera on stage 11, with a turquoise convertible rounding a coastal bend at sunset and analogue gauges below"></a>
  <a href="docs/screenshots/racing-metropolis.jpg"><img src="docs/screenshots/racing-metropolis.jpg" width="39.62%" alt="Stage 1 of Metropolis, with a silver coupé on a wet, neon-lit road. The marker on the digital dashboard shows progress towards the next checkpoint."></a>
</p>
<p align="center"><em>Racing on iPhone &nbsp;·&nbsp; Riviera &nbsp;·&nbsp; Metropolis</em></p>

<details>
<summary><strong>Compare all 18 game themes</strong></summary>

These are the previews from the theme picker and the covers of the four pinball tables. Select an image to see it at full size.

| Game | Theme | Theme |
| --- | :---: | :---: |
| Live Fuse | <a href="dist/assets/home/mine-preview.webp"><img src="dist/assets/home/mine-preview.webp" width="160" alt="Miner and cart on tracks among crystals, rocks and lanterns"></a><br>**Mine** | <a href="dist/assets/home/factory-preview.webp"><img src="dist/assets/home/factory-preview.webp" width="160" alt="Tracked robot on rails among drones, pipes and electrical arcs"></a><br>**Factory** |
| Racing | <a href="dist/assets/home/riviera-preview.webp"><img src="dist/assets/home/riviera-preview.webp" width="160" alt="A turquoise convertible on a palm-lined coastal road at sunset"></a><br>**Riviera** | <a href="dist/assets/home/metropolis-preview-en.webp"><img src="dist/assets/home/metropolis-preview-en.webp" width="160" alt="A silver coupé on a wet city street lit by neon signs"></a><br>**Metropolis** |
| Patrol | <a href="dist/assets/home/canyon-cadets-preview.webp"><img src="dist/assets/home/canyon-cadets-preview.webp" width="160" alt="A biplane over the canyon at sunset"></a><br>**Canyon Cadets** | <a href="dist/assets/home/sonar-squad-preview.webp"><img src="dist/assets/home/sonar-squad-preview.webp" width="160" alt="A submarine among the corals"></a><br>**Sonar Squad** |
| Maze | <a href="dist/assets/home/astro-swerve-preview.webp"><img src="dist/assets/home/astro-swerve-preview.webp" width="160" alt="A yellow spacecraft in a blue maze"></a><br>**Astro Swerve** | <a href="dist/assets/home/goblin-juke-preview.webp"><img src="dist/assets/home/goblin-juke-preview.webp" width="160" alt="A green goblin in a purple maze"></a><br>**Goblin Juke** |
| Pinball | <a href="dist/assets/home/temple-prowl.webp"><img src="dist/assets/home/temple-prowl.webp" width="216" alt="Golden feline mask and green bumpers"></a><br>**Temple Prowl** | <a href="dist/assets/home/rex-rebound.webp"><img src="dist/assets/home/rex-rebound.webp" width="216" alt="Red dinosaur and fiery targets"></a><br>**Rex Rebound** |
| Pinball | <a href="dist/assets/home/plunder-tilt.webp"><img src="dist/assets/home/plunder-tilt.webp" width="216" alt="Pirate skull and blue bumpers"></a><br>**Plunder Tilt** | <a href="dist/assets/home/nitro-sundown.webp"><img src="dist/assets/home/nitro-sundown.webp" width="216" alt="Sports car against a pink sunset"></a><br>**Nitro Sundown** |
| Blocks | <a href="dist/assets/home/porto-blu-preview.webp"><img src="dist/assets/home/porto-blu-preview.webp" width="160" alt="Colourful blocks by a coastal village"></a><br>**Porto Blu** | <a href="dist/assets/home/brass-lift-preview.webp"><img src="dist/assets/home/brass-lift-preview.webp" width="160" alt="Metal blocks in a brass lift shaft"></a><br>**Brass Lift** |
| Bricks | <a href="dist/assets/home/quasar-dock-preview.webp"><img src="dist/assets/home/quasar-dock-preview.webp" width="160" alt="Rows of bricks above a space station"></a><br>**Quasar Dock** | <a href="dist/assets/home/pagoda-splash-preview.webp"><img src="dist/assets/home/pagoda-splash-preview.webp" width="160" alt="A pagoda by a waterfall at sunset"></a><br>**Pagoda Splash** |
| Bubbles | <a href="dist/assets/home/bumble-blips-preview.webp"><img src="dist/assets/home/bumble-blips-preview.webp" width="160" alt="A bee under a canopy of bubbles"></a><br>**Bumble Blips** | <a href="dist/assets/home/moon-fair-preview.webp"><img src="dist/assets/home/moon-fair-preview.webp" width="160" alt="Bubbles over a moonlit funfair"></a><br>**Moon Fair** |

</details>

For the home screen, choose a layout under **Theme**. You can browse large cards or a pixel art grid, compare high scores or put your last game first.

| Classic | Mini arcade | Best | Last played |
| :---: | :---: | :---: | :---: |
| <a href="dist/assets/home/classic.webp"><img src="dist/assets/home/classic.webp" width="146" alt="Large game cards in a single column"></a> | <a href="dist/assets/home/mini.webp"><img src="dist/assets/home/mini.webp" width="146" alt="Grid of pixel art covers"></a> | <a href="dist/assets/home/records.webp"><img src="dist/assets/home/records.webp" width="146" alt="High scores beside each game on a light background"></a> | <a href="dist/assets/home/recent.webp"><img src="dist/assets/home/recent.webp" width="146" alt="The last game played above the list"></a> |

- **Language** — Under **Settings → Language**, choose **English**, **Italiano** or **Automatic**. Automatic uses Italian when the browser’s primary language is Italian and English otherwise.
- **Sound** — **Settings → Sound effects** controls all nine games. The speaker button in each game changes the same setting.

## Add to Home Screen

Open TascaBit in your phone’s browser using a web address the phone can reach. The local address above only works on the computer running the server.

The default icon is **Joystick**. Before installing TascaBit, choose your preferred icon in **Settings → App icon**. Tap **How to add it to your Home Screen** to open the page for that icon.

<p align="center">
  <a href="dist/assets/icons/joystick-180.png"><img src="dist/assets/icons/joystick-180.png" width="17%" title="Joystick" alt="Red joystick on yellow"></a>
  <a href="dist/assets/icons/gamepad-180.png"><img src="dist/assets/icons/gamepad-180.png" width="17%" title="Gamepad" alt="Purple pixel art controller"></a>
  <a href="dist/assets/icons/cabinato-180.png"><img src="dist/assets/icons/cabinato-180.png" width="17%" title="Cabinet" alt="Turquoise arcade cabinet"></a>
  <a href="dist/assets/icons/heart-180.png"><img src="dist/assets/icons/heart-180.png" width="17%" title="Pocket Heart" alt="Pixel heart in a blue pocket"></a>
  <a href="dist/assets/icons/arcade-cabinet-v1-180.png"><img src="dist/assets/icons/arcade-cabinet-v1-180.png" width="17%" title="Neon" alt="Glowing green arcade cabinet"></a>
</p>
<p align="center"><em>Joystick&nbsp;· Gamepad&nbsp;· Cabinet&nbsp;· Pocket&nbsp;Heart&nbsp;·&nbsp;Neon</em></p>

- **iPhone and iPad** — In Safari, tap **Share → Add to Home Screen**. Enable **Open as Web App** if available, check the icon and tap **Add**.
- **Android** — In Chrome, open **⋮** and choose **Add to Home screen** or **Install app**. Confirm the installation or create a shortcut if that is the only option.

**To change the icon from the installed app**, open **Settings → App icon**, choose a new icon and tap **Copy link**. Paste the link into the address bar in Safari or Chrome, open it and follow the steps above. Before removing the old shortcut, open the new one and check that the icon is correct and your saved games are available.

Menu labels and installation options vary by browser. Changing the icon may leave existing shortcuts unchanged. Adding a shortcut does not guarantee offline play.

## Privacy and saves

The home screen shows the latest new game or major game update once per browser profile. Tap **Try it now** to open the game or close the notice. If you see the installation guide first, the announcement waits until you next open the home screen.

TascaBit saves progress automatically during play, on pause and when leaving a game. On the home screen, a small circle with two vertical bars on a game’s cover or icon marks a **Game in progress**. Reopen that game and choose **Resume game**. Choosing **New game** asks for confirmation before replacing your progress.

High scores, saves and preferences stay in your browser profile for the current site. Other people using that profile can see them. There is no cloud sync. When the browser blocks persistent storage, some data may last only until you close the tab.

Under **Settings → Privacy and data** you can reset high scores, reset preferences, delete saved games and backups, or clear all app data.

> **Clearing site data deletes your local progress.** Uninstalling the web app may also remove it. A different browser or site address can have separate storage.

The app includes no analytics or trackers and never sends scores to a server. The hosting provider handles web requests and may keep access logs. **Copy link** writes only the installation link to the clipboard.

See [Privacy and local data](PRIVACY.md) for what is stored and how to erase it. To report a vulnerability, follow the [private reporting instructions](SECURITY.md).

## Development

The app uses HTML, CSS and JavaScript modules. It draws the games with Canvas, synthesises sound effects with Web Audio and stores local data with Web Storage. Five web app manifests share the same app ID and offer different icons.

| Path | Contents |
| --- | --- |
| [`dist/index.html`](dist/index.html) | Home screen and settings |
| [`dist/`](dist/) | Nine game pages, engines, rendering, controls, shared modules and manifests |
| [`dist/assets/`](dist/assets/) | Local artwork, icons and font |
| [`dist/languages/en.json`](dist/languages/en.json) | English translations keyed by the Italian text in HTML and JavaScript |
| [`art/`](art/) | Artwork sources, cover generators and the font generator |
| [`tests/`](tests/) | Automated tests using the built-in Node.js test runner |

Keep `data-announce` on just one game card in `dist/index.html`. Translate the message in `dist/languages/en.json`. For a **new game**, omit `data-update` and the notice uses the card’s `data-game` ID. For a **major update**, add `data-update="1.2.0"` using the relevant version. Keep this value unchanged for minor fixes. The browser remembers the last game and the last update separately.

### Updates on GitHub Pages

The manual Pages workflow runs [the packaging script](scripts/prepare-pages.mjs) after the checks, including in test-only mode. It builds a separate copy of `dist/` and adds a shared revision to local resource URLs and game navigation. A change to any site file updates the revision automatically. Installation links and saved games stay the same.

A browser may briefly show the previous home screen until its cached copy expires. Reopen the home screen later and keep your site data. To inspect the package locally, run `node scripts/prepare-pages.mjs ../tascabit-pages` with Node.js 24 and serve the resulting directory. Choose a new directory each time.

### Tests

From the project root, run the following command with Node.js (tested with version 24).

```sh
node --test tests/*.test.mjs
```

The tests cover game logic, themes, saves and recovery, high scores, languages, audio, settings, privacy, icons and manifests. To check a translation change on its own, run `node --test tests/language.test.mjs`.

<details>
<summary><strong>Regenerating game artwork</strong></summary>

The app includes the finished images. To rebuild them, make `@napi-rs/canvas` available locally to Node.js and run the relevant commands from the project root. They overwrite generated artwork. For Blocks, rebuild the frames before the covers.

```sh
node art/block-frames.cjs
node art/block-covers.mjs
node art/brick-covers.mjs
node art/bubble-covers.mjs
node art/maze-covers.mjs
node art/patrol-covers.mjs
```

For Live Fuse, [the generator](art/livefuse/build.mjs) builds both sprite sheets, covers, icons and previews for [Mine and Factory](ASSETS.md#live-fuse) in one pass.

```sh
node art/livefuse/build.mjs
```

For Racing, build both themes before generating the covers, icons and previews. Each theme build rewrites its panorama, sprite sheet and sprite coordinates.

```sh
node art/riviera/build.mjs
node art/metropolis/build.mjs
node art/racing-covers.mjs
```

After updating the game list or cover art, run [`node art/home-previews.mjs`](art/home-previews.mjs) to refresh the four home layout thumbnails in the theme picker and both READMEs.

Both Blocks themes use the same 10 × 18 board. Both Maze themes use the same 21 × 25 map. Its 303 walkable squares each have at least two exits even without the side tunnel.

</details>

### Pocket Bits

[**Pocket Bits**](dist/assets/bubble/pocket-bits.ttf) is the only font bundled with TascaBit. Its [Python generator](art/pocket-bits.py) draws 38 characters from seven-row patterns. To regenerate the TTF, install `fontTools` (tested with 4.61.1) and run `python3 art/pocket-bits.py` from the project root.

## Contributing

Bug reports, translation fixes, new themes and original games are welcome. The [contributing guide](CONTRIBUTING.md) explains how to report a bug, test a change and submit a pull request.

## Licenses

Copyright (C) 2026 The TascaBit Authors

TascaBit is free software. You may redistribute and modify it under the [GNU General Public License](LICENSE) as published by the Free Software Foundation, version 3 or, at your option, any later version (`GPL-3.0-or-later`). This covers the original code, graphics, animations, sound effects, artwork generators, tests and documentation. TascaBit comes without warranty to the extent permitted by law. The app includes the [license notice](dist/NOTICE.txt) and [full GPL text](dist/LICENSE.txt).

**Pocket Bits and its generator** are separately licensed under the [MIT License](dist/assets/bubble/pocket-bits.LICENSE.txt). Keep their copyright and permission notices when redistributing them. The TTF also embeds both notices.

See [Artwork and sound](ASSETS.md) for the sources, creation tools and licenses of individual assets.

## Credits

The TascaBit Authors used AI tools to help with development, testing and documentation.
