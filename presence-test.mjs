import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const connections={}
function phone(i){
 const badge={dataset:{}},callbacks={}
 const ctx=vm.createContext({i,names:['Mike','Vickie'],document:{addEventListener(){},querySelectorAll:()=>[badge],querySelector:()=>({})},window:{addEventListener(){}},location:{hash:''},localStorage:{getItem:()=>'test'},navigator:{onLine:true},setInterval(){},callbacks,connection:{open:true,on:(k,f)=>callbacks[k]=f}})
 vm.runInContext(fs.readFileSync('presence.js','utf8')+';attach(connection)',ctx)
 connections[i]=ctx
 return {badge,run:code=>vm.runInContext(code,ctx)}
}
const a=phone(0),b=phone(1)
connections[0].connection.send=d=>connections[1].callbacks.data(d)
connections[1].connection.send=d=>connections[0].callbacks.data(d)
a.run('transmit()');b.run('transmit()')
assert.equal(a.badge.dataset.live,'online')
for(const tab of [a,b])tab.run('localStorage.gymUntil=Date.now()+7200000;transmit();showPresence()')
for(const tab of [a,b])assert.equal(tab.badge.dataset.live,'together')
a.run('document.hidden=true;transmit()')
assert.equal(b.badge.dataset.live,'away')
a.run('lastSignal-=17000;showPresence()')
assert.equal(a.badge.dataset.live,'away')
console.log('Paired presence, check-ins, hidden app and timeout passed')
