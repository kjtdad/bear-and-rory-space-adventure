import fs from 'fs';
import path from 'path';

const dir = path.dirname(new URL(import.meta.url).pathname);
const read = rel => fs.readFileSync(path.join(dir, rel), 'utf8');

const css = read('src/styles.css');
const jsFiles = [
  'src/data.js',
  'src/audio.js',
  'src/art.js',
  'src/canvasArt.js',
  'src/screens/title.js',
  'src/screens/hangar.js',
  'src/screens/map.js',
  'src/screens/flight.js',
  'src/screens/moon.js',
  'src/screens/sun.js',
  'src/screens/mercury.js',
  'src/screens/venus.js',
  'src/screens/mars.js',
  'src/screens/europa.js',
  'src/screens/saturn.js',
  'src/screens/uranus.js',
  'src/screens/neptune.js',
  'src/screens/kuiper.js',
  'src/screens/oort.js',
  'src/app.js'
];
const js = jsFiles.map(f => `\n/* ---- ${f} ---- */\n` + read(f)).join('\n');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="description" content="Bear & Rory's Solar System Adventure — Solo or Co-op! Explore from Earth to Pluto, the Kuiper Belt, and the Oort Cloud!">
  <meta name="theme-color" content="#213462">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <link rel="manifest" href="manifest.json">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%23213462'/%3E%3Ctext x='32' y='44' text-anchor='middle' font-size='36'%3E%F0%9F%9A%80%3C/text%3E%3C/svg%3E">
  <title>Bear &amp; Rory’s Solar System Adventure</title>
  <style>
${css}
  </style>
</head>
<body>
  <div id="app"></div>
  <div id="powerboost-toast" class="powerboost-toast" aria-live="polite">⚡ COPILOT POWER BOOST!</div>
  <div id="autosave-toast" class="autosave-toast" aria-live="polite">💾 Saved!</div>
  <div id="sr-live" class="visually-hidden" aria-live="polite"></div>

  <dialog id="mission-log-dialog" closedby="any" aria-labelledby="mission-log-title"></dialog>
  <dialog id="manage-saves-dialog" closedby="any" aria-labelledby="manage-saves-title"></dialog>

  <script>
(function () {
  'use strict';
${js}
})();
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
console.log('Built Extended Edition index.html successfully (' + Math.round(html.length / 1024) + ' KB)');
