const catLevel=3
const cats=[
 ['Blaze','Fire','#ff913b','#ab301b','#ffcd33'],
 ['Bolt','Storm','#303a65','#ffe269','#50faff'],
 ['Frost','Ice','#f2faff','#8da8cf','#55cbff'],
 ['Clover','Forest','#fff1cf','#be6137','#47ffc3'],
 ['Nova','Cosmic','#a793f9','#4d2688','#ff90ea'],
 ['Eclipse','Shadow','#24243b','#e0cfff','#bc94ff']
]
const day=t=>new Date(t).toLocaleDateString('sv-SE',{timeZone:'America/Los_Angeles'})
const bosses=['Iron Titan','Storm Wyvern','Frost Wolf','Solar Phoenix']
const shop=['Cyan aura','Ember aura','Volt blade','Frost uniform','Star companion','Sunset arena','Champion pose','Meteor strike']
function kind(n){return /climb|stair|bike|ellipt|cycle|arc trainer/i.test(n)?2:/walk|run|treadmill|rowing machine/i.test(n)?1:0}
function stats(s,i,now){
 const log=s.log.filter(l=>l.i===i),today=log.filter(l=>day(l.end)===day(now))
 const sum=(a,k)=>a.reduce((v,l)=>v+(l[k]||0),0)
 const dmg=sum(s.log,'damage'),stage=Math.floor(dmg/1000)
 const xp=sum(log,'xp'),lv=1+Math.floor(xp/200)
 const raids=s.log.filter(l=>day(l.end)===day(now)&&l.team).length
 const weekend=[0,6].includes(new Date(day(now)+'T12:00Z').getUTCDay())
 const missions=[['Treadmill · minutes',Math.floor(sum(today.filter(l=>/walk|run|treadmill/i.test(l.name)),'elapsed')/60000),10,50],['Stairs · minutes',Math.floor(sum(today.filter(l=>/stair/i.test(l.name)),'elapsed')/60000),5,40],['Strength stations',today.filter(l=>!kind(l.name)).length,3,100],['Train together',today.filter(l=>l.team).length,1,150]]
 if(weekend)missions.push(['Weekend raid · squad finishes',raids,6,200])
 const p=s.heroes[i]
 return {log,xp,lv,stage,hp:1000-dmg%1000,missions,p,energy:Math.min(100,log.length*20-p.ults*100),coins:log.length*20+p.gold-p.items.reduce((v,n)=>v-0+50*(n+1),0)}
}
function sessionFields(row){
 const {sessionId,routineName}=row
 if(typeof sessionId!=='string'||!sessionId||sessionId.length>64||typeof routineName!=='string'||!routineName.trim())return {}
 return {sessionId,routineName:routineName.slice(0,60)}
}
function update(s,b,now){
 const {i,op,id,name,seconds,notes}=b
 if(![0,1].includes(i))throw Error()
 s.active??=[null,null];s.log??=[]
 s.heroes??=[0,1].map(()=>({gold:0,items:[],wear:[],ults:0,claims:[],routines:[]}))
 s.hq??=[0,0,0,0,0]
 const restoring=op==="restore"&&!s.log.length&&Array.isArray(b.rows);if(restoring)s.log=b.rows.map(r=>{if(![0,1].includes(r.i)||typeof r.name!=="string"||typeof r.notes!=="string"||![r.end,r.xp,r.seconds,r.damage,r.elapsed].every(Number.isFinite))throw Error();return {id:crypto.randomUUID(),i:r.i,name:r.name,notes:r.notes,seconds:r.seconds,elapsed:r.elapsed,end:r.end,xp:r.xp,damage:r.damage,team:!!r.team,...sessionFields(r)}})
 function finish(j){
 const a=s.active[j]
 a.elapsed=Math.min(a.seconds*1000,a.elapsed+(a.start?now-a.start:0))
 if(a.elapsed>=1000){
 const st=stats(s,j,now),prev=st.log[0]
 a.combo=prev&&now-prev.end-a.elapsed<600000&&prev.name!==a.name?Math.min(5,(prev.combo||1)+1):1
 a.weak=kind(a.name)===[0,1,2,0][st.stage%4]
 a.xp=Math.ceil(a.elapsed/15000)*(a.team?1.5:1)
 a.damage=Math.ceil(a.elapsed/15000)*(a.team?4:2)+(a.combo-1)*5+(a.weak?10:0)+(a.ultimate?250:0)
 if(cats[st.p.cat]){
  a.cat=st.p.cat
  a.catDamage=5*st.p.catRank
  a.damage+=a.catDamage
 }
 if(a.ultimate)st.p.ults++
 s.log.unshift({...a,end:now})
 }
 s.active[j]=null
 }
 for(const [j,a] of s.active.entries())if(a?.start&&now-a.start+a.elapsed>=a.seconds*1000)finish(j)
 // Stations saved with the old "Save to routine" button become the first routine.
 for(const [j,h] of s.heroes.entries()){
 const saved=(h.routines||[]).map(id=>s.log.find(l=>l.id===id&&l.i===j)).filter(Boolean)
 if(!h.lists&&saved.length)h.lists=[{id:'saved',name:'My routine',items:saved.map(l=>({name:l.name,seconds:l.seconds}))}]
 }
 const a=s.active[i],other=s.active[1-i],st=stats(s,i,now),{p,coins,missions}=st,n=b.n
 if(op==='join'&&!a&&other?.start)s.active[i]={name:other.name,notes:'',seconds:Math.max(1,Math.ceil((other.seconds*1000-other.elapsed-now+other.start)/1000)),start:now,elapsed:0,i,id:crypto.randomUUID()}
 if(op==='start'&&!a&&typeof name==='string'&&name.trim()&&name.length<=100&&typeof notes==='string'&&notes.length<=200&&Number.isInteger(seconds)&&seconds>=5&&seconds<=7200)
 s.active[i]={...sessionFields(b),name,notes,seconds,start:now,elapsed:0,i,id:crypto.randomUUID()}
 if(a&&a.id===id){
 if(op==='pause'&&a.start){a.elapsed+=now-a.start;a.start=0}
 if(op==='resume'&&!a.start)a.start=now
 if(op==='ultimate'&&st.energy===100)a.ultimate=true
 if(op==='finish')finish(i)
 if(op==='cancel')s.active[i]=null
 }
 const [x,y]=s.active
 if(x?.start&&y?.start&&x.name===y.name)x.team=y.team=true
 if(op==='five'||op==='challenge')s.message={i,op,now}
 if(op==='claim'&&!p.claims.includes(day(now))&&missions.every(m=>m[1]>=m[2])){
 p.claims.push(day(now));p.gold+=150
 }
 for(const [k,m] of missions.entries()){
 const tag=day(now)+'/'+k
 if(m[1]>=m[2]&&!p.claims.includes(tag)){p.claims.push(tag);const l=st.log.find(l=>day(l.end)===day(now));if(l&&!restoring){l.xp+=m[3];l.bonus=(l.bonus||0)+m[3]}}
 }
 if(Number.isInteger(n)&&n>=0){
 if(op==='chooseCat'&&st.lv>=catLevel&&n<cats.length){
  p.cat=n
  p.catRank??=1
 }
 if(op==='trainCat'&&cats[p.cat]&&n===p.catRank&&n<5&&coins>=100*n){
  p.gold-=100*n
  p.catRank++
 }
 if(op==='buy'&&n<shop.length&&!p.items.includes(n)&&coins>=50*(n+1))p.items.push(n)
 if(op==='wear'&&p.items.includes(n))p.wear=p.wear.includes(n)?p.wear.filter(k=>k!==n):[...p.wear.filter(k=>n>1||k>1),n]
 if(op==='upgrade'&&n<5&&s.hq[n]<5&&coins>=100){p.gold-=100;s.hq[n]++}
 }
 if(op==='routines'){
 const ok=Array.isArray(b.lists)&&b.lists.length<=20&&b.lists.every(r=>typeof r.id==='string'&&/^[a-z0-9]{1,20}$/.test(r.id)&&typeof r.name==='string'&&r.name.length<=60&&Array.isArray(r.items)&&r.items.length<=50&&r.items.every(x=>typeof x.name==='string'&&x.name.length<=100&&Number.isInteger(x.seconds)&&x.seconds>=5&&x.seconds<=7200&&(x.notes===undefined||typeof x.notes==='string'&&x.notes.length<=200)))
 if(!ok)throw Error()
 p.lists=b.lists.map(r=>({id:r.id,name:r.name,items:r.items.map(x=>({name:x.name,seconds:x.seconds,notes:x.notes||''}))}))
 }
 return s
}
export {cats,catLevel,update,stats,kind,day,bosses,shop}
