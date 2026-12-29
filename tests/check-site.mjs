// Launch-page checks. Legacy showroom-specific assertions were removed when the homepage was redesigned.
import {readFileSync,existsSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const pages=['index.html','collaborate.html','privacy.html','terms.html','cockpit-concept.html','early-interest.html','labs.html','labs-sample.html','contact.html'];
let failures=0;
function check(ok,label){console.log((ok?'PASS':'FAIL')+' '+label);if(!ok)failures++}
const read=name=>readFileSync(resolve(root,name),'utf8');
for(const page of pages){
  const html=read(page);
  const ids=[...html.matchAll(/\bid=["']([^"']+)["']/g)].map(x=>x[1]);
  check(ids.length===new Set(ids).size,page+' unique IDs');
  const anchors=[...html.matchAll(/href=["']#([^"']+)["']/g)].map(x=>x[1]);
  check(anchors.every(a=>ids.includes(a)),page+' internal anchors');
  for(const match of html.matchAll(/(?:href|src)=["']([^"']+)["']/g)){
    const link=match[1].split('#')[0];
    if(link && !/^(https?:|mailto:|tel:|data:|\/)/.test(link))check(existsSync(resolve(root,link)),page+' local path '+link);
  }
}
const home=read('index.html'),interest=read('early-interest.html'),privacy=read('privacy.html'),cockpit=read('cockpit-concept.html');
// Validate cross-page fragments as well as same-document anchors.
for(const page of pages){
 const html=read(page);
 for(const match of html.matchAll(/href=["']([^"']+\.html#[^"']+)["']/g)){
  const [target,fragment]=match[1].split('#');
  if(existsSync(resolve(root,target))){
   const targetHtml=readFileSync(resolve(root,target),'utf8');
   check([...targetHtml.matchAll(/\bid=["']([^"']+)["']/g)].some(x=>x[1]===fragment),page+' cross-page anchor '+match[1]);
  }
 }
 for(const match of html.matchAll(/<a\b([^>]*target=["']_blank["'][^>]*)>/gi))
  check(/\brel=["'][^"']*\bnoopener\b[^"']*\b noreferrer\b|\brel=["'][^"']*\bnoreferrer\b[^"']*\bnoopener\b/i.test(match[1]),page+' secure new-tab link');
 check(/<title>[^<]+<\/title>/i.test(html),page+' unique page title present');
 if(!['index.html','privacy.html','terms.html','contact.html'].includes(page)){
 check(/<meta\s+name=["']description["']\s+content=["'][^"']{40,}["']/i.test(html),page+' meta description present');
 check(/<link\s+rel=["']canonical["']\s+href=["']https:\/\/panagiotagrosdouli\.github\.io\/VELTARO\/[^"']*["']/i.test(html),page+' GitHub Pages canonical');
 check(/<meta\s+property=["']og:url["']\s+content=["']https:\/\/panagiotagrosdouli\.github\.io\/VELTARO\/[^"']*["']/i.test(html),page+' Open Graph URL');
 check(/<meta\s+name=["']twitter:card["']\s+content=["']summary["']/i.test(html),page+' social card');
 }else if(page!=='contact.html')check(html.includes('name="robots" content="noindex,nofollow"'),page+' preview indexing disabled');
}
const css=read('assets/site.css'),testModule=read('assets/robot-test.mjs');
for(const path of ['privacy.html','terms.html'])check(home.includes('href="'+path+'"'),'homepage legal link '+path);
for(const path of ['collaborate.html','early-interest.html','labs.html'])check(existsSync(resolve(root,path)),'retained research route '+path);
for(const id of ['test','r1','vision','company','contact'])check(home.includes('id="'+id+'"'),'homepage section '+id);
for(const path of ['assets/site.css','assets/site.js','assets/robot-test.mjs','assets/r1-studio.jpg','assets/r1-warehouse.jpg','assets/r1-detail.jpg','brand/wordmark-ink.svg'])check(home.includes('"'+path+'"')&&existsSync(resolve(root,path)),'site asset '+path);
check(home.includes('δεν έχει κατασκευαστεί ακόμη')&&home.includes('has not been built yet'),'R1 is disclosed as not built, in both languages');
check(home.includes('τρισδιάστατη απεικόνιση')&&home.includes('3D rendering'),'R1 image is labelled as a rendering');
check(testModule.includes('days:250,share:.7')&&home.includes('250 ημέρες')&&home.includes('70%')&&home.includes('€7.000'),'robot test publishes its assumptions');
check(css.includes('prefers-reduced-motion:reduce'),'reduced motion preference');
check(css.includes(':focus-visible'),'keyboard focus styling');
check(css.includes('@media(max-width:860px)'),'mobile layout');
check(!/<form\b/i.test(home),'homepage has no form');
check(read('research-hub.html').includes('href="early-interest.html"'),'customer research route retained');
check(read('research-hub.html').includes('href="collaborate.html"'),'collaboration route retained');
check(home.includes('name="viewport"'),'responsive viewport');
check(!home.includes('VISION SYSTEM / 2070'),'no speculative milestone year');
check(/<form\b[^>]*id="interest-form"[^>]*>/.test(interest),'customer form exists');
check(interest.includes('method="POST"') && interest.includes('action="https://formsubmit.co/panagiotagrosdouli@gmail.com"'),'customer form POST recipient');
check((interest.match(/<\/form>/g)||[]).length===1,'customer form closed');
for(const field of ['name','email','message','_subject','research_profile','use_case','research_contact_consent','_captcha','_autoresponse']){
  check(interest.includes('name="'+field+'"'),'customer form '+field);
}
check(interest.includes('href="privacy.html"'),'customer form consent notice');
check(home.includes('href="contact.html"'),'homepage links to contact page');
const contact=read('contact.html');
check(contact.includes('id="contact-form"')&&contact.includes('action="https://formsubmit.co/panagiotagrosdouli@gmail.com"')&&contact.includes('href="mailto:panagiotagrosdouli@gmail.com'),'contact page has a form and an email fallback');
check(!contact.includes('index.html#message-form'),'contact page does not loop back to the homepage');
check(existsSync(resolve(root,'v1-evidence-dashboard.html')),'engineering evidence dashboard exists');
const dashboard=read('v1-evidence-dashboard.html');
check(dashboard.includes('name="robots" content="noindex,follow"'),'engineering dashboard is excluded from search indexing');
check(dashboard.includes('id="dependency-body"')&&dashboard.includes('id="subsystems"'),'engineering dashboard data regions');
check(privacy.includes('veltaro-robotics-language'),'preview preference disclosure');
check(privacy.includes('FormSubmit')&&!privacy.includes('no active contact forms'),'privacy notice discloses the active forms');
for(const mode of ['road','site','config','review','service'])check(cockpit.includes('data-mode="'+mode+'"'),'cockpit mode '+mode);
const sitemap=read('sitemap.xml'),robots=read('robots.txt');
check(robots.includes('Sitemap: https://panagiotagrosdouli.github.io/VELTARO/sitemap.xml'),'robots sitemap');
for(const route of ['','early-interest.html','collaborate.html','cockpit-concept.html','privacy.html','labs.html'])check(sitemap.includes('https://panagiotagrosdouli.github.io/VELTARO/'+route+'</loc>'),'sitemap route '+(route||'home'));
for(const [label,html,path] of [['interest',interest,'early-interest.html']]){
 const url='https://panagiotagrosdouli.github.io/VELTARO/'+path;
 check(html.includes('rel="canonical" href="'+url+'"'),label+' canonical');
 check(html.includes('property="og:url" content="'+url+'"'),label+' social url');
 check(html.includes('property="og:description"'),label+' social description');
}
const labs=read('labs.html');
check(labs.includes('VELTARO LABS'),'LABS page identity');
check(labs.includes('V1'),'LABS/V1 long-term research distinction');
check(labs.includes('href="contact.html"')&&!labs.includes('index.html#message-form'),'LABS links straight to the contact page');
check(labs.includes('href="labs-sample.html"'),'LABS links to the sample study');
check(!/<form\\b/i.test(labs),'LABS introduces no unverified new form');
console.log(failures?'Failures: '+failures:'Static checks passed. Form delivery, accessibility and legal review still require manual verification.');
if(failures)process.exitCode=1;

