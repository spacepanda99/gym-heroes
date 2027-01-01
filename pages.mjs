import fs from 'node:fs'
import {createHash} from 'node:crypto'
fs.mkdirSync('docs',{recursive:true})
const read=f=>fs.readFileSync(f,'utf8')
const save=(f,data)=>fs.writeFileSync('docs/'+f,data)
const files=['repair.html','peer.js','presence.js','heroes.png','team.png','gear.png','art.js','equipment.js','icon-192.png','icon-512.png']
const hash=createHash('sha256')
for(const f of [...files,'index.html','game.mjs','manifest.webmanifest','pages.mjs','sw.js'])hash.update(fs.readFileSync(f))
const release=hash.digest('hex').slice(0,15)
for(const f of files)save(f,fs.readFileSync(f))
save('.nojekyll','')
save('game.js',read('game.mjs'))
save('release.json',JSON.stringify({release}))
save('manifest.webmanifest',read('manifest.webmanifest').replaceAll('"/','"./'))
save('sw.js',read('sw.js').replace("new URL(event.request.url).pathname !== '/'","!event.request.url.startsWith(self.registration.scope)").replace('Reconnect to load your squad and sync your workout.','Reconnect to open Gym Heroes.'))
const local=`
let currentRelease=installedRelease
async function checkPages(){
 try{
 const response=await fetch('./release.json',{cache:'no-store'})
 if(response.ok)currentRelease=(await response.json()).release
 }catch{}
}
function localGame(action){
 const run=()=>{
 const store='gym-heroes:v1:'+action.key
 const before=localStorage.getItem(store)||'{}'
 const now=Date.now()
 const state=update(JSON.parse(before),action,now)
 const data=JSON.stringify(state)
 if(data!==before)localStorage.setItem(store,data)
 return {...state,now,release:currentRelease}
 }
 return navigator.locks?navigator.locks.request('gym-heroes',run):run()
}
`
let html=read('index.html')
 .replaceAll('href="/','href="./').replaceAll('src="/','src="./').replaceAll('url(/','url(./')
 .replace("register('/sw.js'","register('./sw.js'").replace('./game.mjs','./game.js')
 .replace('__GYM_RELEASE__',release)
 .replace('function boot(){',local+'function boot(){checkPages();window.addEventListener("pageshow",checkPages);document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkPages()});setInterval(checkPages,60000);')
 .replace(/ const r=await fetch\('\/api'[\s\S]*?s=await r.json\(\);/,' s=await localGame({key,i,op,id:old?.id,...extra});')
 .replace('Connection lost. Reconnecting… Check your timer before retrying.','Could not save locally. Check browser storage.')
 .replaceAll('localStorage.room','localStorage.gymHeroesRoom')
 .replaceAll('gym-private','gym-heroes-private')
 .replace('<button class="plain" onclick="invite()">⚡ Connect partner</button>','')
 .replace('Invite partner','Pair phones')
 .replace(/(\.\/[a-z]+\.js)"/g,'$1?v='+release+'"')
 .replace("location.reload()", "location.replace(location.pathname+'?release='+encodeURIComponent(s.release))")
 .replace("fetch('./release.json',","fetch('./release.json?check='+Date.now(),")
 .replace('<button hidden id="disconnect"', '<a style="color:#7feaff" href="./repair.html">Reset pairing &amp; reload</a><br><button hidden id="disconnect"')
 .replace(/function invite\(\).*\nasync function copyLink.*\n/,'function invite(){document.querySelector("#pairBox").showModal()}\n')
 .replace(/<dialog>.*?<\/dialog>/,'<dialog><h2>Your squad</h2>Your hero and workout history stay in this browser. Phone pairing shares presence only. Workout logs and battles are local.<form method="dialog"><button>Close</button></form></dialog>')
 .replace('Planet Fitness •','Saved on this device • Planet Fitness •')
 .replace('and sign in if asked','')
 .replace('Connecting to the squad…','Loading your squad…')
 .replace('Workouts need an internet connection.','Your saves stay in this browser.')
if(html.includes("fetch('/api")||!html.includes('function invite()'))throw Error('Check Pages build')
save('index.html',html)
