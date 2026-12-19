import fs from 'node:fs'
import assert from 'node:assert/strict'
import {generateCorpus} from './web/src/lib/faultlineCorpus.ts'
import {applySingleDocIntervention} from './web/src/lib/faultlineIntervention.ts'
import {verifySavantRows} from './web/src/lib/epistemicVerifier.ts'
import {runStrongDeterministicControl,runChunkedRagBaseline} from './web/src/lib/faultlineBaselines.ts'
const read=p=>JSON.parse(fs.readFileSync('evidence/'+p))
const base=generateCorpus('faultline_enterprise','demo',19)
const alt=applySingleDocIntervention(base).intervenedCorpus
assert.equal(base.documents.filter((d,i)=>d.text!==alt.documents[i].text).length,1)
const dir='api/faultline_enterprise-demo-seed19'
for(const [tag,c] of [['smoke',generateCorpus('faultline_enterprise','smoke',19)],['first',base],[dir,base],[dir+'-intervened',alt]]){
 const rows=read(tag+'/response.txt'),a=await verifySavantRows(c,rows)
 const strong=runStrongDeterministicControl(c),weak=runChunkedRagBaseline(c)
 let strict=0,states={},quotes=0,bad=[]
 const docs=new Map(c.documents.map(d=>[d.docId,d.text]))
 assert.equal(rows.length,c.orders.length)
 for(const o of c.orders){
  const matches=rows.filter(r=>r.order_id===o.id);assert.equal(matches.length,1)
  const r=matches[0]
  let ok=true
  for(const k of ['primary','backup']){
   const x=r[k],y=o[k]
   for(const [id,quote] of [[x.signed_doc_id,x.verbatim_quote],[x.dispatch_doc_id,x.dispatch_quote]]){
    if(id===null && quote===null)continue
    assert.ok(quote && docs.get(id)?.indexOf(quote)>=0 && docs.get(id).indexOf(quote)===docs.get(id).lastIndexOf(quote));quotes++
   }
   ok &&= x.signed_doc_id===y.signedDocId && x.dispatch_doc_id===y.dispatchOrVerifyDocId && x.terminal_or_outcome===y.terminalOrOutcome
  }
  const p=r.primary.terminal_or_outcome,b=r.backup.terminal_or_outcome
  const k=!p||!b?'unknown':p===b?p:'distinct'
  ok &&= r.status===(k==='unknown'?'abstain':'resolved')
  if(ok)strict++;else bad.push(o.id)
  const t=states[k]??={n:0,usd:0};t.n++;t.usd+=o.exposureUsd
 }
 if(tag.startsWith('api/')){
  const stored=read(tag+'/audit.json')
  for(const key of ['exactTruthMatches','corpusDigestSha256','verifiedQuotesCount','totalPortfolioUsd','unresolvedExposureUsd'])assert.deepEqual(a[key],stored[key])
 }
 console.log(tag, c.documents.length,a.exactTruthMatches,strict,bad,quotes,states,strong.exactMatches,weak.exactMatches)
}
const pre=read(dir+'/response.txt'),post=read(dir+'-intervened/response.txt')
const flips=pre.filter(x=>post.find(y=>y.order_id===x.order_id).status!==x.status)
console.log('Status changes',flips.map(x=>x.order_id))
assert.equal(flips.length,12)
assert.deepEqual(read('smoke-84-corpus/corpus.json'),generateCorpus('faultline_enterprise','smoke',19).documents)
