import {setupPatrolThemes} from './patrol-themes.mjs';
setupPatrolThemes(theme=>{
  document.querySelector('.patrol .description').textContent=theme.name;
});
