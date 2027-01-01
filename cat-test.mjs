import assert from 'node:assert/strict'
import {update,stats,cats} from './game.mjs'
const s={},t=1800000000000
const act=(op,n,i=0)=>update(s,{i,op,n},t)
act('chooseCat',0)
const [m,v]=s.heroes
assert.equal(m.cat,undefined)
s.log.push({i:0,xp:400,damage:0,end:t-86400000,name:'Row'})
act('chooseCat',cats.length)
assert.equal(m.cat,undefined)
act('chooseCat',0)
act('trainCat',1)
assert.equal(m.catRank,1)
m.gold=1000
for(let rank=1;rank<5;rank++){
 act('trainCat',rank)
 act('trainCat',rank)
 assert.equal(m.catRank,rank+1)
}
assert.equal(stats(s,0,t).coins,20)
act('chooseCat',5)
assert.equal(m.catRank,5)
assert.equal(v.cat,undefined)
update(s,{op:'start',i:0,name:'Row',seconds:10,notes:''},t)
update(s,{op:'read',i:0},t+10000)
assert.equal(s.log[0].catDamage,25)
assert.equal(s.log[0].cat,5)
console.log('Cat checks passed')
