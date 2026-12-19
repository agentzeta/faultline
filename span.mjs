// Offline diagnostic of evidence locality. No model calls or token estimates.
import {generateCorpus} from './web/src/lib/faultlineCorpus.ts'
import assert from 'node:assert/strict'
const {orders,archiveText,documents}=generateCorpus('faultline_enterprise','demo',19)
const locations=new Map(documents.map(({docId,text},i)=>{
 const start=archiveText.indexOf('=== DOC '+docId+' (')
 const body=archiveText.indexOf(text,start)
 assert(start>=0 && body>start)
 return [docId,{start,end:body+text.length,position:i+1}]
}))
const spans=orders.map(o=>{
 const docs=[o.id,...[o.primary,o.backup].flatMap(x=>[x.signedDocId,x.dispatchOrVerifyDocId])].filter(Boolean).map(id=>locations.get(id)).sort((a,b)=>a.start-b.start)
 return {id:o.id,first:docs[0].position,last:docs.at(-1).position,chars:docs.at(-1).end-docs[0].start}
}).sort((a,b)=>a.chars-b.chars)
console.table(spans)
console.log('Median contiguous characters',(spans[15].chars+spans[16].chars)/2,'of',archiveText.length)
for(const budget of [2500,32000,64000,128000])console.log('All selected documents fit within',budget,'characters for',spans.filter(x=>x.chars<=budget).length,'orders')
