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
for(const tab of [a,b]){
 tab.run('document.hidden=false;navigator.geolocation={getCurrentPosition(ok,fail){callbacks.fix=ok;callbacks.failure=fail}};setAutomatic(true)')
 tab.run('callbacks.fix({coords:{latitude:43.384516,longitude:-124.222101,accuracy:15},timestamp:Date.now()})')
}
assert.equal(a.badge.dataset.live,'together')
assert.equal(b.badge.dataset.live,'together')
a.run('locateGym();callbacks.fix({coords:{latitude:43.39,longitude:-124.222101,accuracy:20},timestamp:Date.now()})')
assert.equal(b.badge.dataset.live,'online')
a.run('locateGym();callbacks.fix({coords:{latitude:43.384516,longitude:-124.222101,accuracy:500},timestamp:Date.now()})')
assert.equal(a.run('here()'),false)
a.run('locateGym();callbacks.failure({code:1})')
assert.equal(a.run('here()'),false)
a.run('manualCheck()')
assert.equal(a.run('automatic'),false)
assert.equal(b.badge.dataset.live,'together')
console.log('GPS arrival, departure, weak signal, denial and manual fallback passed')
