import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {apply,Config} from '../lib/index.js'
assert.deepEqual(Object.keys(Config.dict).sort(), ['assistantMode','capsuleMode','detailMode'])
for(const [key,value] of Object.entries({assistantMode:'floating',capsuleMode:'always',detailMode:'sidebar'})) {
  assert.equal(Config.dict[key].meta.default,value)
  assert.ok(Config.dict[key].meta.volatile)
}
const routes = {}
const services = {
  sessions: {get: id => ['A','B'].includes(id) && {header:{cwd:id}}},
  webServer: {register: r => { routes[r.path] = r.handler }}
}
const file = 'T-20261231-001.md'
let pause
let checklist='- [ ] 最终验收'
apply({get:k=>services[k],on(){},effect:f=>f(),fs:{
  resolve:(p,{cwd})=>cwd+'/'+p, listDir:()=>[{name:file}],
  async readText(path) {
    if (pause && path.startsWith('A/')) { pause.started.resolve(); await pause.resume.promise }
    return '# 任务工作单：项目'+path[0]+'\n\n## 需求\n项目'+path[0]+'\n'+checklist
  },
  editText(path,{oldString,newString}) { assert.ok(path.startsWith('A/')); checklist=checklist.replace(oldString.trim(),newString.trim()) }
}})
async function get(url) {
  let status,body
  const headers={}
  await routes[url.split('?')[0]]({method:'GET',url},{writeHead:(s,h)=>{status=s;Object.assign(headers,h)},end:b=>body=b})
  return {status,body,headers}
}
await get('/workorders-api?sessionId=B')
const viewer='/workorders-viewer?file='+file
for (const id of ['A','B','A']) {
  const {status,body}=await get(viewer+'&sessionId='+id)
  assert.equal(status,200)
  assert.ok(body.includes('项目'+id) && !body.includes('项目'+(id==='A'?'B':'A')), '详情必须来自 '+id)
}
for (const id of ['missing','']) {
  const {status,body}=await get(viewer+'&sessionId='+id)
  assert.ok(status>=400 && !body.includes('项目B'))
}
pause={started:Promise.withResolvers(),resume:Promise.withResolvers()}
const slow=get(viewer+'&sessionId=A')
await pause.started.promise
await get('/workorders-api?sessionId=B')
const fast=await get(viewer+'&sessionId=B')
pause.resume.resolve()
for (const [result,id] of [[fast,'B'],[await slow,'A']]) {
  assert.equal(result.headers['X-Workflow-Session'], id)
  assert.ok(result.body.includes('项目'+id))
}
assert.ok((await get(viewer)).body.includes('项目B'))
assert.equal((await get('/workorders-viewer?sessionId=B&file=missing.md')).status,404)
for (const expected of [200,409]) {
  const req=Readable.from([JSON.stringify({sessionId:'A',worksheet:file,kind:'accept'})]);req.method='POST'
  let status,result
  await routes['/workorders-api'](req,{writeHead:s=>status=s,end:b=>result=JSON.parse(b)})
  assert.equal(status,expected);assert.equal(result.ok,expected===200)
}
console.log('PASS: 同名工作单隔离、无效会话拒绝、旧调用兼容')
