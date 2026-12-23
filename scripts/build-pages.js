'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {readLedger, buildOverview} = require('../server');
const overview = buildOverview(readLedger());
const source = path.join(__dirname, '../public');
const docs = path.join(__dirname, '../docs');
const read = name => fs.readFileSync(path.join(source, name), 'utf8');
const write = (name, data) => fs.writeFileSync(path.join(docs, name), data);

// Keep the Pages-only font and portrait assets in docs between builds.
const html = read('index.html')
  .replace(/  <link rel="preconnect"[\s\S]*?display=swap" rel="stylesheet">/,
           '  <link rel="stylesheet" href="./fonts/fonts.css">')
  .replace('https://media.api-sports.io/football/players/874.png', './player.png')
  .replace('href="/styles.css"', 'href="./styles.css"')
  .replace('src="/app.js"', 'src="./app.js"');
write('index.html', html);
write('styles.css', read('styles.css'));
write('app.js', read('app.js').replace("'/api/overview'", "'./overview.json'"));
write('overview.json', JSON.stringify(overview, null, 2) + '\n');
write('.nojekyll', '');
fs.mkdirSync(path.join(docs, 'videos'), {recursive:true});
for (const file of fs.readdirSync(path.join(source, 'videos'))) {
  if (/\.(mp4|webm)$/i.test(file)) {
    fs.copyFileSync(path.join(source, 'videos', file), path.join(docs, 'videos', file));
  }
}
