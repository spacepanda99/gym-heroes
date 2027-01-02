// One-time update for January 1, 2027: a fresh start for Mike plus that day's workout for both.
const seedId='2027-01-01',workoutEnd=1798835953000
function applyToday(){
 const store='gym-heroes:v1:'+key
 const old=JSON.parse(localStorage.getItem(store)||'{}')
 if(old.seed!==seedId&&Date.now()>workoutEnd+3*86400000)return // never rewrite stats long afterwards
 const items=[['Treadmill walk',15,''],['Stair climber',15,''],['Hip abduction',6,'70 lb · 3 sets · 30 reps'],['Leg press',6,'40 lb · 3 sets · 25 reps'],['Leg extension',5,'30 lb · 3 sets · 20 reps'],['Leg curl',5,'25 lb · 3 sets · 15 reps'],['Ab crunch',8,'100 reps']].map(([name,minutes,notes])=>({name,seconds:minutes*60,notes}))
 // Match only the exact timestamps and stations from the original import.
 const session={sessionId:seedId+'-legday',routineName:'Leg day'}
 // Mike confirmed 3 sets of 15 for the imported workout only.
 function mikeNotes(notes){
  return notes.replace(/3 sets · (30|25|20) reps$/, '3 sets · 15 reps')
 }
 if(old.seed===seedId){
  let end=workoutEnd,changed=false
  for(const x of items.slice().reverse()){
   for(const row of old.log||[])if(row.end===end&&row.name===x.name&&row.seconds===x.seconds){
    if(!row.sessionId){
     Object.assign(row,session)
     changed=true
    }
    if(row.i===0&&row.sessionId===session.sessionId&&row.notes===x.notes&&mikeNotes(x.notes)!==x.notes){
     row.notes=mikeNotes(x.notes)
     changed=true
    }
   }
   end-=x.seconds*1000
  }
  if(changed)localStorage.setItem(store,JSON.stringify(old))
  return
 }
 // Replay the workout through the game so XP, damage, combos and missions are the real ones.
 const done={}
 let at=workoutEnd-items.reduce((v,x)=>v+x.seconds*1000,0)
 for(const x of items){
  for(const j of [0,1])update(done,{i:j,op:'start',...session,...x,notes:j===0?mikeNotes(x.notes):x.notes},at)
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
