// One-time update for January 1, 2027: a fresh start for Mike plus that day's workout for both.
const seedId='2027-01-01',workoutEnd=1798835953000
function applyToday(){
 const store='gym-heroes:v1:'+key
 if(Date.now()>workoutEnd+3*86400000)return // never rewrite stats long afterwards
 const old=JSON.parse(localStorage.getItem(store)||'{}')
 if(old.seed===seedId)return
 const items=[['Treadmill walk',15,''],['Stair climber',15,''],['Hip abduction',6,'70 lb · 3 sets · 30 reps'],['Leg press',6,'40 lb · 3 sets · 25 reps'],['Leg extension',5,'30 lb · 3 sets · 20 reps'],['Leg curl',5,'25 lb · 3 sets · 15 reps'],['Ab crunch',8,'100 reps']].map(([name,minutes,notes])=>({name,seconds:minutes*60,notes}))
 // Replay the workout through the game so XP, damage, combos and missions are the real ones.
 const done={}
 let at=workoutEnd-items.reduce((v,x)=>v+x.seconds*1000,0)
 for(const x of items){
  for(const j of [0,1])update(done,{i:j,op:'start',...x},at)
  at+=x.seconds*1000
  for(const j of [0,1])update(done,{i:j,op:'read'},at)
 }
 const next=update(old,{i:0,op:'read'},Date.now())
 next.log=[...done.log,...next.log.filter(l=>l.i===1)].sort((a,b)=>b.end-a.end)
 const routine={id:'legday',name:'Leg day',items}
 const [mine,hers]=done.heroes
 next.heroes=[{...mine,lists:[routine]},{...next.heroes[1],claims:[...new Set([...next.heroes[1].claims,...hers.claims])],lists:[...(next.heroes[1].lists||[]).filter(r=>r.id!==routine.id),routine]}]
 next.active[0]=null
 next.seed=seedId
 localStorage.setItem(store,JSON.stringify(next))
 setRun(null)
}
