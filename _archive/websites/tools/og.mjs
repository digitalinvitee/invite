/* Share pictures (1200 × 630): one layout for every page, the words of the page beside its own 3D scene.
   Needs Playwright and a server at the root of the site:  python3 -m http.server 8123 &  node tools/og.mjs   */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const SITE = 'http://localhost:8123/', OUT = new URL('../assets/img/og/', import.meta.url).pathname;
/* name, picture (%l is the language), ground, ink, how the picture sits, English words, Georgian words */
const L = '#F7F7F5', D = '#101010', full = 'left:0;top:0;width:100%;height:100%;object-fit:cover;', side = (p) => `right:0;top:0;width:55%;height:100%;object-fit:cover;object-position:${p};`;
const P = [
  ['studio', 'home/ring-web-1200', L, D, 'right:-40px;top:20px;width:760px;height:608px;', 'Websites, digital campaigns and <em>invitations</em>', 'ვებსაიტები, კამპანიები და <em>მოსაწვევები</em>'],
  ['websites', 'home/kai-1600', '#2B1E14', L, side('33% 50%'), 'Websites that <em>sell for you</em>', 'საიტი, რომელიც <em>თქვენს ნაცვლად ყიდის</em>'],
  ['campaigns', 'home/jetour-%l-1600', D, L, side('56% 50%'), 'Campaigns people <em>wait for</em>', 'კამპანია: <em>გელოდებიან, სანამ გახსნით</em>'],
  ['invitations', 'play/pack-ready-760', '#D3DDBD', D, side('50% 60%'), 'Digital <em>invitations</em>', 'ციფრული <em>მოსაწვევები</em>'],
  ['casa-gelso', 'campaigns/rsvp-1280', '#5A1220', L, side('46% 50%'), 'Casa Gelso', 'Casa Gelso'],
  ['jetour', 'home/jetour-%l-1600', D, L, side('56% 50%'), 'Jetour', 'Jetour'],
  ['nexora', 'play/pack-corporate-%l-760', '#C3CFDF', D, side('50% 50%'), 'NEXORA', 'NEXORA'],
];
const SUB = {
  studio: ['Fixed prices, ready in days', 'ფიქსირებული ფასი, მზადაა დღეებში'], websites: ['Website design in Tbilisi', 'ვებსაიტის დამზადება თბილისში'],
  campaigns: ['For a new shop, product or event', 'ახალი მაღაზიის, პროდუქტის ან ღონისძიებისთვის'], invitations: ['Weddings, birthdays, company events', 'ქორწილი, დაბადების დღე, კორპორატიული'],
  'casa-gelso': ['Opening campaign', 'გახსნის კამპანია'], jetour: ['Event invitation', 'ღონისძიების მოსაწვევი'], nexora: ['Corporate event invitation', 'კორპორატიული მოსაწვევი'],
};
const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(SITE + 'legal/');
for (const [name, pic, bg, ink, box, en, ka] of P) for (const l of ['en', 'ka']) {
  const words = l === 'ka' ? ka : en, fade = box.includes('55%');
  await page.setContent(`<base href="${SITE}"><style>
    @font-face{font-family:Archivo;src:url(assets/fonts/archivo-var.woff2);font-weight:100 900;font-stretch:62% 125%}
    @font-face{font-family:FiraGO;src:url(assets/fonts/firago-700.woff2);font-weight:700}@font-face{font-family:FiraGO;src:url(assets/fonts/firago-500.woff2);font-weight:500}
    body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:${bg};color:${ink};font-family:FiraGO}
    img{position:absolute;${box}${fade ? '-webkit-mask:linear-gradient(90deg,transparent,#000 14%)' : ''}}
    .t{position:absolute;left:64px;top:0;bottom:0;width:${name === 'studio' ? 470 : 450}px;display:flex;flex-direction:column;justify-content:center;gap:26px}
    h1{margin:0;font:${l === 'ka' ? '700 50px/1.16 FiraGO' : '600 60px/1.04 Archivo,FiraGO'};letter-spacing:${l === 'ka' ? 0 : '-.035em'};${words.length < 12 ? 'font-size:88px;' : ''}}
    em{font-style:normal;color:${name === 'studio' ? '#C75F38' : 'inherit'}}p{margin:0;font:500 26px/1.35 FiraGO}
    b{position:absolute;left:64px;top:48px;font:700 28px/1 FiraGO}</style>
    <img src="assets/img/${pic.replace('%l', l)}.webp"><b>INVITÉ</b><div class="t"><h1>${words}</h1><p>${SUB[name][l === 'ka' ? 1 : 0]}</p></div>`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${OUT}share-${name}${l === 'ka' ? '-ka' : ''}.jpg`, type: 'jpeg', quality: 86 });
}
await b.close();
