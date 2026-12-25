// Search video metadata using the documented YouTube Data API only.
// Never returns stream URLs, credentials, or extracted media.
const recent = new Map()
const cache = new Map()
const MAX_CACHE = 100
const WINDOW = 60_000
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET') return res.status(405).json({error:'Method not allowed.'})
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  if (q.length < 2 || q.length > 100) return res.status(400).json({error:'Enter 2–100 characters.'})
  if (!process.env.YOUTUBE_API_KEY) return res.status(503).json({error:'Online search is not configured yet. Add YOUTUBE_API_KEY in the deployment settings.'})
  const now = Date.now(), k = q.toLowerCase()
  const cached = cache.get(k)
  if (cached && cached.expires > now) return res.status(200).json({items:cached.items})
  // Best-effort per-instance burst limit; platform quotas remain the hard limit.
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim().slice(0,80)
  if (recent.size > 500) for (const [key,val] of recent) if (val.reset < now) recent.delete(key)
  if (recent.size > 1000 && !recent.has(ip)) return res.status(429).json({error:'Search is busy. Please try again shortly.'})
  let rate = recent.get(ip)
  if (!rate || rate.reset < now) rate={count:0,reset:now+WINDOW}
  if (rate.count >= 4) return res.status(429).json({error:'Please wait a minute before searching again.'})
  rate.count++; recent.set(ip,rate)
  const params = new URLSearchParams({part:'snippet',q,type:'video',videoCategoryId:'10',videoEmbeddable:'true',maxResults:'8',key:process.env.YOUTUBE_API_KEY})
  try {
    const upstream = await fetch('https://www.googleapis.com/youtube/v3/search?'+params,{signal:AbortSignal.timeout(10_000)})
    if (!upstream.ok) {
      const rateLimited = upstream.status === 403 || upstream.status === 429
      return res.status(rateLimited?429:502).json({error:rateLimited?'YouTube search quota or API permissions do not allow this request.':'YouTube search is temporarily unavailable.'})
    }
    const data=await upstream.json()
    const items=(Array.isArray(data.items)?data.items:[]).flatMap(item=>{
      const id=item?.id?.videoId, s=item?.snippet
      if(typeof id!=='string'||!/^[A-Za-z0-9_-]{11}$/.test(id)||!s) return []
      return [{id,title:String(s.title||'Untitled'),channel:String(s.channelTitle||'YouTube'),thumbnail:'https://i.ytimg.com/vi/'+id+'/mqdefault.jpg'}]
    })
    if(cache.size>=MAX_CACHE)cache.delete(cache.keys().next().value)
    cache.set(k,{items,expires:now+60_000})
    return res.status(200).json({items})
  } catch {
    return res.status(502).json({error:'Unable to reach YouTube right now.'})
  }
}
