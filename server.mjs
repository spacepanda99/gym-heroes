import http from 'node:http'
import fs from 'node:fs'
fs.mkdirSync('rooms',{recursive:true})
http.createServer(async(req,res)=>{
 const send=(data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
 if(req.url!='/api'){
 const file={'/':'index.html','/team.png':'team.png','/gear.png':'gear.png'}[req.url]
 if(typeof file!='string')return send({},404)
 res.setHeader('Content-Type',file.endsWith('png')?'image/png':'text/html; charset=utf-8')
 return fs.createReadStream(file).pipe(res)
 }
 try{
 let body=''
 for await(const c of req){body+=c;if(body.length>4096)throw Error()}
 const {key,i,op,id,name,seconds,notes}=JSON.parse(body)
 if(!/^[a-f0-9]{32}$/.test(key)||![0,1].includes(i))throw Error()
 const path='rooms/'+key, now=Date.now()
 const s=fs.existsSync(path)?JSON.parse(fs.readFileSync(path)):{active:[null,null],log:[]}
 function finish(j){
 const a=s.active[j]
 a.elapsed=Math.min(a.seconds*1000,a.elapsed+(a.start?now-a.start:0))
 if(a.elapsed>=1000){
 a.xp=Math.ceil(a.elapsed/15000)*(a.team?1.5:1)
 a.damage=Math.ceil(a.elapsed/15000)*(a.team?4:2)
 s.log.unshift({...a,end:now})
 }
 s.active[j]=null
 }
 for(const [j,a] of s.active.entries())if(a?.start&&now-a.start+a.elapsed>=a.seconds*1000)finish(j)
 let a=s.active[i]
 if(op=='start'&&!a&&typeof name=='string'&&name.trim()&&name.length<=100&&typeof notes=='string'&&notes.length<=200&&Number.isInteger(seconds)&&seconds>=5&&seconds<=7200)
 s.active[i]={name,notes,seconds,start:now,elapsed:0,i,id:crypto.randomUUID()}
 if(a&&a.id===id){
 if(op=='pause'&&a.start){a.elapsed+=now-a.start;a.start=0}
 if(op=='resume'&&!a.start)a.start=now
 if(op=='finish')finish(i)
 if(op=='cancel')s.active[i]=null
 }
 const [x,y]=s.active
 if(x?.start&&y?.start&&x.name===y.name)x.team=y.team=true
 const data=JSON.stringify(s)
 if(!fs.existsSync(path)||fs.readFileSync(path,'utf8')!==data){fs.writeFileSync(path+'.tmp',data);fs.renameSync(path+'.tmp',path)}
 send({...s,now})
 }catch{send({},400)}
}).listen(process.env.PORT||3000)
