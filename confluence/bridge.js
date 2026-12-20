import {view,requestConfluence} from '@forge/bridge';
window.loadPage=async()=>{
 const ctx=await view.getContext();
 const id=String(ctx.extension?.content?.id);
 if(!/^\d+$/.test(id))throw Error('Publish this page first.');
 const res=await requestConfluence('/wiki/api/v2/pages/'+id+'?body-format=storage');
 if(!res.ok)throw Error('Read failed ('+res.status+'). Check page permissions.');
 const data=await res.json();
 // Confluence storage can contain unbound prefixes. Parse only inert paragraph fragments.
 const items=data.body.storage.value.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi)||[];
 return items.map(p=>new DOMParser().parseFromString(p.replace(/&nbsp;/g,' '),'application/xml').documentElement.textContent.trim()).filter(s=>s.startsWith('FL|')).map(s=>s.slice(3)).join('\n');
};
