export default {async fetch(request,env){
 const path=new URL(request.url).pathname
 if(path!='/api'){
 const asset=assets[path]
 if(!asset)return new Response('Not found',{status:404})
 return new Response(Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0)),{headers:{'Content-Type':asset[0],'Cache-Control':path==='/'?'private, no-store':'private, no-cache'}})
 }
 try{
 const b=await request.json()
 if(typeof b.key!=='string'||!/^[a-f0-9]{32}$/.test(b.key))throw Error()
 for(let tries=0;tries<5;tries++){
 const row=await env.DB.prepare('SELECT data,revision FROM squads WHERE id=?').bind(b.key).first()
 const now=Date.now(),s=update(JSON.parse(row?.data||'{}'),b,now),raw=JSON.stringify(s)
 if(raw!==row?.data){
 const r=row?await env.DB.prepare('UPDATE squads SET data=?,revision=revision+1 WHERE id=? AND revision=?').bind(raw,b.key,row.revision).run():await env.DB.prepare('INSERT OR IGNORE INTO squads VALUES(?,?,1)').bind(b.key,raw).run()
 if(!r.meta.changes)continue
 }
 return Response.json({...s,now,release})
 }
 return new Response('Retry',{status:503})
 }catch(e){console.error(e.message);return new Response('Request failed',{status:400})}
}}
