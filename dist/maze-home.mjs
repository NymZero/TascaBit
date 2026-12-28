import {setupMazeThemes} from './maze-themes.mjs';
setupMazeThemes(theme=>{
  document.querySelector('.maze .description').textContent=theme.name;
});
