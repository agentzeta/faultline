const $=id=>document.getElementById(id);
const source='agreement|AGR1|2026-01-01|2027-01-01|verified\ndispatch|DSP1|2026-01-01|2027-01-01|';
const cases=[
 ['agreement, dispatch',source+'draft'],
 ['agreement, dispatch',source+'verified'],
 ['agreement, dispatch',source+'verified\ndispatch|DSP2|2026-01-01|2027-01-01|verified'],
 ['agreement, amendment, sign-off','agreement|EW-AGR-72|2026-12-01|2027-01-31|verified\namendment|EW-AMD-01|2026-12-01|2027-01-31|verified\namendment|EW-AMD-02|2026-12-14|2027-01-31|withdrawn\namendment|EW-AMD-03|2026-12-18|2027-01-31|draft'],
 ['mandate, receipt','mandate|PAY-72|2026-11-01|2026-12-15|verified\nreceipt|RC-06|2026-12-14|2027-02-01|verified']
];
function check(){
 const box=$('result');box.textContent='';
 try{const r=assess($('policy').value,$('records').value,$('date').value);
 box.style.borderColor=r.outcome==='Hold'?'#ff906d':'#87f5d5';
 const heading=document.createElement('h3');heading.textContent=r.outcome;box.appendChild(heading);
 for(const c of r.checks){let el=document.createElement('div');el.textContent=[c.kind,c.result,...c.source].join('  /  ');box.appendChild(el)}
 $('note').textContent=r.outcome==='Hold'?'Check the listed records and request anything missing. Drafts cannot satisfy a requirement.':'A reviewer still needs to inspect the underlying documents and decide.';
 }catch(e){box.textContent=e.message;$('note').textContent='Check each ID, date and status.'}
}
function loadCase(){let c=cases[$('scenario').selectedIndex];$('policy').value=c[0];$('records').value=c[1];$('date').value='2026-12-19';check()}
$('scenario').onchange=loadCase;$('run').onclick=check;$('reset').onclick=loadCase;
for(let id of ['records','policy','date'])$(id).oninput=()=>{$('result').textContent='Inputs changed. Check again.';$('note').textContent=''};
loadCase()
