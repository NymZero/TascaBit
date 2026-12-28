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
| **Patrol** · Canyon Cadets, Sonar Squad | [Sprite grids and drawing routines](dist/patrol-art.mjs) define the aircraft, submarine, targets and scenery. | [Patrol covers](art/patrol-covers.mjs) |
| **Maze** · Astro Swerve, Goblin Juke | Both themes use [pixel masks](dist/maze-art.mjs) and the same [21 × 25 map](dist/maze-engine.mjs). | [Maze covers](art/maze-covers.mjs) |
| **Pinball** · Temple Prowl, Rex Rebound, Plunder Tilt, Nitro Sundown | [Drawing code](dist/pinball-art.mjs) selects one quadrant of the [four illustrations](dist/assets/pinball-tables.webp) and adds the playfield details and lettering. | [Four covers and a game icon](dist/assets/home/) supplied as WebP files |
| **Blocks** · Porto Blu, Brass Lift | The [frame generator](art/block-frames.cjs) adapts each illustration for the board. [Porto Blu source](art/porto-blu.png) → [game frame](dist/assets/porto-blu.png) · [Brass Lift source](art/brass-lift.png) → [game frame](dist/assets/brass-lift.png). [Tile code](dist/blocks-art.mjs) draws the pieces. | [Blocks covers](art/block-covers.mjs) |
| **Bricks** · Quasar Dock, Pagoda Splash | [Drawing code](dist/bricks-art.mjs) selects the left or right half of the [background image](dist/assets/brick-worlds.webp) and draws the game elements. | [Bricks covers](art/brick-covers.mjs) |
| **Bubbles** · Bumble Blips, Moon Fair | [Drawing code](dist/bubble-art.mjs) combines one half of the [background image](dist/assets/bubble/worlds.webp) with the characters and bubbles. | [Bubbles covers](art/bubble-covers.mjs) |
| **Caterpillar** · One fixed design | The [game script](dist/caterpillar.js) draws the board, caterpillar and food directly on the canvas. | [Cover](dist/assets/home/caterpillar.webp) and [icon](dist/assets/home/caterpillar-icon.webp) supplied as WebP files |

The [development instructions](README.md#development) explain how to rebuild the two Blocks frames and 32 home images with Node.js and `@napi-rs/canvas`. The scripts use the existing illustrations as inputs. The repository includes no generator for the base illustrations, app icons, home layout thumbnails or the Pinball and Caterpillar covers and icons.

## Home screen and app icons

- The [home artwork folder](dist/assets/home/) contains 43 WebP files, including game covers, icons, theme previews and thumbnails of the four layouts. The thumbnails show [Classic](dist/assets/home/classic.webp), [Mini arcade](dist/assets/home/mini.webp), [Best](dist/assets/home/records.webp) and [Last played](dist/assets/home/recent.webp). The Sonar Squad label in the Classic and Mini arcade thumbnails was updated locally using ImageMagick and Liberation Sans.
- The [app icons](dist/assets/icons/) are Joystick, Gamepad, Cabinet (`cabinato`), Pocket Heart (`heart`) and Neon (`arcade-cabinet-v1`). Each comes in 48, 180, 192 and 512 px PNG sizes. The [Apple touch icon](dist/apple-touch-icon.png) is a copy of [Neon at 180 px](dist/assets/icons/arcade-cabinet-v1-180.png).
- The home screen defines its interface symbols as [inline SVG](dist/index.html) and styles them with [CSS](dist/arcade.css).

## Sound effects

All seven games synthesize their effects in the browser. The [shared Web Audio code](dist/sound.mjs) generates tones and noise and controls how their pitch and volume change over time. The [game effects module](dist/game-sounds.mjs) maps events to sounds for six games. [Pinball](dist/pinball-audio.mjs) has its own effects for impacts, flippers and nudges. TascaBit ships no recorded samples or music tracks and downloads no audio during play.

## Typography

Pocket Bits is the only bundled font. Its generator builds 38 characters from seven-row pixel patterns using `fontTools`. When redistributing the font or generator, keep the [copyright and permission notices](dist/assets/bubble/pocket-bits.LICENSE.txt). The TTF also embeds both notices.

Other font names in the code, including DejaVu Sans and DejaVu Serif, refer to fonts available on the device. The build tools and system fonts retain their own licenses and are distributed separately from TascaBit.

## Documentation images

The project maintainer captured the [Mini arcade home](docs/screenshots/home-mini-arcade.jpg), [Rex Rebound](docs/screenshots/pinball-rex-rebound.jpg) and [Customize menu](docs/screenshots/customize.jpg) on an iPhone. The READMEs use the supplied JPEG files unchanged.

The [TascaBit banner](docs/images/tascabit.svg) combines Pocket Bits lettering, the Canyon Cadets plane and the home screen hearts. The [social preview](docs/images/social-preview.png) adds the seven game icons and a Pocket Bits caption. Both were assembled locally with scripts for the documentation.

## Contributing artwork or sound

Follow the [contributing guide](CONTRIBUTING.md). Include the source files and record the creator, origin, tools, edits, license and any required attribution here. For generated assets, identify the tool and any third-party inputs.
