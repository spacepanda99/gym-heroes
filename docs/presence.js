// Pairing has its own random ID, never the workout room key.
let incomingPair=location.hash.match(/^#pair=([a-f0-9]{32}|[A-HJ-NP-Z2-9]{12})$/)?.[1]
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
 const invite=incomingPair&&incomingPair!==pair
 const short=pair?.length===12
 document.querySelector('#pairAction').textContent=invite?'Accept pairing':!pair?'Create code':short?'Reconnect':'Create new code'
 document.querySelector('#pairAction').hidden=status!=='away'&&!invite
 document.querySelector('#pairCode').textContent=short?pair.match(/.{4}/g).join(' '):''
 document.querySelector('#pairCode').hidden=!short
 document.querySelector('#pairLink').hidden=!pair
 document.querySelector('#joinForm').hidden=status!=='away'||!!invite
 document.querySelector('#pairHelp').textContent=invite?'Accept this private invitation to pair with '+partner+'.':status!=='away'?'Your phones are connected. Keep both apps open.':short?'Both phones must show the same code. If they differ, enter Mike’s code on Vickie’s phone.':i===0?'Mike, create a code here. Leave this screen open for Vickie.':'Vickie, type the code from Mike’s phone below and tap Join Mike.'
 document.querySelector('#joinButton').textContent='Join '+partner
 document.querySelector('#pairHint').textContent=status!=='away'?'':!navigator.onLine?'Phone offline. Connect to the internet.':issue||(!pair?'Only one phone needs to create a code.':short?'If codes match, keep one tab open per phone. Try mobile data if gym Wi-Fi blocks the connection.':'Already waiting? Create a new code on Mike’s phone only.')
}
function disconnectPair(){
 localStorage.removeItem('gymPair')
 pair=null;lastSignal=0;partnerAtGym=false;issue=''
 const old=peer;channel=null;peer=null;old?.destroy()
 showPresence()
}
function makeCode(){
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 return Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>alphabet[b%32]).join('')
}
function savePair(code){
 if(!/^(?:[A-HJ-NP-Z2-9]{12}|[a-f0-9]{32})$/.test(code))return false
 if(pair!==code)disconnectPair()
 pair=code
 localStorage.gymPair=code
 incomingPair=null
 document.querySelector('#joinCode').value=''
 document.querySelector('#pairError').textContent=''
 pulse()
 return true
}
function joinWithCode(){
 const input=document.querySelector('#joinCode').value.trim()
 const code=input.split('#pair=').pop().replace(/[\s-]/g,'')
 if(!savePair(code.length===32?code.toLowerCase():code.toUpperCase())){
 document.querySelector('#pairError').textContent='Check the code on the other phone and try again.'
 }
}
function linkDevices(){
 if(incomingPair&&incomingPair!==pair)return savePair(incomingPair)
 if(!pair||pair.length===32)return savePair(makeCode())
 restartPeer()
}
function restartPeer(){
 const old=peer;peer=null;channel=null;lastSignal=0;issue=''
 old?.destroy()
 pulse()
}
async function copyPairLink(){
 const url=location.origin+location.pathname+'#pair='+pair
 try{await navigator.clipboard.writeText(url);document.querySelector('#pairError').textContent='Link copied. Send it privately to '+names[1-i]+'.'}
 catch{prompt('Copy this private pairing link',url)}
}
window.addEventListener('storage',event=>{
 if(event.key!=='gymPair')return
 pair=localStorage.getItem('gymPair')
 restartPeer()
})
window.addEventListener('hashchange',()=>{
 const code=location.hash.match(/^#pair=([a-f0-9]{32}|[A-HJ-NP-Z2-9]{12})$/)?.[1]
 if(!code)return
 incomingPair=code
 history.replaceState(null,'',location.pathname)
 showPresence()
 if(i!==null&&!document.querySelector('#pairBox').open)document.querySelector('#pairBox').showModal()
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
