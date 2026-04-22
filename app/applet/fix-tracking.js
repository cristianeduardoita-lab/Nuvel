const fs = require('fs');
let text = fs.readFileSync('src/App.tsx', 'utf8');
text = text.replace(/ tracking-\[0\.04em\]/g, '');
text = text.replace(/ text-\[10px\]/g, ' text-[11px]');
fs.writeFileSync('src/App.tsx', text);
