// Spotify player. It lives outside #panel so screen changes never restart the music.
const musicStore='gym-heroes:music'
function playlists(){try{return JSON.parse(localStorage.getItem(musicStore))||[]}catch{return []}}
function spotifyPath(link){
 const m=link.match(/(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?|^\s*spotify:)(playlist|album)[\/:]([A-Za-z0-9]{10,40})/)
 return m?m[1]+'/'+m[2]:null
}
const routineMusicKey=id=>'gym:playlist:'+i+':'+id
function routineMusic(id){
 const path=localStorage.getItem(routineMusicKey(id))
 return playlists().some(p=>p.path===path)?path:''
}
function playlistTitle(p,k){
 return p.name==='Squad playlist'&&p.path===squadPlaylist?'Spotify playlist '+(k+1):p.name
}
function musicPicker(id){
 const current=routineMusic(id)
 return `<label>🎵 Routine playlist<select id="routineMusic" onchange="chooseMusic(this)"><option value="">No playlist</option>${playlists().map((p,k)=>`<option value="${attr(p.path)}" ${p.path===current?'selected':''}>${esc(playlistTitle(p,k))}</option>`).join('')}<option value="+">+ Add playlist</option></select></label>`
}
function chooseMusic(select){
 if(select.value==='+'){
  select.dataset.adding="yes"
  select.value=routineMusic(editing)
  document.querySelector('#music').open=true
  document.querySelector('#addMusic').open=true
  document.querySelector('#addMusic input').focus()
  return
 }
 delete select.dataset.adding
 localStorage.setItem(routineMusicKey(editing),select.value)
}
function showPlaylists(){
 const picker=document.querySelector('#routineMusic')
 if(picker)picker.closest('label').outerHTML=musicPicker(editing)
 const box=document.querySelector('#playlists')
 const list=playlists()
 box.replaceChildren(...list.map((p,k)=>{
  const row=document.createElement('div'),play=document.createElement('button'),remove=document.createElement('button')
  row.className='row'
  const title=playlistTitle(p,k)
  play.textContent='▶ '+title
  play.onclick=()=>playMusic(p.path)
  remove.textContent='✕'
  remove.className='remove'
  remove.setAttribute('aria-label','Remove '+title)
  remove.onclick=()=>removePlaylist(k)
  row.append(play,remove)
  return row
 }))
 if(!list.length)box.textContent='No playlists saved on this device yet.'
}
let controller,spotifyAPI,playerVersion=0
function playMusic(path,autoplay=false){
 const version=++playerVersion
 const old=document.querySelector('#spotify')
 const host=document.createElement('div')
 host.id='spotify'
 controller?.destroy?.()
 old.replaceWith(host)
 controller=null
 const open=document.querySelector('#openSpotify')
 open.href='https://open.spotify.com/'+path
 open.hidden=false
 open.dataset.path=path
 function manual(){
  if(version!==playerVersion)return
  const frame=document.createElement('iframe')
  frame.title='Spotify player'
  frame.allow='autoplay; encrypted-media; clipboard-write'
  frame.src='https://open.spotify.com/embed/'+path
  host.replaceChildren(frame)
 }
 if(!autoplay)return manual()
 document.querySelector('#music').open=true
 host.textContent='Opening Spotify…'
 let expired=false
 const fallback=setTimeout(()=>{expired=true;manual()},8000)
 if(!spotifyAPI)spotifyAPI=new Promise((resolve,reject)=>{
  window.onSpotifyIframeApiReady=resolve
  const script=document.createElement('script')
  script.src='https://open.spotify.com/embed/iframe-api/v1'
  script.onerror=()=>{spotifyAPI=null;reject()}
  document.head.append(script)
 })
 spotifyAPI.then(api=>{
  if(expired||version!==playerVersion)return
  const target=document.createElement('div')
  host.replaceChildren(target)
  api.createController(target,{width:'100%',height:152,uri:'spotify:'+path.replace('/',':')},player=>{
   if(expired||version!==playerVersion)return
   controller=player
   player.addListener('ready',()=>{
    if(expired||version!==playerVersion)return
    clearTimeout(fallback)
    player.play()
   })
  })
 }).catch(()=>{clearTimeout(fallback);manual()})
}
function addPlaylist(form){
 const path=spotifyPath(form.link.value),error=document.querySelector('#musicError')
 error.textContent=path?'':'Paste a playlist link: in Spotify tap ⋯, Share, Copy link.'
 if(!path)return
 const list=playlists().filter(p=>p.path!==path)
 list.push({path,name:form.playlist.value.trim()||'Playlist '+(list.length+1)})
 localStorage.setItem(musicStore,JSON.stringify(list))
 form.reset()
 document.querySelector('#addMusic').open=false
 if(document.querySelector('#routineMusic[data-adding]')){
  localStorage.setItem(routineMusicKey(editing),path)
  showPlaylists()
  document.querySelector('#music').open=false
  document.querySelector('#routineMusic').focus()
  return
 }
 showPlaylists()
 playMusic(path)
}
function removePlaylist(k){
 const list=playlists(),[gone]=list.splice(k,1)
 localStorage.setItem(musicStore,JSON.stringify(list))
 const frame=document.querySelector('#spotify')
 if(document.querySelector('#openSpotify').dataset.path===gone.path){
  playerVersion++
  controller?.destroy?.();controller=null
  frame.replaceChildren();frame.hidden=true
  document.querySelector('#openSpotify').hidden=true
 }
 showPlaylists()
}
// The squad playlist is added once, so removing it sticks.
const squadPlaylist='playlist/3bhBIRGdvMQQrgK1T10sRZ'
if(!localStorage.getItem(musicStore+'-seeded')){
 localStorage.setItem(musicStore,JSON.stringify([{path:squadPlaylist,name:'Squad playlist'},...playlists().filter(p=>p.path!==squadPlaylist)]))
 localStorage.setItem(musicStore+'-seeded','1')
}
showPlaylists()
