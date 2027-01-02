import {createHash} from 'node:crypto'
import fs from 'node:fs'
const assets={}
for(const [name,type] of Object.entries({'index.html':'text/html; charset=utf-8','team.png':'image/png','heroes.png':'image/png','gear.png':'image/png','game.mjs':'application/javascript','peer.js':'application/javascript','presence.js':'application/javascript','art.js':'application/javascript','equipment.js':'application/javascript','golf.js':'application/javascript','howto.js':'application/javascript','routines.js':'application/javascript','music.js':'application/javascript','home.webp':'image/webp','strength.webp':'image/webp','cardio.webp':'image/webp','moves.webp':'image/webp','lifts.webp':'image/webp','seed.js':'application/javascript','task-complete.mp4':'video/mp4','icon-192.png':'image/png','icon-512.png':'image/png','icon.svg':'image/svg+xml','manifest.webmanifest':'application/manifest+json','sw.js':'application/javascript'}))assets[name==='index.html'?'/':'/'+name]=[type,fs.readFileSync(name).toString('base64')]
const release=createHash('sha256').update(JSON.stringify(assets)).update(fs.readFileSync('worker.js')).digest('hex').slice(0,15)
assets['/'][1]=Buffer.from(fs.readFileSync('index.html','utf8').replace('__GYM_RELEASE__',release)).toString('base64')
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js','const release='+JSON.stringify(release)+';const assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('game.mjs','utf8').replace(/export .*/,'')+fs.readFileSync('worker.js'))
fs.cpSync('.openai','dist/.openai',{recursive:true})
fs.cpSync('drizzle','dist/drizzle',{recursive:true})
