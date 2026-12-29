// Robot test: the full method is printed on the page. All inputs stay in the browser.
export const RULES={days:250,share:.7,shiftMinutes:384,running:7000,cartCost:1500,cartCut:.4,yes:3,maybe:5};
export function robotTest({trips,minutes,shifts,wage,cost}){const r=RULES;
 const today=trips*minutes/60*shifts*r.days*wage;
 const robots=Math.max(1,Math.ceil(trips*minutes*r.share/r.shiftMinutes));
 const net=today*r.share-robots*r.running,invest=robots*cost;
 const payback=net>0?invest/net:Infinity;
 return{today,robots,invest,net,payback,verdict:payback<=r.yes?'yes':payback<=r.maybe?'maybe':'no',
  cartMonths:r.cartCost/(today*r.cartCut)*12,
  five:{today:today*5,robot:invest+robots*r.running*5+today*(1-r.share)*5,cart:r.cartCost+today*(1-r.cartCut)*5}}}
export function tripsForYes(i){for(let t=5;t<=2000;t+=5)if(robotTest({...i,trips:t}).verdict==='yes')return t;return null}
if(typeof document!=='undefined'&&document.getElementById('robot-test')){
 const $=i=>document.getElementById(i),keys=['trips','minutes','shifts','wage','cost'];
 const words={el:{no:'Όχι.',maybe:'Ίσως.',yes:'Ναι.'},en:{no:'No.',maybe:'Maybe.',yes:'Yes.'}};
 let touched=false;const draw=()=>{const l=document.documentElement.lang==='en'?'en':'el',n=(x,d=0)=>x.toLocaleString(l==='en'?'en-GB':'el-GR',{maximumFractionDigits:d,minimumFractionDigits:0}),e=x=>'€'+n(Math.round(x)),el=l==='el';
  const i=Object.fromEntries(keys.map(k=>[k,+$('t-'+k).value])),r=robotTest(i),flip=tripsForYes(i);
  $('o-trips').textContent=n(i.trips);$('o-minutes').textContent=n(i.minutes,1)+(el?' λεπτά':' min');$('o-shifts').textContent=i.shifts;$('o-wage').textContent='€'+i.wage;$('o-cost').textContent=e(i.cost);
  const v=$('verdict');v.textContent=words[l][r.verdict];v.dataset.v=r.verdict;
  const yrs=n(r.payback,1),bots=r.robots>1?(el?` Θα χρειάζονταν ${r.robots} ρομπότ.`:` It would take ${r.robots} robots.`):'';
  $('why').textContent=r.payback===Infinity?(el?'Το ρομπότ θα κόστιζε κάθε χρόνο περισσότερα από όσα γλιτώνει.':'The robot would cost more each year than it saves.'):
   ({no:el?`Η απόσβεση θέλει ${yrs} χρόνια. Κράτα τα χρήματά σου.`:`Payback takes ${yrs} years. Keep your money.`,maybe:el?`Η απόσβεση θέλει ${yrs} χρόνια. Θέλει μέτρηση στον χώρο πριν αποφασίσεις.`:`Payback takes ${yrs} years. Measure on site before you decide.`,yes:el?`Η απόσβεση θέλει ${yrs} χρόνια. Αξίζει να το μετρήσουμε στον χώρο σου.`:`Payback takes ${yrs} years. It is worth measuring on your site.`}[r.verdict])+bots;
  const m=r.cartMonths,cm=m<1?(el?'λιγότερο από έναν μήνα':'less than a month'):m<24?n(m,1)+(el?' μήνες':' months'):n(m/12,1)+(el?' χρόνια':' years');
  $('instead').textContent=(r.verdict==='yes'?(el?'Πριν αγοράσεις, δοκίμασε':'Before you buy, try'):(el?'Δοκίμασε πρώτα':'Try this first:'))+(el?` ένα μεγαλύτερο καρότσι. Με 40% λιγότερες διαδρομές, €1.500 αποσβένονται σε ${cm}.`:` a bigger cart. With 40% fewer trips, €1,500 pays back in ${cm}.`);
  $('flip').textContent=r.verdict==='yes'?'':flip?(el?`Η απάντηση γίνεται «ναι» από ${n(flip)} διαδρομές ανά βάρδια.`:`The answer turns to “yes” from ${n(flip)} trips per shift.`):(el?'Με αυτά τα δεδομένα δεν γίνεται «ναι» όσες διαδρομές κι αν προσθέσεις.':'With these inputs, adding trips never turns it into a “yes”.');
  const mx=Math.max(...Object.values(r.five));for(const k in r.five){$('b-'+k).style.setProperty('--p',Math.max(1,r.five[k]/mx*100)+'%');$('n-'+k).textContent=e(r.five[k])}
  if(touched)try{sessionStorage.setItem('veltaro-test',el?`Τεστ ρομπότ: ${i.trips} διαδρομές ανά βάρδια, ${n(i.minutes,1)} λεπτά η καθεμία, ${i.shifts===1?'1 βάρδια':i.shifts+' βάρδιες'}, €${i.wage} ανά ώρα. Αποτέλεσμα: ${words.el[r.verdict]}`:`Robot test: ${i.trips} trips per shift, ${i.minutes} min each, ${i.shifts} shift(s), €${i.wage} per hour. Result: ${words.en[r.verdict]}`)}catch{}};
 keys.forEach(k=>$('t-'+k).addEventListener('input',()=>{touched=true;draw()}));document.addEventListener('languagechange',draw);draw()}
