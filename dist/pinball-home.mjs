import {setupTables} from './pinball-themes.mjs';

setupTables(table => {
  document.querySelector('.pinball .description').textContent = table.name;
});
