// SPDX-License-Identifier: GPL-3.0-or-later
import {coast,city} from './racing-choice.mjs';
import {rivieraFiles,rivieraArt} from './riviera-art.mjs';
import {metropolisFiles,metropolisArt} from './metropolis-art.mjs';
import {frames as dayFrames} from './riviera-sprites.mjs';
import {frames as nightFrames} from './metropolis-sprites.mjs';
import {coastline} from './racing-surface.mjs';
import {nightRoad} from './metropolis-surface.mjs';

export const riviera={...coast,files:rivieraFiles,art:rivieraArt,frames:dayFrames,road:coastline};
export const metropolis={...city,files:metropolisFiles,art:metropolisArt,frames:nightFrames,road:nightRoad};
export const racingTheme=id=>id===city.id?metropolis:riviera;
