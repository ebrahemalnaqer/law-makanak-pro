// بيجمع الموقع كله في صفحة واحدة مضغوطة، ويقسمها على خلايا ورقة "ملف الموقع".
// وبيعمل كمان فولدر out/hosting: الموقع كله، ومعاه صفحة لكل مشكلة ودرس (pages.js)، يترفع على أي استضافة.
// لو SHEET_URL متسجل في إعدادات الاستضافة، بيتحط مكان اللي في sync.js.
// التشغيل: node google-sheet/build.js
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8')
  .replace(/^const SHEET_URL = .*/m, l => process.env.SHEET_URL ? `const SHEET_URL = ${JSON.stringify(process.env.SHEET_URL)};` : l);
const out = path.join(__dirname, 'out/hosting');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const { count, home } = require('./pages.js')(root, out);
const full = read('index.html').replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${read('style.css')}</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${read(f)}</script>`)
  .replace('<main id="app">', () => `<main id="app">${home}`);
// جوجل سكريبت بيرفض بعض وسوم meta، فبنشيلها من نسخته بس.
const html = full.replace(/<meta name="(viewport|description)"[^>]*>\n/g, '').replace(/<meta property[^>]*>\n/g, '');
const packed = zlib.gzipSync(html, { level: 9 }).toString('base64');
fs.writeFileSync(path.join(out, 'index.html'), full);
fs.copyFileSync(path.join(root, 'cover.png'), path.join(out, 'cover.png'));
fs.writeFileSync(path.join(__dirname, 'out/site.html'), html);
fs.writeFileSync(path.join(__dirname, 'out/site.csv'), packed.match(/.{1,40000}/g).map(x => `z:${x}`).join('\n') + '\n');
console.log(`${html.length} حرف، ${packed.length} بعد الضغط، و${count} صفحة لجوجل`);
