const test=require('node:test'),assert=require('node:assert/strict'),check=require('./static/check.js');
const row='waiver|A|2026-01-01|2027-01-01|verified',run=s=>check('waiver',s,'2026-12-19').checks[0].result;
for(const [name,s] of Object.entries({'current':row,'missing':row.replace('verified','draft'),'expired':row.replace('2027-01','2026-02'),'withdrawn':row+'\nwaiver|B|2026-11-01|2027-01-01|withdrawn','conflicting dates':row+'\n'+row.replace('|A|','|B|')}))test(name,()=>assert.equal(run(s),name));
for(const s of [row+'\n'+row,row.replace('01-01','02-31'),'a|b'])test('invalid '+s.slice(-10),()=>assert.throws(()=>run(s)));
