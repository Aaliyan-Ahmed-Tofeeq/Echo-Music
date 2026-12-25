export type VideoResult = {id:string;title:string;channel:string;thumbnail:string}
export function parseVideoId(input:string):string|null{
  const clean=input.trim()
  if(/^[A-Za-z0-9_-]{11}$/.test(clean))return clean
  try{
    const u=new URL(clean)
    if(u.protocol!=='https:'&&u.protocol!=='http:')return null
    if(u.username||u.password||u.port)return null
    let id:string|null = null
    if(u.hostname==='youtu.be')id=u.pathname.split('/')[1]||null
    if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(u.hostname)){
      if(u.pathname==='/watch')id=u.searchParams.get('v')
      if(/^\/(embed|shorts)\//.test(u.pathname))id=u.pathname.split('/')[2]||null
    }
    return id&&/^[A-Za-z0-9_-]{11}$/.test(id)?id:null
  }catch{return null}
}
