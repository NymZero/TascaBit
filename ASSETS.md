**English** · [Italiano](ASSETS.it.md) · [TascaBit](README.md)

# TascaBit artwork and sound

This guide traces the images and sounds in TascaBit to the files, tools and people behind them. For the licensing terms, see the [project notice](dist/NOTICE.txt) and the [GNU GPL](LICENSE).

## Licenses at a glance

Copyright (C) 2026 The TascaBit Authors

| Material | License |
| --- | --- |
| Original game and interface artwork, animations, sound effects, documentation and artwork generators | [GPL-3.0-or-later](LICENSE) |
| [Pocket Bits font](dist/assets/bubble/pocket-bits.ttf) and [Python generator](art/pocket-bits.py) | [MIT](dist/assets/bubble/pocket-bits.LICENSE.txt) |

The project maintainer confirms that the illustrated backgrounds for Blocks, Bricks and Bubbles, the four pinball table illustrations and the five app icons were generated with ChatGPT specifically for this project. The maintainer supplied no third-party material as input. The GPL grant covers the rights the authors hold in these images and their adaptations. Copyright protection for AI-generated material can vary by jurisdiction.

## Game artwork

The table links each game to its drawing code and any source images it uses. The last column identifies the scripts that produce the home screen artwork.

| Game and themes | How the game draws the scene | Home artwork |
| --- | --- | --- |
| **Live Fuse** · Mine, Factory | The [renderer](dist/livefuse-render.mjs) combines the selected artwork with the arena state and [animation data](dist/livefuse-motion.mjs). | [Covers, icons and previews](art/livefuse/build.mjs) |
| **Racing** · Riviera, Metropolis | The [renderer](dist/racing-render.mjs) combines the shared course with the cars, scenery and instruments of the [selected theme](dist/racing-themes.mjs). | [Covers, icons and previews](art/racing-covers.mjs) |
| **Patrol** · Canyon Cadets, Sonar Squad | [Sprite grids and drawing routines](dist/patrol-art.mjs) define the aircraft, submarine, targets and scenery. | [Patrol covers](art/patrol-covers.mjs) |
| **Maze** · Astro Swerve, Goblin Juke | Both themes use [pixel masks](dist/maze-art.mjs) and the same [21 × 25 map](dist/maze-engine.mjs). | [Maze covers](art/maze-covers.mjs) |
| **Pinball** · Temple Prowl, Rex Rebound, Plunder Tilt, Nitro Sundown | [Drawing code](dist/pinball-art.mjs) selects one quadrant of the [four illustrations](dist/assets/pinball-tables.webp) and adds the playfield details and lettering. | [Four covers and a game icon](dist/assets/home/) supplied as WebP files |
| **Blocks** · Porto Blu, Brass Lift | The [frame generator](art/block-frames.cjs) adapts each illustration for the board. [Porto Blu source](art/porto-blu.png) → [game frame](dist/assets/porto-blu.png) · [Brass Lift source](art/brass-lift.png) → [game frame](dist/assets/brass-lift.png). [Tile code](dist/blocks-art.mjs) draws the pieces. | [Blocks covers](art/block-covers.mjs) |
| **Bricks** · Quasar Dock, Pagoda Splash | [Drawing code](dist/bricks-art.mjs) selects the left or right half of the [background image](dist/assets/brick-worlds.webp) and draws the game elements. | [Bricks covers](art/brick-covers.mjs) |
| **Bubbles** · Bumble Blips, Moon Fair | [Drawing code](dist/bubble-art.mjs) combines one half of the [background image](dist/assets/bubble/worlds.webp) with the characters and bubbles. It draws a distinct symbol for each of the six colours and places the shield around the rim so the symbol stays visible. | [Bubbles covers](art/bubble-covers.mjs) |
| **Caterpillar** · One fixed design | The [game script](dist/caterpillar.js) draws the board, caterpillar and food directly on the canvas. | [Cover](dist/assets/home/caterpillar.webp) and [icon](dist/assets/home/caterpillar-icon.webp) supplied as WebP files |

The [development instructions](README.md#development) explain how to rebuild the two Blocks frames and 49 home screen images, including six for Live Fuse and seven for Racing, with Node.js and `@napi-rs/canvas`. The repository includes no generator for the base illustrations, app icons or the Pinball and Caterpillar covers and icons.

### Live Fuse

The [generator](art/livefuse/build.mjs) draws characters and objects on a 24 × 24 pixel grid. The [terrain code](art/livefuse/terrain.mjs) creates rock walls and metal pipes. The [animation frames](art/livefuse/motion.mjs) show the miner, robot and enemies in motion. The project defines the artwork in code and needs no external source images.

Both themes share the [game engine](dist/livefuse-engine.mjs) and [additional arenas](dist/livefuse-arenas.mjs). The [interface code](dist/livefuse-hud.mjs) draws the pixel lettering for **Live Fuse** and **Dinamite**. The counters use Pocket Bits.

From the project root, run `node art/livefuse/build.mjs` with Node.js and `@napi-rs/canvas` to rebuild the eight files below. The game renders the [theme picker](dist/livefuse-home.mjs) previews using the first arena as a starting point.

| Theme | Sprite sheet (PNG) | Cover (WebP) | Icon (WebP) | Preview (WebP) |
| --- | --- | --- | --- | --- |
| Mine | [`mine.png`](dist/assets/livefuse/mine.png) | [`mine.webp`](dist/assets/home/mine.webp) | [`mine-icon.webp`](dist/assets/home/mine-icon.webp) | [`mine-preview.webp`](dist/assets/home/mine-preview.webp) |
| Factory | [`factory.png`](dist/assets/livefuse/factory.png) | [`factory.webp`](dist/assets/home/factory.webp) | [`factory-icon.webp`](dist/assets/home/factory-icon.webp) | [`factory-preview.webp`](dist/assets/home/factory-preview.webp) |

### Racing

Both themes use the same [course generator](dist/racing-road.mjs) for bends, climbs and descents. The game places [traffic](dist/racing-traffic.mjs) and draws the road in perspective as the car moves.

The two panoramas were generated with ChatGPT for TascaBit using the project's own concept images as references. The artwork generators draw cars, roadside objects and instruments with [shared pixel drawing tools](art/riviera/pixels.mjs). The [score and race displays](dist/racing-art.mjs) use Pocket Bits.

The project's GPL-3.0-or-later license covers the original artwork, artwork generators and sound effects. It applies to the panoramas and their adaptations to the extent that the authors hold rights in them. Pocket Bits and its generator retain their MIT license.

#### Riviera

The [source panorama](art/riviera/panorama.png) shows the sea and a distant village at sunset. The [turquoise convertible](art/riviera/roadster.mjs), [traffic and effects](art/riviera/traffic.mjs), [coastal scenery](art/riviera/coast.mjs) and [analogue instruments](art/riviera/panel.mjs) are separate drawings. During a race, the game renders the [coastal road](dist/racing-surface.mjs) and updates the [gauge needles and speed digits](dist/riviera-art.mjs).

#### Metropolis

The [night skyline](art/metropolis/panorama.png) forms the backdrop for the [silver coupé](art/metropolis/coupe.mjs). The [city artwork](art/metropolis/city.mjs) adapts Riviera's traffic for night driving and adds street lights, towers and an elevated highway. The game draws [reflections on wet asphalt](dist/metropolis-surface.mjs) and updates the [digital instruments](art/metropolis/panel.mjs) through the [dashboard code](dist/metropolis-art.mjs). The marker on the illuminated line shows [progress towards the next checkpoint](dist/metropolis-progress.mjs).

#### Rebuilding Racing artwork

Run these commands in order from the project root with Node.js and `@napi-rs/canvas`. The two theme generators use a [shared script](art/racing-sheet.mjs) to convert the source PNGs to WebP, pack the sprites and record their positions. The last command uses both themes to build the [theme picker](dist/racing-home.mjs) previews and home screen artwork.

| Command | Files generated |
| --- | --- |
| [`node art/riviera/build.mjs`](art/riviera/build.mjs) | [Panorama](dist/assets/racing/riviera/panorama.webp), [52-sprite sheet](dist/assets/racing/riviera/atlas.png) and [coordinates](dist/riviera-sprites.mjs) |
| [`node art/metropolis/build.mjs`](art/metropolis/build.mjs) | [Panorama](dist/assets/racing/metropolis/panorama.webp), [47-sprite sheet](dist/assets/racing/metropolis/atlas.png) and [coordinates](dist/metropolis-sprites.mjs) |
| [`node art/racing-covers.mjs`](art/racing-covers.mjs) | **Riviera** · [Cover](dist/assets/home/riviera.webp), [icon](dist/assets/home/riviera-icon.webp) and [preview](dist/assets/home/riviera-preview.webp)<br>**Metropolis** · [Cover](dist/assets/home/metropolis.webp), [icon](dist/assets/home/metropolis-icon.webp) and previews with the dashboard in [Italian](dist/assets/home/metropolis-preview.webp) and [English](dist/assets/home/metropolis-preview-en.webp) |

## Home screen and app icons

- The [home artwork folder](dist/assets/home/) contains 56 WebP files, including game covers, icons, theme previews and thumbnails of the four layouts. The thumbnails show [Classic](dist/assets/home/classic.webp), [Mini arcade](dist/assets/home/mini.webp), [Best](dist/assets/home/records.webp) and [Last played](dist/assets/home/recent.webp). The [thumbnail generator](art/home-previews.mjs) uses the home screen game order, local covers and icons. It shows Live Fuse with Mine in the first three layouts and Factory in Last played. It does not read player saves.
- The [app icons](dist/assets/icons/) are Joystick, Gamepad, Cabinet (`cabinato`), Pocket Heart (`heart`) and Neon (`arcade-cabinet-v1`). Each comes in 48, 180, 192 and 512 px PNG sizes. The [Apple touch icon](dist/apple-touch-icon.png) is a copy of [Joystick at 180 px](dist/assets/icons/joystick-180.png).
- The home screen defines its interface symbols as [inline SVG](dist/index.html) and styles them with [CSS](dist/arcade.css).

## Sound effects

TascaBit synthesizes game effects in the browser. The [shared Web Audio code](dist/sound.mjs) generates tones and noise and controls how their pitch and volume change over time. The [game effects module](dist/game-sounds.mjs) maps events to sounds for six games. [Pinball](dist/pinball-audio.mjs) has its own effects for impacts, flippers and nudges. TascaBit ships no recorded samples or music tracks and downloads no audio during play.

### Live Fuse sounds

The [Live Fuse audio module](dist/livefuse-audio.mjs) uses Web Audio oscillators and noise to generate the effects. The pitch rises with each crystal you collect in Mine or power cell you collect in Factory. The first push of the cart sounds different from later pushes. Warning sounds follow the fuse closest to detonation.

The [audio tests](tests/sound.test.mjs) compare 21 effects per theme and check that pausing or muting the game also stops scheduled sounds.

### Racing sounds

The [Racing audio module](dist/racing-audio.mjs) synthesizes a four-cylinder engine for Riviera and a six-cylinder engine for Metropolis. The [simulation](dist/racing-engine.mjs) supplies the same RPM to the dashboard and the audio module. Engine pitch follows the revs and the volume dips briefly during gear changes.

Filtered noise and oscillators simulate wind, tyre slip and the hiss of wet pavement in Metropolis. Short cues mark the countdown, start, overtakes, scrapes, collisions, checkpoints, final ten seconds and end of the race.

## Typography

Pocket Bits is the only bundled font. Its generator builds 38 characters from seven-row pixel patterns using `fontTools`. When redistributing the font or generator, keep the [copyright and permission notices](dist/assets/bubble/pocket-bits.LICENSE.txt). The TTF also embeds both notices.

Other font names in the code, including DejaVu Sans and DejaVu Serif, refer to fonts available on the device. The build tools and system fonts retain their own licenses and are distributed separately from TascaBit.

## Documentation images

The project maintainer captured all eight README screenshots on an iPhone. The JPEGs retain the original resolution and pixels without EXIF metadata.

- The Italian interface appears in the [Mini arcade home](docs/screenshots/home-mini-arcade.jpg), the [Customize menu](docs/screenshots/customize.jpg), the [Live Fuse theme picker](docs/screenshots/livefuse-themes.jpg) and the [Mine](docs/screenshots/livefuse-mine.jpg) and [Factory](docs/screenshots/livefuse-factory.jpg) games with touch-only controls. Live Fuse is called Dinamite in Italian.
- The English interface appears on the [Rex Rebound](docs/screenshots/pinball-rex-rebound.jpg) table and in the [Riviera](docs/screenshots/racing-riviera.jpg) and [Metropolis](docs/screenshots/racing-metropolis.jpg) races.

The [TascaBit banner](docs/images/tascabit.svg) combines Pocket Bits lettering, the Canyon Cadets plane and the home screen hearts. The [social preview](docs/images/social-preview.png) adds the caption “Nine games. One arcade in your pocket.” and nine icons in the default home screen order. Live Fuse uses the miner from the [Mine sprite sheet](dist/assets/livefuse/mine.png). Racing uses the turquoise convertible from the [Riviera sprite sheet](dist/assets/racing/riviera/atlas.png). The other seven icons come from the [home screen](dist/assets/home/).

To rebuild the 1280 × 640 PNG locally, run [`node art/social-preview.mjs`](art/social-preview.mjs) from the project root with `@napi-rs/canvas` available.

## Contributing artwork or sound

Follow the [contributing guide](CONTRIBUTING.md). Include the source files and record the creator, origin, tools, edits, license and any required attribution here. For generated assets, identify the tool and any third-party inputs.
