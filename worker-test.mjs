import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import app from './dist/server/index.js'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_squads.sql','utf8'))
const env={DB:{prepare(q){return {bind(...args){const stmt=db.prepare(q);return {first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})}}}}}}
const url='https://example.org/'
for(const file of ['','manifest.webmanifest','icon-192.png','icon-512.png','heroes.png','game.mjs','equipment.js','routines.js','music.js','home.webp','strength.webp','cardio.webp','moves.webp','lifts.webp','seed.js','task-complete.mp4','art.js','sw.js']){
 const r=await app.fetch(new Request(url+file),env)
 assert.equal(r.status,200)
 assert.equal((await r.arrayBuffer()).byteLength,fs.statSync(file||'index.html').size)
}
const key='f'.repeat(32)
async function call(i,op,extra={}){
 const res=await app.fetch(new Request(url+'api',{method:'POST',body:JSON.stringify({key,i,op,...extra})}),env)
 assert.equal(res.status,200)
 return res.json()
}
let now=1800000000000;Date.now=()=>now
await call(0,'start',{seconds:300,name:'Treadmill walk',notes:''})
now+=47000
const {active}=await call(1,'join')
assert.equal(active[1].seconds,253)
assert(active.every(l=>l.team))
now+=10000
await Promise.all(active.map(({id},i)=>call(i,'finish',{id})))
const {log}=await call(0,'read')
assert.deepEqual(log.map(l=>l.elapsed).sort(),[10000,57000])
assert.equal(new Set(log.map(l=>l.id)).size,2)
assert.equal((await call(1,'read',{key:'0'.repeat(32)})).log.length,0)
console.log('Worker assets, concurrent finishes, sync and isolation passed')
const html=await (await app.fetch(new Request(url),env)).text()
const {release}=await call(0,'read')
assert.match(release,/^[0-9a-f]{15}$/)
assert(html.includes("installedRelease='"+release+"'"))
const ready=Function(html.slice(html.indexOf('function readyForUpdate'),html.indexOf('function applyRelease()'))+';return readyForUpdate')()
assert(ready(release,'old','Workout',null,0,0))
assert(!ready(release,release,'Workout',null,0,0))
for(const screen of ['timer','setup','Body','reward'])assert(!ready(release,'old',screen,null,0,0))
for(const states of [[{},0,0],[null,1,0],[null,0,1]])assert(!ready(release,'old','Workout',...states))
console.log('Release match and deferred updates passed')
