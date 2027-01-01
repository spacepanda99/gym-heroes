let partnerAtGym=false
// Club coordinates from https://www.planetfitness.com/gyms/coos-bay-or
let automatic=localStorage.gymAuto==='1',gpsUntil=0,locationEpoch=0
let gpsStatus='Checking location…'
const here=()=>Date.now()<(automatic?gpsUntil:Number(localStorage.gymUntil))
function setAutomatic(enabled){
 automatic=enabled
 localStorage.gymAuto=enabled?'1':'0'
 localStorage.gymUntil=0
 gpsUntil=0
 locationEpoch++
 if(enabled)locateGym()
 transmit()
 showPresence()
}
function manualCheck(){
 const leaving=here()
 if(automatic)setAutomatic(false)
 localStorage.gymUntil=leaving?0:Date.now()+7200000
 transmit()
 showPresence()
}
function locateGym(){
 if(!automatic||document.hidden||i===null)return
 const request=++locationEpoch
 function report(label,inside=false){
  if(request!==locationEpoch||!automatic||document.hidden)return
  gpsStatus=label
  gpsUntil=inside?Date.now()+75000:0
  showPresence()
  transmit()
 }
 if(!navigator.geolocation)return report('Location unavailable. Use manual check-in.')
 gpsStatus='Checking location…'
 try{
  navigator.geolocation.getCurrentPosition(({coords,timestamp})=>{
   const {latitude,longitude,accuracy}=coords
   if(![latitude,longitude,accuracy,timestamp].every(Number.isFinite)||accuracy>65||Date.now()-timestamp>30000)
    return report('Weak location signal. Retrying automatically.')
   const meters=Math.hypot((latitude-43.384516)*111195,(longitude+124.222101)*80816)
   const inside=meters<=100
   report(inside?'Checked in automatically • Coos Bay':'Outside the gym area',inside)
  },err=>report(err.code===1?'Location blocked. Allow location in Chrome or check in manually.':'No location fix. Retrying automatically.'),
  {enableHighAccuracy:true,maximumAge:15000,timeout:18000})
 }catch{report('Location unavailable. Use manual check-in.')}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){locationEpoch++;gpsUntil=0}
 else locateGym()
})
setInterval(locateGym,45000)
function openGps(){
 showPresence()
 document.querySelector('#gpsBox').showModal()
}
// Phone pairing: either phone shows a code, the other types it. It never touches workout data.
localStorage.removeItem('gymPair') // forget pairings from the old 10-digit system
let code=localStorage.gymCode||'',hosting=localStorage.gymHost==='1'
let peer,channel,lastSignal=0,started=0,partnerHero=null,issue=''
const peerId=c=>'gymheroes-v2-'+c
function showPresence(){
 if(i===null)return
 const open=!!channel?.open&&lastSignal>0
 const online=open&&Date.now()-lastSignal<16000
 const partner=names[partnerHero]||'your partner'
 const message=online?'Connected to '+partner:!code?'Not paired':!navigator.onLine?'No internet':issue||'Waiting for the other phone'
 for(const el of document.querySelectorAll('.presence')){
  el.dataset.live=online?'online':'away'
  el.textContent='● '+message
 }
 document.querySelector('#gpsSummary').textContent=here()?(automatic?'Checked in':'Manual'):!automatic?'Off':gpsStatus.includes('blocked')?'Blocked':gpsStatus.startsWith('Outside')?'Away':gpsStatus.startsWith('Checking')?'Checking…':'No fix'
 document.querySelector('#gpsToggle').checked=automatic
 document.querySelector('#gpsStatus').textContent=automatic?gpsStatus:here()?'Manually checked in':'Automatic check-in off'
 document.querySelector('#checkin').textContent=automatic?(here()?'Check out & turn off GPS':'Switch to manual check-in'):here()?'Check out':'Check in for 2 hours'
 const action=document.querySelector('#pairHome')
 action.textContent=online?(here()&&partnerAtGym?'⚡ Together':'● Connected'):'Pair phones'
 action.setAttribute?.('data-live',online?(here()&&partnerAtGym?'together':'online'):'away')
 document.querySelector('#pairSetup').hidden=online
 document.querySelector('#myCode').hidden=!hosting||!code
 document.querySelector('#pairCode').textContent=code.slice(0,3)+' '+code.slice(3)
 document.querySelector('#disconnect').hidden=!code||(hosting&&!online)
}
function newCode(){
 const n=crypto.getRandomValues(new Uint32Array(1))[0]%1000000
 savePair(String(n).padStart(6,'0'),true)
}
function savePair(next,host){
 code=next
 hosting=host
 localStorage.gymCode=code
 localStorage.gymHost=host?'1':'0'
 restartPeer()
}
function restartPeer(){
 const old=peer
 peer=null;channel=null;lastSignal=0;issue=''
 old?.destroy()
 pulse()
}
function pairHomeAction(){
 if(i===null)return
 document.querySelector('#pairError').textContent=''
 document.querySelector('#joinCode').value=''
 if(!code)newCode()
 showPresence()
 document.querySelector('#pairBox').showModal()
}
function joinWithCode(){
 const typed=document.querySelector('#joinCode').value.replace(/[\s-]/g,'')
 const error=!/^\d{6}$/.test(typed)?'Enter all 6 digits.':hosting&&typed===code?'That is this phone’s code. Type it on the other phone.':''
 document.querySelector('#pairError').textContent=error
 if(error)return
 document.querySelector('#joinCode').blur()
 savePair(typed,false)
}
function disconnectPair(){
 delete localStorage.gymCode
 delete localStorage.gymHost
 code='';hosting=false
 restartPeer()
 newCode()
}
function transmit(){
 if(channel?.open)channel.send({present:!document.hidden,hero:i,checkin:here()})
}
function attach(c){
 const old=channel
 channel=c;started=Date.now();lastSignal=0
 old?.close()
 c.on('open',transmit)
 c.on('data',data=>{
  if(c!==channel||typeof data?.present!=='boolean')return
  // A hidden app stays paired but shows as away.
  lastSignal=data.present?Date.now():1
  partnerHero=data.hero;partnerAtGym=data.checkin===true
  issue=''
  showPresence()
 })
 function lost(){if(c===channel){channel=null;lastSignal=0;showPresence()}}
 c.on('close',lost);c.on('error',lost)
}
function pulse(){
 if(i===null)return
 showPresence()
 if(!code||document.hidden||!navigator.onLine)return
 if(!peer||peer.destroyed){
  if(typeof Peer==='undefined'){issue='Reload the app to pair';showPresence();return}
  const options={secure:true,debug:0}
  const p=peer=hosting?new Peer(peerId(code),options):new Peer(options)
  channel=null;lastSignal=0
  p.on('connection',c=>{if(p===peer&&hosting)attach(c);else c.close()})
  p.on('open',()=>{if(peer===p){issue='';pulse()}})
  p.on('error',e=>{
   if(peer!==p)return
   if(e.type==='peer-unavailable'){channel=null;lastSignal=0;issue='Code not found yet. Keep the other phone open.'}
   else issue='Reconnecting…'
   showPresence()
  })
  return
 }
 if(peer.disconnected){try{peer.reconnect()}catch{}return}
 if(channel&&Date.now()-(lastSignal>1?lastSignal:started)>20000&&!(channel.open&&lastSignal===1)){
  const old=channel
  channel=null;lastSignal=0;issue='Could not connect. Try the same Wi-Fi.'
  old.close()
 }
 if(!hosting&&peer.open&&!channel)attach(peer.connect(peerId(code),{reliable:true,serialization:'json'}))
 transmit()
}
window.addEventListener('storage',event=>{
 if(event.key!=='gymCode')return
 // Another tab changed the pairing and now owns it.
 const old=peer
 peer=null;channel=null;lastSignal=0;code=''
 old?.destroy()
 showPresence()
})
window.addEventListener('pagehide',()=>{
 const old=peer
 peer=null;channel=null;lastSignal=0
 old?.destroy()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)transmit();else pulse()})
window.addEventListener('offline',()=>{lastSignal=0;showPresence()})
setInterval(pulse,4500)
