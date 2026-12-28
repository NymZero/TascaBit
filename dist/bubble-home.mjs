import {setupBubbleThemes} from './bubble-themes.mjs';
setupBubbleThemes(theme=>{
  document.querySelector('.bubble .description').textContent=theme.name;
});
