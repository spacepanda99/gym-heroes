import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
function phone(i){
 const badge={dataset:{}},callbacks={}
 const ctx=vm.createContext({i,names:['Mike','Vickie'],document:{addEventListener(){},querySelectorAll:()=>[badge],querySelector:()=>({})},window:{addEventListener(){}},localStorage:{removeItem(){}},navigator:{onLine:true},setInterval(){},connection:{open:true,on:(k,f)=>callbacks[k]=f,close(){}}})
 vm.runInContext(fs.readFileSync('presence.js','utf8')+';attach(connection)',ctx)
 return {badge,ctx,callbacks,run:code=>vm.runInContext(code,ctx)}
}
const a=phone(0),b=phone(1)
a.ctx.connection.send=d=>b.callbacks.data(d)
b.ctx.connection.send=d=>a.callbacks.data(d)
a.run('transmit()');b.run('transmit()')
assert.equal(a.badge.textContent,'● Connected to Vickie')
assert.equal(b.badge.textContent,'● Connected to Mike')
a.run('document.hidden=true;transmit()')
assert.equal(b.badge.dataset.live,'away')
a.run('lastSignal-=17000;showPresence()')
assert.equal(a.badge.dataset.live,'away')
console.log('Paired presence, hidden app and timeout passed')
