import http from 'node:http'
import fs from 'node:fs'
import {update} from './game.mjs'
fs.mkdirSync('rooms',{recursive:true})
http.createServer(async(req,res)=>{
 try{
 const file=req.url.slice(1)||'index.html'
 if(file!=='api'){
 if(!/^(index.html|team.png|heroes.png|gear.png|lifts.webp|moves.webp|cardio.webp|home.webp|strength.webp|game.mjs|presence.js|peer.js|art.js|equipment.js|golf.js|howto.js|clips\/[a-z0-9-]+\.mp4|routines.js|music.js|seed.js|task-complete.mp4|icon-192.png|icon-512.png|icon.svg|manifest.webmanifest|sw.js)$/.test(file))throw Error()
 res.setHeader('Content-Type',file.endsWith('webp')?'image/webp':file.endsWith('mp4')?'video/mp4':file.endsWith('js')?'text/javascript':file.endsWith('png')?'image/png':file.endsWith('svg')?'image/svg+xml':file.endsWith('manifest')?'application/manifest+json':'text/html; charset=utf-8')
 return res.end(fs.readFileSync(file))
 }
 let body=''
 for await(const c of req){body+=c;if(body.length>900000)throw Error()}
 const b=JSON.parse(body)
 if(!/^[a-f0-9]{32}$/.test(b.key))throw Error()
 const path='rooms/'+b.key,now=Date.now(),raw=fs.existsSync(path)?fs.readFileSync(path,'utf8'):'{}'
 const s=update(JSON.parse(raw),b,now),data=JSON.stringify(s)
 if(raw!==data){fs.writeFileSync(path+'.tmp',data);fs.renameSync(path+'.tmp',path)}
 res.end(JSON.stringify({...s,now}))
 }catch{res.writeHead(400);res.end('{}')}
}).listen(process.env.PORT||process.argv[process.argv.indexOf("--port")+1] && process.argv.includes("--port") && Number(process.argv[process.argv.indexOf("--port")+1])||3000)
