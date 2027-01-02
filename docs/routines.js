// Routines: build from the equipment list, reorder, then run station by station.
const GAP=15 // seconds to walk to the next machine
let editing=null,gapEnd=0
const runStore=()=>'gym-heroes:run:'+key
function loadRun(){try{return JSON.parse(localStorage.getItem(runStore()))}catch{return null}}
function setRun(next){run=next;gapEnd=0;if(run)localStorage.setItem(runStore(),JSON.stringify(run));else localStorage.removeItem(runStore())}
const myLists=()=>s.heroes[i].lists||[]
const routine=()=>myLists().find(r=>r.id===editing)
const duration=sec=>time(sec*1000)
const total=items=>duration(items.reduce((v,x)=>v+x.seconds,0))
const attr=t=>esc(t).replaceAll('"','&quot;')
function saveLists(redraw=true){sync('routines',{lists:myLists()});if(redraw)render()}
function createRoutine(){
 const id=Date.now().toString(36)
 s.heroes[i].lists=[...myLists(),{id,name:'Routine '+(myLists().length+1),items:[]}]
 editing=id
 saveLists(false)
 go('add')
}
function nameRoutine(id){
 editRoutine(id)
 const input=$('.routineName')
 input.focus()
 input.select()
}
function editRoutine(id){editing=id;go('edit')}
function deleteRoutine(id){
 if(!confirm('Delete this routine?'))return
 localStorage.removeItem(routineMusicKey(id))
 s.heroes[i].lists=myLists().filter(r=>r.id!==id)
 saveLists()
}
function renameRoutine(value){const r=routine();if(r&&value.trim()){r.name=value.trim().slice(0,60);saveLists(false)}}
// Reads the time set next to an Add button.
function pickedSeconds(box){
 const sec=Math.round((+box.querySelector('.addMin').value||0)*60+(+box.querySelector('.addSec').value||0))
 return Math.min(7200,Math.max(5,sec))
}
function defaultSeconds(){
 const value=Number(localStorage.getItem('gym:duration:'+i))
 return Number.isInteger(value)&&value>=5&&value<=7200?value:1800
}
function timeInputs(mode='add',seconds=defaultSeconds(),k=0){
 const edit=mode==='edit',station=mode==='station'
 function select(min){
  const field=min?'minutes':'seconds'
  const value=min?Math.floor(seconds/60):seconds%60
  const options=Array.from({length:min?121:60},(_,n)=>`<option value="${n}"${value===n?' selected':''}>${String(n).padStart(2,'0')}</option>`).join('')
  return `<label>${mode==='add'?(min?'Min':'Sec'):(min?'Minutes':'Seconds')}<select class="${min?'addMin':'addSec'}" ${station?'name="'+field+'"':''} ${edit?'id="'+(min?'min':'sec')+k+'"':''} onchange="adjustTime(this${edit?','+k:''})">${options}</select></label>`
 }
 return `<div class="timePick" data-kind="${mode}"><div class="addTime">${select(true)}${select(false)}</div><button type="button" class="saveTime" onclick="saveTime(this)">Set as default</button></div>`
}
function putTime(box,seconds){
 box.querySelector('.addMin').value=Math.floor(seconds/60)
 box.querySelector('.addSec').value=seconds%60
}
function adjustTime(input,k){
 const box=input.closest('.timePick')
 putTime(box,pickedSeconds(box))
 if(k!==undefined)setLength(k)
}
function saveTime(button){
 const seconds=pickedSeconds(button.closest('.timePick'))
 const old=defaultSeconds()
 localStorage.setItem('gym:duration:'+i,String(seconds))
 for(const box of document.querySelectorAll('.timePick[data-kind="add"]')){
  if(pickedSeconds(box)===old)putTime(box,seconds)
 }
 toast('Default time saved · '+duration(seconds))
 button.textContent='✓ Saved · '+duration(seconds)
 setTimeout(()=>button.textContent='Set as default',1800)
}
function flowChart(items){
 if(!items.length)return '<small>Your routine will build here as you add exercises.</small>'
 return '<ol>'+items.map((x,k)=>`<li><button type="button" aria-label="Edit ${attr(x.name)}" onclick="openStep(${k})"><b>${k+1}</b><span>${esc(x.name)}</span><time>${duration(x.seconds)}</time></button></li>`).join('')+'</ol>'
}
// Tapping a step in the flow chart changes its time or deletes it.
function openStep(k){
 const item=routine()?.items[k]
 if(!item)return
 const box=document.createElement('dialog')
 box.className='stepBox'
 box.innerHTML=`<h2>${k+1}. ${esc(item.name)}</h2>${timeInputs('step',item.seconds)}<button class="gold" data-act="save">Save time</button><button data-act="delete">Delete from routine</button><button class="plain" data-act="close">Cancel</button>`
 box.querySelector('.saveTime').remove()
 box.onclick=event=>{
  const act=event.target.closest('button')?.dataset.act
  if(!act)return
  const items=routine()?.items,at=items?.indexOf(item)??-1
  if(act!=='close'&&at>=0){
   if(act==='save')item.seconds=pickedSeconds(box)
   else items.splice(at,1)
   saveLists(false)
   const left=$('#flow').scrollLeft
   showFlow()
   $('#flow').scrollLeft=left
   $('#addCount').textContent=items.length
  }
  box.close()
 }
 box.onclose=()=>box.remove()
 document.body.append(box)
 box.showModal()
}
function showFlow(){
 const box=$('#flow'),r=routine()
 if(!box||!r)return
 box.innerHTML=flowChart(r.items)
 box.scrollLeft=box.scrollWidth
 $('#flowTotal').textContent=total(r.items)
}
function addExercise(name,seconds){
 const r=routine()
 if(!r||!name.trim())return
 if(r.items.length>=50)return toast('A routine holds 50 exercises')
 r.items.push({name:name.trim().slice(0,100),seconds})
 saveLists(false)
 toast(name.trim()+' added')
 const count=$('#addCount');if(count)count.textContent=r.items.length
 showFlow()
}
function moveItem(k,step){
 const items=routine().items,j=k+step
 if(j<0||j>=items.length)return
 ;[items[k],items[j]]=[items[j],items[k]]
 saveLists()
}
function removeItem(k){routine().items.splice(k,1);saveLists()}
function setLength(k){
 const minutes=+$('#min'+k).value||0,seconds=+$('#sec'+k).value||0
 routine().items[k].seconds=Math.min(7200,Math.max(5,Math.round(minutes*60+seconds)))
 const item=routine().items[k]
 $('#min'+k).value=Math.floor(item.seconds/60);$('#sec'+k).value=item.seconds%60
 $('#routineTotal').textContent=total(routine().items)
 saveLists(false)
}
let readyId=null
function readyView(){
 const r=myLists().find(r=>r.id===readyId)
 if(!r?.items.length)return btn('Back to battle plans',"go('Workout')")
 const first=r.items[0],path=routineMusic(r.id),list=playlists(),k=list.findIndex(p=>p.path===path)
 return `<div class="launch">
 <div class="heroBanner" style="--heroRow:${i?100/3:0}%">
 <div class="eyebrow">AWESOME SQUAD</div><h2>${esc(r.name)}</h2>
 <b>${r.items.length} ${r.items.length===1?'exercise':'exercises'} · ${total(r.items)}</b></div>
 <div class="loadout"><div class="eyebrow">PAUSED · FIRST UP</div>
 <div class="routineRow"><div class="routineArt">${equipment(first.name)}</div><strong>${esc(first.name)}</strong></div>
 <div class="readyTime">${duration(first.seconds)}</div>
 ${first.notes?'<small>'+esc(first.notes)+'</small>':''}
 ${howButton(first.name)}
 ${k>=0?'<small>♫ '+esc(playlistTitle(list[k],k))+'</small>':''}
 </div>
 <button class="beginRun" onclick="beginRoutine()">Begin routine</button>
 <button class="cancelRun" onclick="go('Workout')">Cancel routine</button>
 ${r.items.length>1?'<h3>On deck</h3>'+r.items.slice(1).map((x,j)=>`<div class="deck"><b>${j+2}</b><span>${esc(x.name)}</span><strong>${duration(x.seconds)}</strong></div>`).join(''):''}</div>`
}
function startRoutine(id){
 if(s.active[i])return go('timer')
 if(!myLists().find(r=>r.id===id)?.items.length)return toast('Add an exercise first')
 readyId=id
 go('ready')
}
function beginRoutine(){
 const id=readyId
 if(!id||page!=='ready')return
 readyId=null
 if(s.active[i])return go('timer')
 const r=myLists().find(r=>r.id===id)
 if(!r?.items.length)return toast('Add an exercise first')
 localStorage.setItem(usesKey(id),String(timesUsed(r)+1))
 setRun({sessionId:crypto.randomUUID(),name:r.name,items:r.items.map(x=>({...x})),pos:0,station:null})
 startNext()
 const path=routineMusic(id)
 if(path)playMusic(path,true)
}
function startNext(){
 gapEnd=0;rest=0;$('#rest')?.remove()
 const item=run?.items[run.pos]
 if(item)sync('start',{sessionId:run.sessionId,routineName:run.name,name:item.name,notes:item.notes||'',seconds:item.seconds})
}
function cancelWorkout(){
 const active=s.active[i]
 const message=run?'Cancel this routine? Completed exercises and XP stay in your log. Your saved routine stays available.':'Cancel this exercise without logging it?'
 if(!confirm(message))return
 if(active)sync('cancel',{id:active.id})
 else endRoutine()
}
function endRoutine(){setRun(null);page='Workout';render()}
// Called after every sync: follows the station in progress and moves on once it is logged.
function trackRun(){
 if(!run)return
 const a=s.active[i]
 if(a){if(run.station!==a.id)setRun({...run,station:a.id});return}
 if(!run.station)return
 const done=s.log.some(l=>l.id===run.station)
 setRun({...run,finishedId:done&&run.pos+1===run.items.length?run.station:null,station:null,pos:run.pos+(done?1:0)})
 if(done&&page==='reward'&&run.pos<run.items.length)gapEnd=Date.now()+GAP*1000
}
function nextUp(){
 if(!run)return ''
 const next=run.items[run.pos+1]
 if(!next)return '<article><small>'+esc(run.name)+' · '+(run.pos+1)+' of '+run.items.length+'</small><strong>Last exercise</strong></article>'
 return `<article class="nextUp"><small>${esc(run.name)} · ${run.pos+1} of ${run.items.length}</small>
 <div class="routineRow"><div class="routineArt">${equipment(next.name)}</div><div><small>Next up</small><strong>${esc(next.name)} · ${duration(next.seconds)}</strong><small>${esc(next.notes||'')}</small><b>Starts in <span id="nextIn"></span></b></div></div></article>`
}
function afterStation(){
 const next=run?.items[run.pos]
 if(!next)return '<h2>Routine complete!</h2>'+btn('Done',"endRoutine()",'gold')+' '+btn('Replay celebration','celebrateRoutine()','plain')
 return `<article><small>Next up</small><div class="routineArt big">${equipment(next.name)}</div><strong>${esc(next.name)} · ${duration(next.seconds)}</strong>
 ${howButton(next.name)}
 <h2>${gapEnd?'Starts in <span id="gap">'+GAP+'</span>s':''}</h2>${btn('Start now','startNext()','gold')} ${btn('Cancel routine','cancelWorkout()','plain')}</article>`
}
function routineTick(){
 const a=s?.active[i]
 if(run&&a&&$('#nextIn'))$('#nextIn').textContent=time(remaining(a)+GAP*1000)
 if(!gapEnd)return
 if(page!=='reward'){gapEnd=0;return}
 const left=Math.ceil((gapEnd-Date.now())/1000)
 if($('#gap'))$('#gap').textContent=Math.max(0,left)
 if(left<=0)startNext()
}
function resumeCard(){
 if(s.active[i]||!run)return ''
 const next=run.items[run.pos]
 if(!next)return ''
 return `<article><small>${esc(run.name)} in progress</small><strong>Next: ${esc(next.name)} · ${duration(next.seconds)}</strong>${btn('Continue routine','startNext()','gold')} ${btn('Cancel routine','cancelWorkout()','plain')}</article>`
}
// Home screen: the three most used routines, with an arrow for the rest.
let allOnHome=false
const usesKey=id=>'gym:uses:'+i+':'+id
function timesUsed(r){
 const logged=new Set(s.log.filter(l=>l.i===i&&l.routineName===r.name).map(l=>l.sessionId||l.id)).size
 return Math.max(logged,Number(localStorage.getItem(usesKey(r.id)))||0)
}
function toggleHomeRoutines(){allOnHome=!allOnHome;render()}
function homeRoutines(){
 const sorted=[...myLists()].sort((a,b)=>timesUsed(b)-timesUsed(a))
 const more=sorted.length-3
 return '<div class="homeRoutines"><h2>Battle plans</h2>'+sorted.slice(0,allOnHome?sorted.length:3).map(r=>`<div class="homeRoutine"><div class="planTitle">
 <button class="openRoutine" onclick="editRoutine('${r.id}')">${esc(r.name)}</button>
 <button class="planIcon" aria-label="Edit ${attr(r.name)}" title="Edit" onclick="editRoutine('${r.id}')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l4 4M3 21l5-1L21 7a2 2 0 000-3l-1-1a2 2 0 00-3 0L4 16z"/></svg></button>
 <button class="planIcon removePlan" aria-label="Delete ${attr(r.name)}" title="Delete" onclick="deleteRoutine('${r.id}')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg></button>
 <small>${r.items.length} exercises · ${total(r.items)}</small></div><button class="gold" aria-label="Start ${attr(r.name)}" onclick="startRoutine('${r.id}')">▶ Start</button></div>`).join('')+
 (more>0?`<button class="moreRoutines" aria-expanded="${allOnHome}" onclick="toggleHomeRoutines()">${allOnHome?'▲ Show less':'▼ '+more+' more'}</button>`:'')+
 btn('+ Create routine','createRoutine()','plain')+'</div>'
}
function editView(){
 const r=routine()
 if(!r)return homeRoutines()
 return `${btn('‹ Battle plans',"go('Workout')")}<label>Routine name<input class="routineName" maxlength="60" value="${attr(r.name)}" onchange="renameRoutine(this.value)"></label>${musicPicker(r.id)}<small><span id="routineTotal">${total(r.items)}</span> total</small>`+
 r.items.map((x,k)=>`<article><div class="routineRow"><div class="routineArt">${equipment(x.name)}</div><strong>${k+1}. ${esc(x.name)}<small>${esc(x.notes||'')}</small></strong></div>
 ${howButton(x.name)}
 ${timeInputs('edit',x.seconds,k)}
 <div class="row"><button aria-label="Move up" onclick="moveItem(${k},-1)" ${k?'':'disabled'}>↑</button><button aria-label="Move down" onclick="moveItem(${k},1)" ${k<r.items.length-1?'':'disabled'}>↓</button><button onclick="removeItem(${k})">Remove</button></div></article>`).join('')+
 btn('+ Add exercises',"go('add')",'gold')+(r.items.length?' '+btn('▶ Start routine',"startRoutine('"+r.id+"')",'gold'):'')
}
function addView(){
 const r=routine()
 if(!r)return homeRoutines()
 return `<label>Routine name<input class="routineName" maxlength="60" value="${attr(r.name)}" onfocus="this.select()" onchange="renameRoutine(this.value)"></label>${musicPicker(r.id)}<div class="flowBar"><div id="flow">${flowChart(r.items)}</div><div class="flowFoot"><small><span id="flowTotal">${total(r.items)}</span> total</small>${btn('Done · <span id="addCount">'+r.items.length+'</span> added',"go('edit')",'gold')}</div></div>
 <div class="row"><button type="button" onclick="showRoutineGear('')">All exercises</button><button type="button" onclick="showRoutineGear('Free weights')">Free weights</button></div>
 <input id="findGear"  type="search" aria-label="Find equipment or muscle" placeholder="Search by name or muscle" oninput="filterRoutineGear(this.value)">`+
 library.map((list,g)=>`<div class="gearGroup"><h2>${groups[g]}</h2><div class="stationGrid">${list.map((name,k)=>`<div class="stationCard">${equipment(name)}<strong>${name}</strong><small>${muscleTargets(name).join(' · ')}</small>${timeInputs()}${g===0?'<button onclick="this.parentElement.querySelector(\'.addMin\').value=15;this.parentElement.querySelector(\'.addSec\').value=0">15 min</button>':''}<button class="gold"  onclick="addExercise(library[${g}][${k}],pickedSeconds(this.parentElement))">Add to routine</button></div>`).join('')}</div></div>`).join('')+
 `<form onsubmit="event.preventDefault();addExercise(this.custom.value,pickedSeconds(this));this.reset();putTime(this,defaultSeconds())"><input name="custom" maxlength="100" placeholder="Custom exercise">${timeInputs()}<button>Add to routine</button></form>`+
 btn('Done',"go('edit')",'gold')
}
function showRoutineGear(query){
 document.querySelector('#findGear').value=query
 filterRoutineGear(query)
}
function filterRoutineGear(query){
 const words=query.toLowerCase().trim().split(/\s+/)
 for(const group of document.querySelectorAll('.gearGroup')){
  const category=group.querySelector('h2').textContent.toLowerCase()
  let shown=0
  for(const card of group.querySelectorAll('.stationCard')){
   card.hidden=!words.every(word=>category.includes(word)||card.querySelector('strong').textContent.concat(' ',card.querySelector('small').textContent).toLowerCase().replaceAll('-',' ').includes(word.replaceAll('-',' ').replace(/^curls$/,'curl')))
   if(!card.hidden)shown++
  }
  group.hidden=!shown
 }
}
