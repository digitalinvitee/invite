/* Share pictures (1200 x 630) of the studio's own pages and of the projects.
   Needs Playwright and a server at the root of the site:  python3 -m http.server 8000 &  node tools/og.mjs [name ...]
   studio and websites: the brand look with INVI and TÉ. The others: the words beside the project's own picture. */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const SITE = 'http://localhost:8000/', OUT = new URL('../assets/img/og/', import.meta.url).pathname;
const L = '#F7F7F5', D = '#101010', side = (p) => `right:0;top:0;width:55%;height:100%;object-fit:cover;object-position:${p};`;
/* name, picture, ground, ink, how the picture sits, words, line under them */
const PROJECTS = [
  ['campaigns', 'home/jetour-en-1600', D, L, side('56% 50%'), 'Creative campaigns people can’t wait for', 'For a new shop, product or event'],
  ['invitations', 'play/pack-ready-760', '#D3DDBD', D, side('50% 60%'), 'Digital invitations', 'Weddings, birthdays, company events'],
  ['casa-gelso', 'campaigns/rsvp-1280', '#5A1220', L, side('46% 50%'), 'Casa Gelso', 'Opening campaign'],
  ['jetour', 'home/jetour-en-1600', D, L, side('56% 50%'), 'Jetour', 'Event invitation'],
  ['nexora', 'play/pack-corporate-en-760', '#C3CFDF', D, side('50% 50%'), 'NEXORA', 'Corporate event invitation'],
];
/* name, ground, words, size, pictures */
const cats = '<img style="right:290px;bottom:-250px;width:440px" src="assets/brand/characters/invi/poses/invi-envelope-sly-waist-800.webp"><img style="right:20px;bottom:-60px;width:330px" src="assets/brand/characters/te/poses/te-wishing-happy-640.webp">';
const BRAND = [
  ['studio', '#FFF2A6', 'We make the internet more fun.', 66, cats],
  ['websites', '#BDF2D0', 'Custom websites with personality', 60, null],
];
const only = process.argv.slice(2), wanted = (n) => !only.length || only.includes(n);
const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1200, height: 630 } });
const shoot = async (name) => { await page.evaluate(() => document.fonts.ready); await page.screenshot({ path: `${OUT}share-${name}.jpg`, type: 'jpeg', quality: 88 }); };

let scene = '';
if (wanted('websites')) {   /* the first screen of websites/ is the picture */
  const big = await b.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  await big.goto(`${SITE}websites/`, { waitUntil: 'networkidle' });
  await big.addStyleTag({ content: '.iv-keys, .iv-knock, .iv-paw, .iv-hint, .g-consent { display: none !important; } .iv-site::before { display: none; }' });
  scene = `<img style="right:20px;bottom:0;width:640px" src="data:image/png;base64,${(await big.locator('.iv-solo .iv-stage').screenshot()).toString('base64')}">`;
  await big.close();
}
await page.goto(`${SITE}legal/`);
for (const [name, ground, words, size, pictures] of BRAND.filter(([n]) => wanted(n))) {
  await page.setContent(`<base href="${SITE}"><style>
    @font-face{font-family:Caprasimo;src:url(assets/fonts/brand/caprasimo.woff2)}
    body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:${ground};color:#142B92}
    img{position:absolute} .logo{left:64px;top:52px;width:200px}
    h1{position:absolute;left:64px;bottom:64px;width:${name === 'studio' ? 520 : 410}px;margin:0;font:400 ${size}px/1 Caprasimo;letter-spacing:-.014em;text-wrap:balance}</style>
    <img class="logo" src="assets/brand/logo/invite-wordmark-temp.svg">${pictures || scene}<h1>${words}</h1>`, { waitUntil: 'networkidle' });
  await shoot(name);
}
for (const [name, pic, bg, ink, box, words, line] of PROJECTS.filter(([n]) => wanted(n))) {
  await page.setContent(`<base href="${SITE}"><style>
    @font-face{font-family:Archivo;src:url(assets/fonts/archivo-var.woff2);font-weight:100 900;font-stretch:62% 125%}
    @font-face{font-family:FiraGO;src:url(assets/fonts/firago-700.woff2);font-weight:700}@font-face{font-family:FiraGO;src:url(assets/fonts/firago-500.woff2);font-weight:500}
    body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:${bg};color:${ink};font-family:FiraGO}
    img{position:absolute;${box}-webkit-mask:linear-gradient(90deg,transparent,#000 14%)}
    .t{position:absolute;left:64px;top:0;bottom:0;width:450px;display:flex;flex-direction:column;justify-content:center;gap:26px}
    h1{margin:0;font:600 ${words.length < 12 ? 88 : 56}px/1.04 Archivo;letter-spacing:-.035em}p{margin:0;font:500 26px/1.35 FiraGO}
    b{position:absolute;left:64px;top:48px;font:700 28px/1 FiraGO}</style>
    <img src="assets/img/${pic}.webp"><b>INVITÉ</b><div class="t"><h1>${words}</h1><p>${line}</p></div>`, { waitUntil: 'networkidle' });
  await shoot(name);
}
await b.close();
