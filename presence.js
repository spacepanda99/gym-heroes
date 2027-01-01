// Pairing has its own random ID, never the workout room key.
const incomingPair=location.hash.match(/^#pair=([a-f0-9]{32})$/)?.[1]
let pair=localStorage.getItem('gymPair'),peer,channel,lastSignal=0,partnerAtGym=false,started=0,issue=''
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
function squadState(now,seen,me,them){
 if(!seen||now-seen>=16000)return 'away'
 return me&&them?'together':'online'
}
function openGps(){
 showPresence()
 document.querySelector('#gpsBox').showModal()
}
function showPresence(){
 if(i===null)return
 const status=squadState(Date.now(),lastSignal,here(),partnerAtGym)
 const partner=names[1-i]
 const message=!pair?'Pair phones':status==='together'?'Together • Coos Bay':status==='online'?'Connected • '+partner+(partnerAtGym?' checked in':' online'):issue||'Waiting for '+partner
 for(const el of document.querySelectorAll('.presence')){
 el.dataset.live=status
 el.textContent=(status==='together'?'⚡ ':'● ')+message+(here()&&status!=='together'?' · You’re checked in':'')
 }
 document.querySelector('#gpsSummary').textContent=here()?(automatic?'Checked in':'Manual check-in'):!automatic?'Off':gpsStatus.includes('blocked')?'Blocked':gpsStatus.startsWith('Outside')?'On · Away':gpsStatus.startsWith('Checking')?'Checking…':'No fix'
 document.querySelector('#gpsToggle').checked=automatic
 document.querySelector('#gpsStatus').textContent=automatic?gpsStatus:here()?'Manually checked in':'Automatic check-in off'
 document.querySelector('#checkin').textContent=automatic?(here()?'Check out & turn off GPS':'Switch to manual check-in'):here()?'Check out':'Check in for 2 hours'
 document.querySelector('#disconnect').hidden=!pair
 document.querySelector('#pairAction').textContent=incomingPair&&incomingPair!==pair?'Accept pairing':pair?'Copy pairing link':'Pair phones & copy link'
}
function disconnectPair(){
 localStorage.removeItem('gymPair')
 pair=null;lastSignal=0;partnerAtGym=false;issue=''
 const old=peer;channel=null;peer=null;old?.destroy()
 showPresence()
}
async function linkDevices(){
 const accept=incomingPair&&incomingPair!==pair
 if(accept||!pair){
 if(pair&&!confirm('Replace your existing phone pairing?'))return
 disconnectPair()
 pair=accept?incomingPair:crypto.randomUUID().replaceAll('-','')
 localStorage.gymPair=pair
 pulse()
 }
 if(accept){toast('Pairing saved');return}
 const url=location.origin+location.pathname+'#pair='+pair
 try{await navigator.clipboard.writeText(url);toast('Private link copied. Send it to '+names[1-i])}
 catch{prompt('Copy this private pairing link',url)}
}
function transmit(){
 if(channel?.open)channel.send({present:!document.hidden,checkin:here()})
}
function attach(c){
 if(channel&&channel!==c)channel.close()
 channel=c;started=Date.now()
 c.on('open',transmit)
 c.on('data',data=>{
 if(c!==channel||typeof data?.present!=='boolean')return
 lastSignal=data.present?Date.now():0
 partnerAtGym=data.checkin===true
 issue=''
 showPresence()
 })
 function lost(){if(c===channel){channel=null;lastSignal=0;showPresence()}}
 c.on('close',lost);c.on('error',lost)
}
function pulse(){
 if(i===null)return
 showPresence()
 if(!pair||document.hidden||!navigator.onLine)return
 const me='gym-'+pair+'-'+i,other='gym-'+pair+'-'+(1-i)
 if(!peer||peer.destroyed){
 const p=peer=new Peer(me,{secure:true,debug:0})
 p.on('connection',c=>{if(p===peer&&c.peer===other&&i===1)attach(c);else c.close()})
 p.on('open',()=>{if(peer===p){issue='';pulse()}})
 p.on('error',e=>{if(peer!==p)return
 if(e.type==='peer-unavailable'){channel?.close();channel=null;lastSignal=0}
 else issue=e.type==='unavailable-id'?'Hero already connected':'Reconnecting…'
 showPresence()})
 return
 }
 if(peer.disconnected){peer.reconnect();return}
 if(channel&&Date.now()-(lastSignal||started)>20000){channel.close();channel=null;lastSignal=0}
 if(peer.open&&i===0&&!channel)attach(peer.connect(other,{reliable:true}))
 transmit()
}
function startPresence(){
 locateGym()
 if(incomingPair&&incomingPair!==pair)document.querySelector('#pairBox').showModal()
 pulse()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)transmit();else pulse()})
window.addEventListener('offline',()=>{lastSignal=0;showPresence()})
setInterval(pulse,4500)
