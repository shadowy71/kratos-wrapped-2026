const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const output = path.join(root, 'dist');

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const file of ['index.html', 'app.js', 'background.js', 'style.css']) {
  fs.copyFileSync(path.join(root, file), path.join(output, file));
}

fs.cpSync(path.join(root, 'public', 'media'), path.join(output, 'media'), { recursive: true });
fs.cpSync(path.join(root, 'public', 'fonts'), path.join(output, 'fonts'), { recursive: true });
console.log('Built static site in dist/');
