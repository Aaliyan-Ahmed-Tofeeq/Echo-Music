import {useEffect,useRef,useState} from 'react'
import {parseVideoId,type VideoResult} from './online'
export default function Online({onSelect}:{onSelect:()=>void}){
 const [query,setQuery]=useState(''),[link,setLink]=useState(''),[items,setItems]=useState<VideoResult[]>([]),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[selected,setSelected]=useState<{id:string;title:string}>()
 const request=useRef<AbortController|null>(null)
 useEffect(()=>{const change=()=>{if(document.hidden)setSelected(undefined)};document.addEventListener('visibilitychange',change);return()=>{document.removeEventListener('visibilitychange',change);request.current?.abort()}},[])
 const search=async(e:React.FormEvent)=>{e.preventDefault();const q=query.trim();if(q.length<2)return;request.current?.abort();const ctrl=new AbortController();request.current=ctrl;setBusy(true);setStatus('');setItems([]);try{const r=await fetch('/api/search?q='+encodeURIComponent(q),{signal:ctrl.signal});const data=await r.json();if(!r.ok)throw new Error(data.error||'Search unavailable.');setItems(Array.isArray(data.items)?data.items:[]);if(!data.items?.length)setStatus('No matching videos found.')}catch(err){if(!ctrl.signal.aborted)setStatus(err instanceof Error?err.message:'Search unavailable.')}finally{if(!ctrl.signal.aborted)setBusy(false)}}
 const choose=(id:string,title:string)=>{onSelect();setSelected({id,title});}
 const openLink=(e:React.FormEvent)=>{e.preventDefault();const id=parseVideoId(link);if(!id){setStatus('Enter a valid YouTube video URL or ID.');return}setStatus('');choose(id,'YouTube video')}
 return <section className="online-panel" aria-label="Online search and playback">
   <div className="section-title"><h2>Discover on YouTube</h2><span>Source: YouTube</span></div>
   <p className="online-note">Find music videos using YouTube's official search and visible player.</p>
   <form className="online-form" onSubmit={search}><input aria-label="Search YouTube music" placeholder="Song or artist" value={query} maxLength={100} onChange={e=>setQuery(e.target.value)}/><button className="primary" disabled={busy||query.trim().length<2} type="submit">{busy?'Searching…':'Search'}</button></form>
   <form className="online-form link-form" onSubmit={openLink}><input aria-label="YouTube video link" placeholder="Or paste a YouTube video link" value={link} onChange={e=>setLink(e.target.value)}/><button className="import" type="submit">Open player</button></form>
   {status&&<p role="status" className="online-status">{status}</p>}
   {selected&&<div className="online-modal"><div className="online-player" role="dialog" aria-modal="true" aria-label="YouTube playback"><div className="section-title"><h2>{selected.title}</h2><button className="import" onClick={()=>setSelected(undefined)}>Close player</button></div>
     <iframe key={selected.id} title="YouTube video player" src={'https://www.youtube.com/embed/'+selected.id+'?playsinline=1&rel=0'} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
     <p className="online-note">Playback, ads and availability are controlled by YouTube. Open the video directly if embedding is unavailable.</p><a className="source-link" href={'https://www.youtube.com/watch?v='+selected.id} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>
   </div></div>}
   {items.length>0&&<div className="video-results" aria-label="YouTube search results">{items.map(t=><button key={t.id} className="video-card" onClick={()=>choose(t.id,t.title)}><img loading="lazy" alt="" src={t.thumbnail}/><span><strong>{t.title}</strong><small>{t.channel} · YouTube</small></span></button>)}</div>}
 </section>
}
