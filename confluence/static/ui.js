const el=id=>document.getElementById(id),tpl=el('template'),cases={
'Procurement':['agreement','dispatch'],'Private credit':['waiver','conditions'],'Research integrity':['source','correction review'],'Learning':['submission','rubric'],'Wearable design':['consent','signal quality'],'Payments':['mandate','receipt'],'Custom':['evidence','confirmation']};
for(const label of Object.keys(cases))tpl.add(new Option(label,label));
let report;
function reset(message='Inputs changed. Check again.'){report=null;el('export').disabled=true;el('out').textContent=message}
function run(){try{report=assess(el('policy').value,el('rows').value,el('asof').value);el('out').textContent=[report.outcome,...report.checks.map(x=>x.kind+'  ·  '+x.result+'  '+x.source.join(', '))].join('\n');el('export').disabled=false}catch(e){reset(e.message)}}
tpl.onchange=()=>{let a=cases[tpl.value];el('policy').value=a.join(', ');el('rows').value=a.map((x,i)=>[x,'REF-'+(i+1),'2026-01-01','2027-01-01',i?'draft':'verified'].join('|')).join('\n');run()};
for(const x of ['policy','rows','asof'])el(x).oninput=()=>reset();
el('run').onclick=run;
el('load').disabled=!window.loadPage;
el('load').onclick=async()=>{el('rows').value='';reset('Loading…');try{const data=await window.loadPage();if(!data)throw Error('No FL| paragraphs found.');el('rows').value=data;run()}catch(e){reset(e.message)}};
el('export').onclick=()=>{if(!report)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...report,workflow:tpl.value},null,2)],{type:'application/json'}));a.download='review.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
tpl.onchange();
