import fs from 'fs';
const content = fs.readFileSync('src/App.tsx', 'utf8');
const lines = content.split('\n');
// We want to delete line 2332 and 2333 (1-indexed)
// So indices 2331 and 2332 (0-indexed)
lines.splice(2331, 2);
fs.writeFileSync('src/App.tsx', lines.join('\n'));
