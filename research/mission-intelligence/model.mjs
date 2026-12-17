// Synthetic scenario comparison; never an operational, flight or safety decision.
const requiredEvidence=['cost','time','operator','legal','safety'];
function sumRanges(parts,name){
  if(!Array.isArray(parts)||parts.length===0)throw new TypeError(name+' components required');
  let low=0,high=0;
  for(const p of parts){
    if(!p||!Number.isFinite(p.low)||!Number.isFinite(p.high)||p.low<0||p.high<p.low)throw new RangeError(name+' invalid interval');
    low+=p.low;high+=p.high;
    if(!Number.isFinite(low)||!Number.isFinite(high))throw new RangeError(name+' overflow');
  }
  return {low,high};
}
export function compareMission({deadlineMinutes,alternatives}){
 if(!Number.isFinite(deadlineMinutes)||deadlineMinutes<=0||!Array.isArray(alternatives)||alternatives.length===0)throw new TypeError('Positive deadline and alternatives required');
 return alternatives.map(a=>{
   if(!a||typeof a.name!=='string'||!a.name.trim())throw new TypeError('Alternative name required');
   const timeMinutes=sumRanges(a.timeMinutes,'time'),costEUR=sumRanges(a.costEUR,'cost');
   const missingEvidence=requiredEvidence.filter(k=>a.evidence?.[k]!=='reviewed');
   const deadlineEnvelope=timeMinutes.high<=deadlineMinutes?'within assumed range':timeMinutes.low>deadlineMinutes?'outside assumed range':'uncertain';
   return {name:a.name,timeMinutes,costEUR,deadlineEnvelope,missingEvidence,operationalStatus:'NOT AUTHORIZED BY THIS MODEL'};
 });
}
