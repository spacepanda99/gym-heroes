import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {webcrypto} from 'node:crypto'
for(const file of ['index.html','docs/index.html']){
 const code=fs.readFileSync(file,'utf8').split('<script>').at(-1).split('</script>')[0]
 const storage={getItem(k){return this[k]??null},setItem(k,v){this[k]=v}}
 function launch(){
  const dialog={open:false,showModal(){this.open=true},close(){this.open=false}}
  const context=vm.createContext({locateGym(){},pulse(){},localStorage:storage,sessionStorage:{},crypto:webcrypto,history:{replaceState(){}},location:{hash:''},document:{querySelector(){return dialog}},matchMedia:()=>({matches:true})})
  vm.runInContext(code+';sync=()=>{}',context)
  return {dialog,run:source=>vm.runInContext(source,context)}
 }
 const first=launch()
 assert(first.dialog.open)
 assert.match(first.dialog.innerHTML,/Play as Mike/)
 assert.match(first.dialog.innerHTML,/Play as Vickie/)
 first.run('pick(1)')
 assert(!first.dialog.open)
 const next=launch()
 assert(!next.dialog.open)
 assert.equal(next.run('i'),1)
 next.run('pick(0)')
 assert.equal(launch().run('i'),1)
 assert(!code.includes('Switch hero'))
 console.log(file,'selection and persistence passed')
}
