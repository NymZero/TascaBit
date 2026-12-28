import {setupBrickThemes} from './brick-themes.mjs';
setupBrickThemes(theme=>{
  document.querySelector('.bricks .description').textContent=theme.name;
});
