import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
const read=(p:string)=>readFileSync(p,'utf8')
test('Static app, brochure and screening room resolve local links on disk',()=>{
 for(const file of ['product.html','marketing.html','showcase.html']){
  const s=read(file)
  for(const [,url] of s.matchAll(/(?:src|href|data|data-src)="([^"]+)"/g)){
   if(url.startsWith('#'))assert(s.includes('id="'+url.slice(1)+'"'),url)
   else if(!/^(https?:|\$)/.test(url))assert(existsSync(url),file+' -> '+url)
  }
 }
})
test('Every film selector resolves to an existing MP4',()=>{
 const names=[...read('showcase.html').matchAll(/data-film="([^"]+)"/g)].map(m=>m[1])
 assert.equal(new Set(names).size,4)
 for(const name of names)assert(existsSync('media/Faultline_'+name+'.mp4'),name)
})
