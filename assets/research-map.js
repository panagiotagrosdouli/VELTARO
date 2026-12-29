// Payback map drawn from the same model as the robot test.
import {robotTest,RULES} from './robot-test.js';
const cells=document.getElementById('cells'),text=document.getElementById('map-text'),buttons=[...document.querySelectorAll('[data-shifts]')];
const cost=60000,minutes=2.5;let shifts=2;
// Lowest hourly labour cost at which one fully used robot pays back in time.
export const floorWage=s=>(cost/RULES.yes+RULES.running)/(RULES.shiftMinutes/60*RULES.days*s);
function draw(){const en=document.documentElement.lang==='en',w=floorWage(shifts).toLocaleString(en?'en-GB':'el-GR',{minimumFractionDigits:2,maximumFractionDigits:2});
 cells.replaceChildren();
 for(let wage=40;wage>=7;wage-=3)for(let trips=25;trips<=600;trips+=25){const c=document.createElement('i');c.className=robotTest({trips,minutes,shifts,wage,cost}).verdict;c.title=`${trips} × €${wage}`;cells.append(c)}
 const s=en?['one shift','two shifts','three shifts'][shifts-1]:['μία βάρδια','δύο βάρδιες','τρεις βάρδιες'][shifts-1];
 text.textContent=en?`With ${s}, even a fully used robot pays back within three years only if labour costs at least €${w} an hour.`:`Με ${s}, ακόμη και ένα πλήρως απασχολημένο ρομπότ αποσβένεται σε τρία χρόνια μόνο αν η εργασία κοστίζει τουλάχιστον €${w} την ώρα.`;
 buttons.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.shifts===shifts))}
buttons.forEach(b=>b.addEventListener('click',()=>{shifts=+b.dataset.shifts;draw()}));document.addEventListener('languagechange',draw);draw();
