// Make an offline HTML preview; no network, forms or private company documents.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = p => readFileSync(join(root,p),'utf8');
const data = (p,mime) => 'data:'+mime+';base64,'+readFileSync(join(root,p)).toString('base64');
let html=read('index.html');
html=html.replace('<link rel="icon" href="favicon.svg">','<link rel="icon" href="'+data('favicon.svg','image/svg+xml')+'">')
.replace('<link rel="stylesheet" href="assets/robotics.css">','<style>'+read('assets/robotics.css')+'\n.legacy-anchor{display:block;height:0}.offline-legal{padding:45px 0;background:#090e14}.offline-legal details{padding:16px 0;border-bottom:1px solid #36424c}.offline-legal summary{cursor:pointer;color:#dfc398}.offline-legal p{max-width:800px;color:#b8c4c9}</style>')
.replace('<script src="assets/robotics.js"></script>','<script>'+read('assets/robotics.js')+'</script>')
.replaceAll('src="assets/r1-robotics-concept.svg"','src="'+data('assets/r1-robotics-concept.svg','image/svg+xml')+'"')
.replaceAll('src="brand/veltaro-original-wordmark-web.webp"','src="'+data('brand/veltaro-original-wordmark-web.webp','image/webp')+'"')
.replaceAll('src="brand/veltaro-original-artwork-web.webp"','src="'+data('brand/veltaro-original-artwork-web.webp','image/webp')+'"')
.replaceAll('href="privacy.html"','href="#offline-privacy"')
.replaceAll('href="terms.html"','href="#offline-terms"');
const legal=(path,id,title)=>{const main=read(path).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1].replace(/<a href="index.html">[\s\S]*?<\/a>/g,'');return '<details id="'+id+'"><summary>'+title+'</summary>'+main+'</details>'};
html=html.replace('</footer>','</footer><section class="offline-legal"><div class="shell">'+legal('privacy.html','offline-privacy','Privacy / Απόρρητο')+legal('terms.html','offline-terms','Terms / Όροι')+'</div></section>');
html=html.replace('</body>','<script>document.querySelectorAll(\'a[href^="#offline-"]\').forEach(a=>a.addEventListener("click",()=>{const d=document.querySelector(a.getAttribute("href"));if(d)d.open=true}));</script></body>');
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
if(new Set(ids).size!==ids.length)throw Error('duplicate IDs');
for(const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)){const x=m[1];if(x.startsWith('#')){if(!ids.includes(x.slice(1)))throw Error('broken anchor: '+x)}else if(!x.startsWith('data:'))throw Error('unexpected network or local dependency: '+x)}
if(/<form\b/i.test(html))throw Error('Unexpected active form');
mkdirSync(join(root,'preview'),{recursive:true});
writeFileSync(join(root,'preview/VELTARO-Robotics.html'),html);
console.log('PASS offline preview: '+ids.length+' unique IDs; all assets embedded; no external dependencies.');
