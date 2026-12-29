const root=document.documentElement,nodes=[...document.querySelectorAll('[data-en]')];
nodes.forEach(n=>n.dataset.el=n.textContent);
const alts=[...document.querySelectorAll('[data-alt-en]')],titleEl=document.title,titleEn=root.dataset.title||titleEl,lang=document.getElementById('language');
alts.forEach(n=>n.dataset.altEl=n.alt);
function setLanguage(l){root.lang=l;nodes.forEach(n=>n.textContent=n.dataset[l]);alts.forEach(n=>n.alt=l==='en'?n.dataset.altEn:n.dataset.altEl);document.title=l==='en'?titleEn:titleEl;
 if(lang){lang.textContent=l==='en'?'Ελληνικά':'English';lang.lang=l==='en'?'el':'en';lang.setAttribute('aria-label',l==='en'?'Αλλαγή σε ελληνικά':'Switch to English')}
 try{localStorage.setItem('veltaro-robotics-language',l)}catch{}
 document.dispatchEvent(new Event('languagechange'))}
if(lang)lang.addEventListener('click',()=>setLanguage(root.lang==='en'?'el':'en'));
// ?lang=en or ?lang=el in a shared link wins, then the visitor's last choice, then the browser language.
let start=new URLSearchParams(location.search).get('lang');try{start=start||localStorage.getItem('veltaro-robotics-language')}catch{}
if(!/^(el|en)$/.test(start||''))start=(navigator.language||'el').toLowerCase().startsWith('el')?'el':'en';
if(start==='en')setLanguage('en');
const menu=document.querySelector('.menu'),nav=document.getElementById('nav');
if(menu){const set=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};
 menu.addEventListener('click',()=>set(!nav.classList.contains('open')));
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>set(false)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);menu.focus()}})}
