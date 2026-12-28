import {setupBlockThemes} from './blocks-scenes.mjs';
setupBlockThemes(theme=>{
  document.querySelector('.blocks .description').textContent=theme.name;
});
