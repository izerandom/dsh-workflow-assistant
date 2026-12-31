// Run with node tests/viewer.cjs (playwright-core, react@18, react-dom@18 and Chrome).
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const verifySidebar = require('./viewer-sidebar.cjs');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const file = 'T-20261223-测试 & 1.md';
const state = {hasWorkflow:true, worksheets:[{file,progress:{done:1,total:8}}], todos:[{key:'t',kind:'review-pending',worksheet:file}]};

(async () => {
  const {apply} = await import(require('node:url').pathToFileURL(path.join(root,'lib/index.js')));
  const routes = {};
  const services = {webServer:{register:r=>{routes[r.path]=r.handler}},sessions:{get:()=>({header:{cwd:root}})}};
  apply({get:k=>services[k],effect:f=>f(),on(){},fs:{resolve:p=>p,listDir:()=>[{name:file}],readText:()=> '# 任务工作单：浏览器回归\n\n## 需求\n查看详情\n\n| 编号 | 说明 | 日期 | 状态 | 负责人 | 备注 |\n|---|---|---|---|---|---|\n| 01 | 测试 | 今天 | 完成 | 张三 | 无 |'}});
  const respond = url => new Promise(resolve=>routes[url.split('?')[0]]({method:'GET',url},{writeHead(){},end:resolve}));
  await respond('/workorders-api?sessionId=test');
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(3000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://viewer.test/**',async r=>{
      const u=new URL(r.request().url());
      if(u.pathname==='/workorders-api') {
        assert.equal(u.searchParams.get('sessionId'), 'test');
        return r.fulfill({json:{ok:true,state}});
      }
      const body=u.pathname==='/'?'<button id="conversation">对话</button><div id="root" style="pointer-events:none"></div>':await respond(u.pathname+u.search);
      return r.fulfill({contentType:'text/html; charset=utf-8',body});
    });
    await page.goto('https://viewer.test/');
    for(const pkg of ['react','react-dom']) await page.addScriptTag({path:path.join(path.dirname(require.resolve(pkg)),'umd',pkg+'.production.min.js')});
    await page.evaluate(()=>{
      window.opens=0; window.open=()=>window.opens++;
      window.__ModuleLoader__={load({factory}){
        const client = factory(()=>React);
        const available = new Set(['sessions','slots','std:timer']);
        window.missing = client.inject.filter(key=>!available.has(key));
        if(window.missing.length) return;
        window.registered = [];
        client.apply({std:{timer:{interval(fn,ms){window.pollMs=ms}}},effect:f=>f(),slots:{inject:(_,f)=>f(),register({name},render){
          window.registered.push(name);
          if(name==='shell.overlay') {
            const byId = {
              background: {id:'background', retainedBy:{}},
              test: {id:'test', retainedBy:{mainView:1}}
            };
            ReactDOM.createRoot(document.querySelector('#root')).render(render({useSessions:select=>select({byId})}));
          }
        }}});
      }};
    });
    await page.addScriptTag({path:path.join(root,'lib/client.js')});
    assert.deepEqual(await page.evaluate(()=>window.missing), [], '客户端依赖了不可用的服务');
    assert.deepEqual(await page.evaluate(()=>window.registered.sort()), ['conversation.input.dock','shell.overlay']);
    assert.equal(await page.evaluate(()=>window.pollMs), 30000);
    await page.locator('.wo-capsule').click();
    for(const list of [false,true]){
      if(list){
        await page.locator('.wo-panel .wo-close').click();
        await page.setViewportSize({width:375,height:720});
        await page.locator('.wo-capsule').click();
        await page.getByText('工作单',{exact:true}).click();
      }
      await (list?page.locator('.wo-file'):page.getByText('查看',{exact:true})).click();
      assert.equal(await page.evaluate(()=>window.opens),0,'viewer opened externally');
      const frame=await verifySidebar(page,list);
      assert.match(await frame.locator('.detail h1').innerText(), /浏览器回归/);
      if(!list) await frame.locator('.detail h1').click();
      if(list) {
        await frame.locator('#back').click();
        await frame.locator('.card').click();
        await frame.locator('.detail').waitFor();
        await page.locator('.wo-viewer').getByRole('button',{name:'关闭'}).click();
      } else await page.keyboard.press('Escape');
      await page.locator('.wo-viewer').waitFor({state:'hidden'});
      await page.locator(list?'.wo-file':'.wo-todo').waitFor();
    }
    assert.deepEqual(errors,[]);
    console.log('PASS: todo, list, detail, back, Escape, close, no external opens');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
