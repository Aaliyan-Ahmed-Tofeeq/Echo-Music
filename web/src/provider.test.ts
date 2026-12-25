import {test} from 'node:test'
import assert from 'node:assert/strict'
import {previewProvider} from './provider.ts'
test('preview only returns labeled, non-playable fixtures',async()=>{
 const a=await previewProvider.home()
 assert.equal(a.length,8)
 assert.ok(a.every(x=>x.source==='preview'&&!('url' in x)))
 assert.ok(previewProvider.isPreview)
})
test('catalog adapter finds matching preview metadata',async()=>{
 assert.equal((await previewProvider.search('night drive')).length,1)
 assert.equal((await previewProvider.search('unknown')).length,0)
})
