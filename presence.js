// Pairing has its own random ID, never the workout room key.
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
 const message=!pair?'Not paired':status==='together'?'Together • Coos Bay':status==='online'?'Connected • '+partner+(partnerAtGym?' checked in':' online'):issue||'Waiting for '+partner
 for(const el of document.querySelectorAll('.presence')){
 el.dataset.live=status
 el.textContent=(status==='together'?'⚡ ':'● ')+message+(here()&&status!=='together'?' · You’re checked in':'')
 }
 document.querySelector('#gpsSummary').textContent=here()?(automatic?'Checked in':'Manual'):!automatic?'Off':gpsStatus.includes('blocked')?'Blocked':gpsStatus.startsWith('Outside')?'Away':gpsStatus.startsWith('Checking')?'Checking…':'No fix'
 document.querySelector('#gpsToggle').checked=automatic
 document.querySelector('#gpsStatus').textContent=automatic?gpsStatus:here()?'Manually checked in':'Automatic check-in off'
 document.querySelector('#checkin').textContent=automatic?(here()?'Check out & turn off GPS':'Switch to manual check-in'):here()?'Check out':'Check in for 2 hours'
 document.querySelector('#disconnect').hidden=!pair
 const live=status!=='away'
 const numeric=/^\d{10}$/.test(pair)
 const action=document.querySelector('#pairHome')
 action.textContent=status==='together'?'⚡ Together':live?'● Connected':i===0?'Generate code':'Enter Mike’s code'
 action.setAttribute?.('data-live',status)
 document.querySelector('#pairAction').hidden=i!==0||live
 document.querySelector('#pairAction').textContent=numeric?'Generate a new code':'Generate code'
 document.querySelector('#pairCode').hidden=!numeric||live
 document.querySelector('#pairCode').textContent=numeric?pair.slice(0,5)+' '+pair.slice(5):''
 document.querySelector('#joinForm').hidden=i!==1||live
 document.querySelector('#pairHelp').textContent=live?'Connected! Both phones will remember this pairing.':i===0?(numeric?'Enter this code on Vickie’s phone. Keep both apps open.':'Generate a code for Vickie.'):'Type the code shown on Mike’s phone.'
 document.querySelector('#pairHint').textContent=live?'':!navigator.onLine?'Connect to the internet.':pair&&numeric?'If the codes match but you stay disconnected, close duplicate tabs and try mobile data.':''
}
function pairHomeAction(){
 if(i===null)return
 const live=squadState(Date.now(),lastSignal,here(),partnerAtGym)!=='away'
 document.querySelector('#pairError').textContent=''
 if(i===0&&!live)generateCode()
 showPresence()
 document.querySelector('#pairBox').showModal()
 if(i===1&&!live)document.querySelector('#joinCode').focus()
}
function disconnectPair(){
 localStorage.removeItem('gymPair')
 pair=null;lastSignal=0;partnerAtGym=false;issue=''
 const old=peer;channel=null;peer=null;old?.destroy()
 showPresence()
}
function generateCode(){
 if(i!==0)return
 const digits=Array.from(crypto.getRandomValues(new Uint32Array(10)),n=>n%10).join('')
 savePair(digits)
}
function savePair(code){
 if(!/^\d{10}$/.test(code))return
 const changed=code!==pair
 pair=code
 localStorage.gymPair=code
 document.querySelector('#joinCode').value=''
 document.querySelector('#pairError').textContent=''
 if(changed||!channel?.open)restartPeer()
 else pulse()
}
function joinWithCode(){
 if(i!==1)return
 const code=document.querySelector('#joinCode').value.replace(/[\s-]/g,'')
 if(!/^\d{10}$/.test(code)){
 document.querySelector('#pairError').textContent='Enter all 10 digits from Mike’s phone.'
 return
 }
 savePair(code)
 document.querySelector('#joinCode').blur()
}
function restartPeer(){
 const old=peer;peer=null;channel=null;lastSignal=0;issue=''
 old?.destroy()
 pulse()
}
window.addEventListener('storage',event=>{
 if(event.key!=='gymPair')return
 // A newer tab owns the pairing. Do not claim its PeerJS ID.
 const old=peer
 peer=null;channel=null;lastSignal=0;pair=null
 old?.destroy()
 showPresence()
})
function transmit(){
 if(channel?.open)channel.send({present:!document.hidden,checkin:here()})
}
function attach(c){
 if(channel&&channel!==c)channel.close()
 channel=c;started=Date.now()
 if(c.peerConnection?.remoteDescription)issue='Partner found • Connecting…'
 c.peerConnection?.addEventListener('signalingstatechange',()=>{
  if(channel===c&&c.peerConnection?.remoteDescription&&!c.open){
   issue='Partner found • Connecting…'
   showPresence()
  }
 })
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
 if(typeof Peer==='undefined'){issue='Connection library unavailable. Reload this page.';showPresence();return}
 const p=peer=new Peer(me,{secure:true,debug:0})
 p.on('connection',c=>{if(p===peer&&c.peer===other&&i===1)attach(c);else c.close()})
 p.on('open',()=>{if(peer===p){issue='';pulse()}})
 p.on('error',e=>{if(peer!==p)return
 if(e.type==='peer-unavailable'){issue='';channel?.close();channel=null;lastSignal=0}
 else issue=e.type==='unavailable-id'?'Hero already connected':'Reconnecting…'
 showPresence()})
 return
 }
 if(peer.disconnected){try{peer.reconnect()}catch{}return}
 if(channel&&Date.now()-(lastSignal||started)>20000){channel.close();channel=null;lastSignal=0;issue=issue.startsWith('Partner found')?'Partner found • Network timed out. Try mobile data.':'Connection timed out. Check both codes or try mobile data.'}
 if(peer.open&&i===0&&!channel)attach(peer.connect(other,{reliable:true,serialization:'json'}))
 transmit()
}
window.addEventListener('pagehide',()=>{
 const old=peer
 peer=null;channel=null;lastSignal=0
 old?.destroy()
})
function startPresence(){
 locateGym()

 pulse()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)transmit();else pulse()})
window.addEventListener('offline',()=>{lastSignal=0;showPresence()})
setInterval(pulse,4500)
