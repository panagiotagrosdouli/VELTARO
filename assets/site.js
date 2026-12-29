const root=document.documentElement,nodes=[...document.querySelectorAll('[data-en]')];
nodes.forEach(n=>n.dataset.el=n.textContent);
const titleEl=document.title,titleEn=root.dataset.title||titleEl,lang=document.getElementById('language');
function setLanguage(l){root.lang=l;nodes.forEach(n=>n.textContent=n.dataset[l]);document.title=l==='en'?titleEn:titleEl;
 if(lang){lang.textContent=l==='en'?'ΕΛ':'EN';lang.setAttribute('aria-label',l==='en'?'Αλλαγή σε ελληνικά':'Switch to English')}
 try{localStorage.setItem('veltaro-robotics-language',l)}catch{}
 document.dispatchEvent(new Event('languagechange'))}
if(lang)lang.addEventListener('click',()=>setLanguage(root.lang==='en'?'el':'en'));
let saved;try{saved=localStorage.getItem('veltaro-robotics-language')}catch{}
if(saved==='en'&&nodes.length)setLanguage('en');
const menu=document.querySelector('.menu'),nav=document.getElementById('nav');
if(menu){const set=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};
 menu.addEventListener('click',()=>set(!nav.classList.contains('open')));
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>set(false)));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);menu.focus()}})}
