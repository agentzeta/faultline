const http=require('node:http'),twilio=require('twilio'),{WebSocketServer}=require('ws'),reply=require('./voice.cjs');
function create(origin,token){
 if(!/^https:\/\/[a-z0-9.-]+$/.test(origin)||!token)throw Error('Set PUBLIC_ORIGIN to the HTTPS origin without trailing slash and TWILIO_AUTH_TOKEN.');
 const wsUrl=origin.replace('https:','wss:')+'/relay';
 const valid=(req,url,data)=>{try{return !!req.headers['x-twilio-signature']&&twilio.validateRequest(token,req.headers['x-twilio-signature'],url,data)}catch{return false}};
 const app=http.createServer((req,res)=>{
 if(req.url==='/health')return res.end('ready');
 if(req.method!=='POST'||req.url!=='/voice')return res.writeHead(404).end();
 let body='';req.on('data',chunk=>{body+=chunk;if(body.length>32768)req.destroy()});
 req.on('end',()=>{
 if(!valid(req,origin+'/voice',Object.fromEntries(new URLSearchParams(body))))return res.writeHead(403).end();
 const xml=new twilio.twiml.VoiceResponse();
 xml.connect().conversationRelay({url:wsUrl,welcomeGreeting:'Welcome to Faultline. This demo uses synthetic records. Please share no personal information. Say case one or case two.'});
 res.writeHead(200,{'Content-Type':'text/xml'}).end(xml.toString());
 });
 });
 const ws=new WebSocketServer({noServer:true,maxPayload:32768});
 app.on('upgrade',(req,socket,head)=>{
 if(req.url!=='/relay'||!(valid(req,wsUrl,{})||valid(req,origin+'/relay',{})))return socket.destroy();
 ws.handleUpgrade(req,socket,head,conn=>{
 const timer=setTimeout(()=>conn.close(),120000);conn.on('close',()=>clearTimeout(timer));
 conn.on('error',()=>conn.terminate());
 conn.on('message',raw=>{try{const m=JSON.parse(raw);
 if(m.type==='prompt'&&m.last===true&&typeof m.voicePrompt==='string')conn.send(JSON.stringify({type:'text',token:reply(m.voicePrompt),last:true}));
 }catch{conn.close(1007)}});
 });
 });
 return app;
}
if(require.main===module)create(process.env.PUBLIC_ORIGIN,process.env.TWILIO_AUTH_TOKEN).listen(Number(process.env.PORT||3000));
module.exports=create;
