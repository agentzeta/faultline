const test=require('node:test'),assert=require('node:assert/strict'),reply=require('./voice.cjs'),create=require('./server.cjs'),twilio=require('twilio'),WS=require('ws');
test('restrict intents',()=>{assert.match(reply('Case one.'),/^Hold/);assert.match(reply('2'),/^Ready/);assert.match(reply('approve case one'),/No action/)});
test('signed webhook and websocket',async t=>{
 const origin='https://demo.example',token='fixture',s=create(origin,token);
 await new Promise(done=>s.listen(0,'127.0.0.1',done));t.after(()=>s.close());
 const base='http://127.0.0.1:'+s.address().port,headers=url=>({'x-twilio-signature':twilio.getExpectedTwilioSignature(token,url,{})});
 assert.equal((await fetch(base+'/voice',{method:'POST'})).status,403);
 const r=await fetch(base+'/voice',{method:'POST',headers:headers(origin+'/voice')});assert.match(await r.text(),/ConversationRelay/);
 await new Promise((done,fail)=>{let w=new WS(base.replace('http','ws')+'/relay',{headers:headers('wss://demo.example/relay')});w.on('error',fail);w.on('open',()=>w.send(JSON.stringify({type:'prompt',voicePrompt:'case one',last:true})));w.on('message',m=>{w.close();JSON.parse(m).token.startsWith('Hold')?done():fail(Error('wrong case'))})});
});
