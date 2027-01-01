import fs from 'node:fs'
const assets={}
for(const [name,type] of Object.entries({'index.html':'text/html; charset=utf-8','team.png':'image/png','heroes.png':'image/png','gear.png':'image/png','game.mjs':'application/javascript','art.js':'application/javascript','equipment.js':'application/javascript','icon-192.png':'image/png','icon-512.png':'image/png','icon.svg':'image/svg+xml','manifest.webmanifest':'application/manifest+json','sw.js':'application/javascript'}))assets[name==='index.html'?'/':'/'+name]=[type,fs.readFileSync(name).toString('base64')]
fs.mkdirSync('dist/server',{recursive:true})
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('game.mjs','utf8').replace(/export .*/,'')+fs.readFileSync('worker.js'))
fs.cpSync('.openai','dist/.openai',{recursive:true})
fs.cpSync('drizzle','dist/drizzle',{recursive:true})
