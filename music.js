// Spotify player. It lives outside #panel so screen changes never restart the music.
const musicStore='gym-heroes:music'
function playlists(){try{return JSON.parse(localStorage.getItem(musicStore))||[]}catch{return []}}
function spotifyPath(link){
 const m=link.match(/(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?|^\s*spotify:)(playlist|album)[\/:]([A-Za-z0-9]{10,40})/)
 return m?m[1]+'/'+m[2]:null
}
function showPlaylists(){
 const box=document.querySelector('#playlists')
 const list=playlists()
 box.replaceChildren(...list.map((p,k)=>{
  const row=document.createElement('div'),play=document.createElement('button'),remove=document.createElement('button')
  row.className='row'
  const title=p.name==='Squad playlist'&&p.path===squadPlaylist?'Spotify playlist '+(k+1):p.name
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
function playMusic(path){
 const frame=document.querySelector('#spotify')
 frame.src='https://open.spotify.com/embed/'+path
 frame.hidden=false
 const open=document.querySelector('#openSpotify')
 open.href='https://open.spotify.com/'+path
 open.hidden=false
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
 showPlaylists()
 playMusic(path)
}
function removePlaylist(k){
 const list=playlists(),[gone]=list.splice(k,1)
 localStorage.setItem(musicStore,JSON.stringify(list))
 const frame=document.querySelector('#spotify')
 if(frame.src.endsWith(gone.path)){
  frame.removeAttribute('src');frame.hidden=true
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
