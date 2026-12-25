export type Track = { id: string; title: string; artist: string; album: string; tone: string; url?: string }
export const demoTracks: Track[] = [
 {id:'demo-1',title:'First light',artist:'Sample artist',album:'Daybreak',tone:'coral'},
 {id:'demo-2',title:'After hours',artist:'Sample artist',album:'Night shift',tone:'violet'},
 {id:'demo-3',title:'Still water',artist:'Sample artist',album:'Quiet spaces',tone:'blue'},
 {id:'demo-4',title:'Slow motion',artist:'Sample artist',album:'Soft focus',tone:'green'},
 {id:'demo-5',title:'Northern lines',artist:'Sample artist',album:'Horizons',tone:'gold'},
 {id:'demo-6',title:'Somewhere else',artist:'Sample artist',album:'Distance',tone:'pink'},
]
export function searchTracks(tracks: Track[], query: string): Track[] {
 const q = query.trim().toLowerCase()
 return tracks.filter(t => [t.title,t.artist,t.album].some(v => v.toLowerCase().includes(q)))
}
export function toggleId(ids: string[], id: string): string[] { return ids.includes(id) ? ids.filter(x=>x!==id) : [...ids,id] }
export function adjacent(queue: string[], id: string, direction: number): string | undefined {
 if (!queue.length) return undefined
 const index=queue.indexOf(id)
 return queue[(index < 0 ? 0 : (index+direction+queue.length)%queue.length)]
}
export function formatTime(seconds: number): string {
 if (!Number.isFinite(seconds) || seconds<0) return '0:00'
 return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
}
