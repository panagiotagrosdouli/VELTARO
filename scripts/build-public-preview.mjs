// Public website preview only. Never copy entire repository or docs/engineering.
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const out = join(root, 'public-site');
const pages = [
  'index.html','about.html','technology.html','labs.html','v1.html',
  'investors.html','collaborate.html','contact.html','privacy.html','terms.html',
  'air.html','ground.html','skycourier.html','safety.html','research-hub.html','early-interest.html'
];
const assets = [
  'favicon.svg','assets/veltaro-studio.css','assets/foundation.css','assets/corporate.css',
  'assets/labs-refresh.css','assets/veltaro-public.css','assets/locale.js','assets/startup-language.js',
  'assets/v1-concept.svg','brand/veltaro-original-wordmark-web.webp','brand/veltaro-original-artwork-web.webp'
];
const permitted = new Set([...pages,...assets]);
const htmls = new Map();
for (const path of pages) {
  let html = readFileSync(join(root,path),'utf8');
  // Do not publish unreviewed external imagery or links to internal evidence.
  html = html.replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/gi, figure =>
    /images\.unsplash\.com/.test(figure) ? '' : figure);
  html = html.replace(/<a\b([^>]*?)\bhref="([^"]+)"([^>]*?)>[\s\S]*?<\/a>/gi,
    (full, before, url, after) => {
      const file = url.split(/[?#]/)[0];
      if (!file || /^(mailto:|tel:)/i.test(file)) return full;
      const privateRepoLink = /^https:\/\/github\.com\/panagiotagrosdouli\/VELTARO(?:\/|$)/i.test(file);
      if (privateRepoLink || (!/^[a-z][a-z0-9+.-]*:/i.test(file) && !permitted.has(file))) {
        return '<a href="index.html#contact">Request research information / Ζητήστε πληροφορίες ↗</a>';
      }
      return full;
    });
  html = html.replace(/<link\b[^>]*rel="canonical"[^>]*>/gi,'')
    .replace(/<meta\b[^>]*property="og:url"[^>]*>/gi,'')
    .replace(/<meta\b[^>]*name="robots"[^>]*>/gi,'')
    .replace('</head>','<meta name="robots" content="noindex,nofollow"></head>');
  // No collection of personal information until owner confirms delivery and privacy review.
  html = html.replace(/<form\b([^>]*?)>[\s\S]*?<\/form>/gi,(_full,attrs) => {
    const id = attrs.match(/\bid="([^"]+)"/i)?.[1];
    return '<div'+(id?' id="'+id+'"':'')+' class="notice" role="note">Preview only: inquiry submissions are not enabled. / Έκδοση προεπισκόπησης: η αποστολή μηνυμάτων δεν είναι ακόμη ενεργή.</div>';
  });
  // Keep the preview notice accurate without presenting it as final legal advice.
  if(path==='privacy.html') html=html.replace(/<h2>Other third-party requests<\/h2>[\s\S]*?(?=<h2>Storage, access and retention<\/h2>)/i,'<h2>Other third-party requests</h2><p>This limited preview omits the external reference photographs and disables inquiry forms. The full site and its third-party services remain subject to owner and legal review.</p>');
  htmls.set(path,html);
}
for (const [path,html] of htmls) {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  if (new Set(ids).size!==ids.length) throw Error('Duplicate IDs: '+path);
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const url=match[1];
    if (/^(https?:|mailto:|tel:|data:)/i.test(url)) continue;
    const [file,fragment] = url.split('#');
    if(file && !permitted.has(file)) throw Error('Disallowed local path: '+path+' '+url);
    if(fragment && (!file || htmls.has(file))) {
      const target=htmls.get(file||path);
      if(![...target.matchAll(/\bid="([^"]+)"/g)].some(m=>m[1]===fragment)) throw Error('Missing anchor: '+path+' '+url);
    }
  }
  if(/<form\b/i.test(html)) throw Error('Unexpected active form: '+path);
}
for(const path of assets) if(!existsSync(join(root,path))) throw Error('Missing asset: '+path);
if(resolve(out)!==resolve(root,'public-site')) throw Error('Invalid output directory');
rmSync(out,{recursive:true,force:true});
mkdirSync(out,{recursive:true});
for(const [path,html] of htmls) writeFileSync(join(out,path),html);
for(const path of assets){mkdirSync(dirname(join(out,path)),{recursive:true});copyFileSync(join(root,path),join(out,path));}
writeFileSync(join(out,'_headers'),'/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
writeFileSync(join(out,'robots.txt'),'User-agent: *\nDisallow: /\n');
console.log('Public preview built: '+pages.length+' HTML pages and '+assets.length+' explicitly allowed assets. No docs, engineering, tests, financial model or internal plans included.');
