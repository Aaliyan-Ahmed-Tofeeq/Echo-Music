import {demoTracks,searchTracks,type Track} from './library.ts'
export type CatalogTrack = Omit<Track,'url'>

// Browser-facing metadata contract. This is NOT an existing Echo server API.
// A maintainer-approved, authorized provider may implement this interface later.
// The prototype does not contact YouTube or any other external media service.
export interface CatalogProvider {
 readonly name: string
 readonly isPreview: boolean
 home(): Promise<CatalogTrack[]>
 search(query: string): Promise<CatalogTrack[]>
}
export const previewProvider: CatalogProvider = {
 name:'Design preview',isPreview:true,
 async home(){return demoTracks.map(t=>({...t}))},
 async search(query){return searchTracks(demoTracks,query).map(t=>({...t}))}
}
