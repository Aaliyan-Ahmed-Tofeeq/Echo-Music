import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseVideoId} from './online.ts'
const id='AbCdEfGhI12'
test('official watch and short links',()=>{assert.equal(parseVideoId('https://www.youtube.com/watch?v='+id),id);assert.equal(parseVideoId('https://youtu.be/'+id),id);assert.equal(parseVideoId('https://music.youtube.com/watch?v='+id),id)})
test('rejects arbitrary hosts and malformed input',()=>{assert.equal(parseVideoId('https://youtube.com.evil.test/watch?v='+id),null);assert.equal(parseVideoId('javascript:alert(1)'),null);assert.equal(parseVideoId('https://youtube.com/watch?v=x'),null)})
