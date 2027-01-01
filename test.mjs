import assert from 'node:assert/strict'
import {update,stats} from './game.mjs'
const s={}
let now=1800000000000
const action=(i,op,args={})=>update(s,{i,op,id:s.active?.[i]?.id,...args},now)
const start=(name,seconds=10)=>action(0,'start',{name,seconds,notes:''})
start('Treadmill walk',600)
now+=10000;action(1,'join')
assert.equal(s.active[1].seconds,590)
now+=590000;action(0,'read')
assert.equal(s.log.length,2)
assert.equal(stats(s,0,now).xp,260)
start('Stair climber',300);now+=300000;action(0,'read')
for(let k=0;k<3;k++){start('Bench press');now+=10000;action(0,'read')}
action(0,'claim');action(0,'claim')
assert.equal(stats(s,0,now).coins,250)
action(0,'buy',{n:0});action(0,'wear',{n:0});action(0,'upgrade',{n:0})
assert.equal(stats(s,0,now).coins,100)
start('Chest press');action(0,'ultimate');action(0,'pause');now+=20000;action(0,'resume');now+=10000;action(0,'read')
assert(s.log[0].damage>=250)
assert.equal(s.log[0].elapsed,10000)
assert.equal(update({},{i:0,op:'restore',rows:s.log},now).log.length,7)
console.log('Passed')
