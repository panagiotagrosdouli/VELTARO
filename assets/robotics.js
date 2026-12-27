const menu=document.querySelector('.menu');
const nav=document.querySelector('#nav');
const language=document.querySelector('#language');

function closeMenu(restoreFocus=false){
  if(!menu||!nav)return;
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded','false');
  if(restoreFocus)menu.focus();
}

if(menu&&nav){
  menu.addEventListener('click',()=>{
    const open=nav.classList.toggle('open');
    menu.setAttribute('aria-expanded',String(open));
  });
  nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>closeMenu()));
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&nav.classList.contains('open'))closeMenu(true);
  });
  matchMedia('(max-width:820px)').addEventListener('change',()=>closeMenu());
}

function setLanguage(lang){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-en][data-el]').forEach(element=>{element.textContent=element.dataset[lang];});
  document.querySelectorAll('[data-alt-en][data-alt-el]').forEach(element=>{element.alt=element.dataset[lang==='el'?'altEl':'altEn'];});
  if(language){
    language.textContent=lang==='en'?'ΕΛ':'EN';
    language.lang=lang==='en'?'el':'en';
    language.setAttribute('aria-label',lang==='en'?'Switch to Greek':'Switch to English');
  }
  if(nav)nav.setAttribute('aria-label',lang==='en'?'Main navigation':'Κύρια πλοήγηση');
  document.title=lang==='en'?'VELTARO — Useful intelligence, made physical.':'VELTARO — Χρήσιμη νοημοσύνη, σε φυσική μορφή.';
  try{localStorage.setItem('veltaro-robotics-language',lang);}catch{}
}

if(language)language.addEventListener('click',()=>setLanguage(document.documentElement.lang==='en'?'el':'en'));
try{if(localStorage.getItem('veltaro-robotics-language')==='el')setLanguage('el');}catch{}

const revealItems=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.12});
  revealItems.forEach(item=>observer.observe(item));
}else revealItems.forEach(item=>item.classList.add('is-visible'));
