import {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {adjacent,formatTime,searchTracks,toggleId,type Track} from './library'
import {previewProvider} from './provider'
import './style.css'

const paths: Record<string,string>={
 home:'M3 10 12 3l9 7v10h-6v-7H9v7H3z',search:'M21 21l-5.2-5.2M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
 library:'M4 5v14M9 5v14M14 5l6 14',heart:'M12 21S3 15.5 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.5-9 12-9 12z',
 play:'M8 5v14l12-7z',pause:'M8 5v14M16 5v14',prev:'M6 5v14M19 5 9 12l10 7z',next:'M18 5v14M5 5l10 7-10 7z',
 queue:'M3 6h18M3 12h13M3 18h10M18 15v6l5-3z',plus:'M12 5v14M5 12h14',volume:'M4 9v6h4l5 4V5L8 9zM17 9a5 5 0 0 1 0 6M20 6a9 9 0 0 1 0 12',
 note:'M9 18V5l11-2v13M9 18c0 2-2 3-4 3s-3-1-3-3 2-3 4-3 3 1 3 3zm11-2c0 2-2 3-4 3-2 0-3-1-3-3s2-3 4-3 3 1 3 3z',
 close:'M6 6l12 12M18 6 6 18',more:'M5 12h.1M12 12h.1M19 12h.1',down:'m6 9 6 6 6-6',arrow:'m9 18 6-6-6-6',history:'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5M12 7v5l3 2',gear:'M12 8a4 4 0 1 0 .01 0M11 2h2l1 3 2 .8 3-.8 1.5 1.5-.8 3 .8 2 3 1v2l-3 1-.8 2 .8 3-1.5 1.5-3-.8-2 .8-1 3h-2l-1-3-2-.8-3 .8L3.5 18l.8-3-.8-2-3-1v-2l3-1 .8-2-.8-3L5 3l3 .8 2-.8z',
 shuffle:'M3 6h3c4 0 8 12 12 12h3m-4-4 4 4-4 4M3 18h3c4 0 8-12 12-12h3m-4-4 4 4-4 4',
 repeat:'M4 7h15l-4-4m4 4-4 4M20 17H5l4-4m-4 4 4 4',folder:'M3 5h7l2 3h9v12H3z',list:'M4 5h16M4 12h16M4 19h16',
 moon:'M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z'
}
function Icon({name,size=20}:{name:string;size?:number}){return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={name==='more'?3:1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]||paths.note}/></svg>}
function Artwork({track,className=''}:{track?:Track;className?:string}){
 return <div className={'artwork art-'+(track?.tone||'blank')+' '+className} aria-hidden="true"><i/><b/><em/><span>{track?.source==='local'?<Icon name="note" size={32}/>:track?.source==='preview'?track.album.toUpperCase():<Icon name="note" size={30}/>}</span></div>
}
function read<T>(key:string,fallback:T):T{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
function save(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value))}catch{/* storage optional */}}
type Playlist={id:string;name:string;tracks:string[]}
const moods=['All','Workout','Relax','Energize','Feel good','Focus']
const browse=[['Relax','sea'],['Workout','motion'],['Feel good','gold'],['Energize','night'],['Focus','forest'],['Discover','orbit']]
function App(){
 const [catalog,setCatalog]=useState<Track[]>([]),[tab,setTab]=useState('Home'),[mood,setMood]=useState('All'),[q,setQ]=useState(''),[searchMode,setSearchMode]=useState('All'),[matched,setMatched]=useState<Track[]>([]),[local,setLocal]=useState<Track[]>([])
 const [favs,setFavs]=useState<string[]>(()=>read('echo-favourites-v3',[])),[playlists,setPlaylists]=useState<Playlist[]>(()=>read('echo-playlists-v3',[]))
 const [history,setHistory]=useState<string[]>(()=>read('echo-history-v3',[])),[queue,setQueue]=useState<string[]>([]),[current,setCurrent]=useState<Track>(),[playing,setPlaying]=useState(false),[duration,setDuration]=useState(0),[elapsed,setElapsed]=useState(0),[volume,setVolume]=useState(.8)
 const [sheet,setSheet]=useState<'player'|'settings'|'history'|'queue'|'playlist'|null>(null),[libraryTab,setLibraryTab]=useState('Playlists'),[libraryFilter,setLibraryFilter]=useState('All')
 const [theme,setTheme]=useState<string>(()=>read('echo-theme','light')),[shuffle,setShuffle]=useState(false),[repeat,setRepeat]=useState(false),[notice,setNotice]=useState(''),[playlistName,setPlaylistName]=useState(''),[selectedPlaylist,setSelectedPlaylist]=useState<string|null>(null),[lyrics,setLyrics]=useState(false)
 const input=useRef<HTMLInputElement>(null),audio=useRef<HTMLAudioElement>(null),urls=useRef<string[]>([]),carousel=useRef<HTMLDivElement>(null)
 const all=[...local,...catalog], get=(id:string)=>all.find(t=>t.id===id)
 useEffect(()=>{previewProvider.home().then(setCatalog)},[])
 useEffect(()=>{let active=true;previewProvider.search(q).then(items=>{if(active)setMatched(items)});return()=>{active=false}},[q])
 useEffect(()=>{save('echo-favourites-v3',favs)},[favs])
 useEffect(()=>{save('echo-playlists-v3',playlists)},[playlists])
 useEffect(()=>{save('echo-history-v3',history)},[history])
 useEffect(()=>{save('echo-theme',theme)},[theme])
 useEffect(()=>{if(audio.current)audio.current.volume=volume},[volume])
 useEffect(()=>()=>urls.current.forEach(URL.revokeObjectURL),[])
 const navigate=(name:string)=>{setTab(name);setQ('');setSearchMode('All');setSelectedPlaylist(null);setLibraryFilter('All');window.scrollTo({top:0,behavior:'auto'})}
 const select=(track:Track,open=false)=>{
   audio.current?.pause();setCurrent(track);setElapsed(0);setDuration(0);setLyrics(false);setPlaying(false)
   setHistory(h=>[track.id,...h.filter(id=>id!==track.id)].slice(0,50))
   if(track.source==='local'&&track.url&&audio.current){audio.current.src=track.url;audio.current.play().catch(()=>setNotice('Unable to play this file. Try a different audio format.'))}
   if(open)setSheet('player')
 }
 const play=()=>{if(!current){input.current?.click();return}if(current.source==='preview'){setNotice('Design preview only. Add your own audio file to listen.');return}if(playing)audio.current?.pause();else audio.current?.play().catch(()=>setNotice('Playback could not start.'))}
 const next=(direction:number)=>{const list=current?.source==='preview'?catalog.map(t=>t.id):queue;const id=shuffle&&list.length>1?list.filter(x=>x!==current?.id)[Math.floor(Math.random()*(list.length-1))]:adjacent(list,current?.id||'',direction);const t=id&&get(id);if(t)select(t)}
 const importFiles=(files:FileList|null)=>{
   if(!files)return
   const items=Array.from(files).filter(f=>f.type.startsWith('audio/')||/\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(f.name)).map((f,i)=>{
     const url=URL.createObjectURL(f);urls.current.push(url)
     return {id:'local-'+f.name+'-'+f.size+'-'+f.lastModified,title:f.name.replace(/\.[^.]+$/,''),artist:'On your device',album:'Local music',tone:['rain','night','gold','sea','forest','rose'][i%6],source:'local' as const,url}
   })
   if(!items.length){setNotice('No supported audio files selected.');return}
   const addition=items.filter(t=>!local.some(x=>x.id===t.id));setLocal(x=>[...addition,...x]);setQueue(x=>[...x,...addition.map(t=>t.id)]);navigate('Library');setLibraryTab('Songs');setLibraryFilter('Local');setNotice('Added '+addition.length+' local tracks. Nothing uploaded.')
 }
 const addPlaylist=()=>{const name=playlistName.trim();if(!name)return;setPlaylists(p=>[...p,{id:crypto.randomUUID(),name,tracks:[]}]);setPlaylistName('');setSheet(null);navigate('Library');setLibraryTab('Playlists')}
 const addCurrentToPlaylist=(id:string)=>{if(!current)return;setPlaylists(p=>p.map(x=>x.id===id?{...x,tracks:[...new Set([...x.tracks,current.id])]}:x));setNotice('Added to playlist.')}
 const pick=(track:Track)=>select(track,true)
 const favorite=(id:string)=>setFavs(x=>toggleId(x,id))
 const row=(t:Track)=><article className="song-row" key={t.id}><button className="row-main" onClick={()=>pick(t)}><Artwork track={t}/><span><strong>{t.title}</strong><small>{t.artist}</small></span></button><button className={'icon '+(favs.includes(t.id)?'liked':'')} aria-label={(favs.includes(t.id)?'Unlike ':'Like ')+t.title} aria-pressed={favs.includes(t.id)} onClick={()=>favorite(t.id)}><Icon name="heart"/></button><button className="icon" aria-label={'Open '+t.title} onClick={()=>pick(t)}><Icon name="more"/></button></article>
 const nav=(name:string,icon:string)=><button key={name} className={'nav-item '+(tab===name?'active':'')} aria-current={tab===name?'page':undefined} onClick={()=>navigate(name)}><Icon name={icon} size={23}/><span>{name}</span></button>
 const filtered=[...searchTracks(local,q),...matched]
 const homeTracks=mood==='All'?catalog:catalog.filter(t=>t.mood===mood)
 const libraryTracks=selectedPlaylist?playlists.find(p=>p.id===selectedPlaylist)?.tracks.map(get).filter((x):x is Track=>!!x)||[]:libraryFilter==='Liked'?all.filter(x=>favs.includes(x.id)):libraryFilter==='Local'?local:all
 const listSection=(tracks:Track[])=>tracks.length?<div className="song-list">{tracks.map(row)}</div>:<div className="empty"><Icon name="note" size={32}/><strong>No tracks here yet</strong><p>Import audio or select a track in the design preview.</p><button className="pill active-pill" onClick={()=>input.current?.click()}>Add local music</button></div>
 return <div className={'app theme-'+theme}>
  <aside className="desktop-nav"><div className="wordmark"><span className="symbol">◉</span> Echo Music</div><div className="nav-caption">BROWSE</div><nav>{nav('Home','home')}{nav('Search','search')}{nav('Library','library')}</nav><div className="side-bottom"><div className="status"><i/> DESIGN PREVIEW</div><p>Independent UI proposal. No remote stream provider connected.</p><a href="/source.zip" download>Source code · GPL-3.0</a></div></aside>
  <main className="main">
   <header className="header"><h1>{tab==='Home'?'Echo Music':tab}</h1><div className="header-actions"><button className="icon" aria-label="Recently opened" onClick={()=>setSheet('history')}><Icon name="history"/></button><button className="icon" aria-label="Add local audio" onClick={()=>input.current?.click()}><Icon name="plus"/></button><button className="icon settings" aria-label="Settings" onClick={()=>setSheet('settings')}><Icon name="gear"/></button></div><input ref={input} type="file" accept="audio/*,.wav,.mp3,.m4a,.ogg,.flac,.aac" multiple hidden onChange={e=>{importFiles(e.target.files);e.target.value=''}}/></header>
   <div className="content">
    {tab==='Home'&&<>
      <div className="chips">{moods.map(m=><button key={m} className={'pill '+(mood===m?'active-pill':'')} onClick={()=>setMood(m)}>{m}</button>)}</div>
      <div className="preview-line"><span><i/> PREVIEW CATALOGUE</span><span>Fictional artwork and tracks</span></div>
      <div className="featured" ref={carousel}>{homeTracks.map(t=><button key={t.id} className="feature-card" onClick={()=>pick(t)}><Artwork track={t}/><span><b>{t.title}</b><small>{t.artist}</small></span></button>)}</div>
      <div className="section-head"><div><div className="eyebrow">For you</div><h2>Quick picks</h2></div><button className="icon" aria-label="See all tracks" onClick={()=>navigate('Search')}><Icon name="arrow"/></button></div>
      <div className="quick-grid">{homeTracks.slice(0,6).map(row)}</div>
      <div className="section-head"><h2>Made for you</h2></div><div className="album-grid">{catalog.slice(2,7).map(t=><button key={t.id} className="album" onClick={()=>pick(t)}><Artwork track={t}/><strong>{t.album}</strong><small>{t.artist}</small></button>)}</div>
      <div className="local-banner"><div><b>Your own music</b><p>Import audio from your device for actual playback.</p></div><button className="pill active-pill" onClick={()=>input.current?.click()}><Icon name="plus" size={16}/> Add files</button></div>
    </>}
    {tab==='Search'&&<>
      <label className="searchbox"><Icon name="search"/><input autoFocus value={q} onChange={e=>setQ(e.target.value)} placeholder="Artists, Songs, Albums & More" aria-label="Search tracks"/>{q&&<button className="icon" onClick={()=>setQ('')} aria-label="Clear search"><Icon name="close"/></button>}</label>
      <div className="preview-line"><span><i/> PREVIEW CATALOGUE</span><span>Remote search not connected</span></div>
      {q?<><div className="chips">{['All','Songs','Albums','Artists'].map(t=><button key={t} className={'pill '+(searchMode===t?'active-pill':'')} onClick={()=>setSearchMode(t)}>{t}</button>)}</div><h2 className="subhead">Results · {filtered.length}</h2>{searchMode==='Albums'||searchMode==='Artists'?<div className="album-grid">{filtered.map(t=><button key={t.id} className="album" onClick={()=>pick(t)}><Artwork track={t}/><strong>{searchMode==='Artists'?t.artist:t.album}</strong><small>{t.title}</small></button>)}</div>:listSection(filtered)}</>:<><h2 className="subhead">Browse</h2><div className="browse-grid">{browse.map(([name,tone])=><button key={name} className={'browse-card art-'+tone} onClick={()=>setQ(name==='Discover'?'demo':name)}><i/><span>{name}</span></button>)}</div></>}
    </>}
    {tab==='Library'&&<>
      <div className="chips">{['Playlists','Songs','Albums','Artists'].map(t=><button key={t} className={'pill '+(libraryTab===t?'active-pill':'')} onClick={()=>{setLibraryTab(t);setSelectedPlaylist(null);setLibraryFilter('All')}}>{t}</button>)}</div>
      <div className="segmented"><button className="selected"><Icon name="library" size={17}/> In App Library</button><button onClick={()=>{input.current?.click()}}><Icon name="folder" size={17}/> Local files</button></div>
      <div className="library-cards">{[['Liked','heart'],['Local','folder'],['Recently opened','history'],['Queue','queue']].map(([name,icon])=><button key={name} className={'library-card '+(libraryFilter===name?'chosen':'')} onClick={()=>{if(name==='Recently opened'){setSheet('history');return}if(name==='Queue'){setSheet('queue');return}setLibraryFilter(name);setLibraryTab('Songs');setSelectedPlaylist(null)}}><Icon name={icon}/><b>{name}</b><Icon name="arrow" size={16}/></button>)}</div>
      {libraryTab==='Playlists'&&!selectedPlaylist?<><div className="section-head"><h2>Playlists</h2><button className="fab" aria-label="Create playlist" onClick={()=>{setPlaylistName('');setSheet('playlist')}}><Icon name="plus"/></button></div>{playlists.length?<div className="song-list">{playlists.map(p=><button className="playlist-row" key={p.id} onClick={()=>{setSelectedPlaylist(p.id);setLibraryTab('Songs')}}><span className="playlist-art"><Icon name="note"/></span><span><b>{p.name}</b><small>{p.tracks.length} tracks</small></span><Icon name="arrow"/></button>)}</div>:<div className="empty"><Icon name="library" size={32}/><strong>Your playlists will show up here</strong><p>Create your first playlist to organize tracks.</p></div>}</>:<><div className="section-head"><h2>{selectedPlaylist?playlists.find(p=>p.id===selectedPlaylist)?.name:libraryFilter!=='All'?libraryFilter:libraryTab}</h2>{selectedPlaylist&&<button className="pill" onClick={()=>{setSelectedPlaylist(null);setLibraryTab('Playlists')}}>Back</button>}</div>{libraryTab==='Albums'||libraryTab==='Artists'?<div className="album-grid">{libraryTracks.map(t=><button className="album" key={t.id} onClick={()=>pick(t)}><Artwork track={t}/><strong>{libraryTab==='Artists'?t.artist:t.album}</strong><small>{t.title}</small></button>)}</div>:listSection(libraryTracks)}</>}
    </>}
   </div>
  </main>
  <aside className="right-panel"><div className="section-head"><h2>Now playing</h2><button className="icon" aria-label="Open queue" onClick={()=>setSheet('queue')}><Icon name="queue"/></button></div><button className="now-art" onClick={()=>current&&setSheet('player')} aria-label="Open now playing"><Artwork track={current}/></button><h3>{current?.title||'Ready to listen'}</h3><p>{current?.artist||'Pick a track to preview the player'}</p>{current?.source==='preview'&&<div className="demo-tag">DESIGN PREVIEW · NO AUDIO</div>}<div className="section-head queue-head"><h2>Up next</h2><span>{queue.length} local tracks</span></div>{queue.length?queue.map(id=>{const t=get(id);return t?row(t):null}):<p className="muted">Add local files to create a playable queue.</p>}</aside>
  <div className="bottom">
   <div className="mini"><button className="mini-track" aria-label="Open player" onClick={()=>current?setSheet('player'):input.current?.click()}><Artwork track={current}/><span><b>{current?.title||'Ready to listen'}</b><small>{current?.artist||'Choose a track'}</small></span></button><div className="mini-controls"><button className="icon previous" aria-label="Previous" disabled={!current} onClick={()=>next(-1)}><Icon name="prev"/></button><button className="play-circle" aria-label={playing?'Pause':'Play'} onClick={play}><Icon name={playing?'pause':'play'}/></button><button className="icon" aria-label="Next" disabled={!current} onClick={()=>next(1)}><Icon name="next"/></button></div><div className="desktop-seek"><span>{formatTime(elapsed)}</span><input type="range" min={0} max={duration||1} step=".1" value={Math.min(elapsed,duration||1)} disabled={!duration} aria-label="Mini seek" onChange={e=>{if(audio.current)audio.current.currentTime=+e.target.value;setElapsed(+e.target.value)}}/><span>{formatTime(duration)}</span></div><button className="icon desktop-queue" aria-label="Queue" onClick={()=>setSheet('queue')}><Icon name="queue"/></button></div>
   <nav className="mobile-nav">{nav('Home','home')}{nav('Search','search')}{nav('Library','library')}</nav>
  </div>
  {sheet&&<div className="modal" onClick={()=>setSheet(null)}><section role="dialog" aria-modal="true" aria-label={sheet==='player'?'Now playing':sheet} className={'sheet '+(sheet==='player'?'player-sheet player-tone-'+(current?.tone||'blank'):'')} onClick={e=>e.stopPropagation()}>
   <div className="sheet-header"><button className="icon" aria-label="Close panel" onClick={()=>setSheet(null)}><Icon name="down"/></button><b>{sheet==='player'?'Now playing':sheet==='playlist'?'New playlist':sheet==='history'?'Recently opened':sheet==='settings'?'Settings':'Queue'}</b><button className="icon" aria-label="Close" onClick={()=>setSheet(null)}><Icon name="close"/></button></div>
   {sheet==='player'&&current&&<><div className="player-tabs"><button className={!lyrics?'chosen':''} onClick={()=>setLyrics(false)}> <Icon name="note" size={16}/> Song</button><button className={lyrics?'chosen':''} onClick={()=>setLyrics(true)}>Lyrics</button></div>{lyrics?<div className="lyrics-empty"><Icon name="note" size={36}/><b>Lyrics unavailable</b><p>No authorized lyrics provider connected.</p></div>:<Artwork track={current} className="player-art"/>}<div className="player-title"><div><h2>{current.title}</h2><p>{current.artist}</p></div><button className={'icon '+(favs.includes(current.id)?'liked':'')} aria-label="Like current song" aria-pressed={favs.includes(current.id)} onClick={()=>favorite(current.id)}><Icon name="heart" size={24}/></button></div>{current.source==='preview'&&<div className="demo-tag">DEMONSTRATION ONLY · IMPORT AUDIO TO PLAY</div>}<input type="range" min={0} max={duration||1} step=".1" value={Math.min(elapsed,duration||1)} disabled={!duration} aria-label="Seek" onChange={e=>{if(audio.current)audio.current.currentTime=+e.target.value;setElapsed(+e.target.value)}}/><div className="time-row"><span>{formatTime(elapsed)}</span><span>{formatTime(duration)}</span></div><div className="transport"><button className={'icon '+(shuffle?'liked':'')} aria-label="Shuffle" aria-pressed={shuffle} onClick={()=>setShuffle(x=>!x)}><Icon name="shuffle"/></button><button className="skip-button" aria-label="Previous track" onClick={()=>next(-1)}><Icon name="prev" size={25}/></button><button className="big-play" onClick={play} aria-label={playing?'Pause':'Play'}><Icon name={playing?'pause':'play'} size={30}/></button><button className="skip-button" aria-label="Next track" onClick={()=>next(1)}><Icon name="next" size={25}/></button><button className={'icon '+(repeat?'liked':'')} aria-label="Repeat" aria-pressed={repeat} onClick={()=>setRepeat(x=>!x)}><Icon name="repeat"/></button></div><div className="player-foot"><Icon name="volume"/><input type="range" min="0" max="1" step=".05" value={volume} aria-label="Volume" onChange={e=>setVolume(+e.target.value)}/><button className="icon" aria-label="Show queue" onClick={()=>setSheet('queue')}><Icon name="queue"/></button></div>{playlists.length>0&&<div className="playlist-add"><label>Add to playlist <select onChange={e=>{if(e.target.value)addCurrentToPlaylist(e.target.value);e.target.value=''}}><option value="">Choose…</option>{playlists.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label></div>}</>}
   {sheet==='queue'&&<div className="sheet-content">{queue.length?queue.map(id=>{const t=get(id);return t?row(t):null}):<div className="empty"><b>Queue is empty</b><p>Add local music to start.</p><button className="pill active-pill" onClick={()=>input.current?.click()}>Add local files</button></div>}</div>}
   {sheet==='history'&&<div className="sheet-content">{history.length?listSection(history.map(get).filter((x):x is Track=>!!x)):<div className="empty"><b>No recent tracks</b><p>Tracks you open will appear here.</p></div>}</div>}
   {sheet==='settings'&&<div className="sheet-content"><h2>Appearance</h2><div className="segmented"><button className={theme==='light'?'selected':''} onClick={()=>setTheme('light')}>Light</button><button className={theme==='dark'?'selected':''} onClick={()=>setTheme('dark')}>Dark</button></div><h2>Source</h2><p className="muted">Design preview and local audio. The backend provider contract is separate and awaits maintainer approval. No external music API key required.</p><button className="library-card" onClick={()=>input.current?.click()}><Icon name="folder"/> Import local music</button><a className="source-link" href="/source.zip" download>Download source · GPL-3.0</a></div>}
   {sheet==='playlist'&&<form className="sheet-content" onSubmit={e=>{e.preventDefault();addPlaylist()}}><label className="searchbox"><Icon name="note"/><input autoFocus placeholder="Playlist name" maxLength={60} value={playlistName} onChange={e=>setPlaylistName(e.target.value)} aria-label="Playlist name"/></label><button type="submit" className="pill active-pill" disabled={!playlistName.trim()}>Create playlist</button></form>}
  </section></div>}
  {notice&&<div className="toast" role="status">{notice}<button className="icon" aria-label="Dismiss" onClick={()=>setNotice('')}><Icon name="close"/></button></div>}
  <audio ref={audio} preload="metadata" onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onTimeUpdate={()=>setElapsed(audio.current?.currentTime||0)} onLoadedMetadata={()=>setDuration(audio.current?.duration||0)} onEnded={()=>{if(repeat&&audio.current){audio.current.currentTime=0;audio.current.play().catch(()=>setPlaying(false))}else if(queue.length>1)next(1);else setPlaying(false)}} onError={()=>setPlaying(false)}/>
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
