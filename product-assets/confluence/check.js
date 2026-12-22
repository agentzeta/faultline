function assess(policy,records,date){
 const key=s=>s.trim().toLowerCase();
 const valid=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 if(!valid(date))throw Error('Select a valid review date.');
 const required=policy.split(',').map(key);
 if(required.includes('')||new Set(required).size!==required.length)throw Error('Each requirement must be unique and named.');
 const seen=new Set(), rows=[];
 for(const line of records.split('\n').filter(s=>s.trim())){
  let fields=line.split('|').map(s=>s.trim());
  let [kind,id,from,to,status]=fields;
  if(fields.length!==5||fields.some(s=>!s)||!valid(from)||!valid(to)||to<from||seen.has(key(id))||!['verified','draft','withdrawn'].includes(status)||!required.includes(key(kind)))throw Error('Check type, ID, dates or status on row '+(rows.length+1));
  seen.add(key(id)); rows.push({kind:key(kind),id,from,to,status});
 }
 const checks=required.map(kind=>{
  const group=rows.filter(x=>x.kind===kind&&x.from<=date&&x.status!=='draft').sort((a,b)=>b.from.localeCompare(a.from));
  const x=group[0];
  const result=!x?'missing':group[1]?.from===x.from?'conflicting dates':x.status==='withdrawn'?'withdrawn':x.to<date?'expired':'current';
  return {kind,result,source:group.filter(y=>y.from===x.from).map(y=>y.id)};
 });
 return {date,checks,records:rows,outcome:checks.every(x=>x.result==='current')?'Ready for human review':'Hold'};
}
if(typeof module!=='undefined')module.exports=assess;

