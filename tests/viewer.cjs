// NODE_PATH must provide playwright-core, react@18 and react-dom@18. Requires Chrome.
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const file = 'T-20261223-测试 & 1.md';
const state = {hasWorkflow:true, worksheets:[{file,title:'浏览器回归',progress:{done:4,total:8}}], todos:[{key:'t',kind:'review-pending',worksheet:file}]};

function mountHost() {
  const renders = {}, cleanups = [], tabs = [];
  const overlay = ReactDOM.createRoot(document.querySelector('#root'));
  const pane = ReactDOM.createRoot(document.querySelector('#pane'));
  const settings=ReactDOM.createRoot(document.body.appendChild(document.createElement('aside')));
  const bridge=ReactDOM.createRoot(document.body.appendChild(document.createElement('div')));
  let snapshot={status:'ready',writable:true,value:JSON.parse(localStorage.getItem('prefs')||'{}')};
  const listeners=new Set();
  const form={getSnapshot:()=>snapshot,subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
    async mutate(ops){
      if(window.refuse) return false;
      const value={...snapshot.value};
      for(const {path:[key],op,value:v} of ops) {if(op==='set') value[key]=v;else delete value[key]}
      localStorage.setItem('prefs',JSON.stringify(value));snapshot={...snapshot,value};listeners.forEach(fn=>fn());return true;
    }};
  window.sent=[]; window.drafts=[]; window.opens=0; window.open=()=>window.opens++;
  window.show = sid => {
    window.active=sid;
    bridge.render(renders['conversation.input.dock']?.({sessionId:sid,inputActions:{setDraft:text=>window.drafts.push([sid,text])}})??null);
    overlay.render(renders['shell.overlay']({useSessions:select=>select({byId:{
      background:{id:'background',retainedBy:{}}, [sid]:{id:sid,retainedBy:{mainView:1}}
    }})}));
  };
  window.manual = sid => pane.render(renders['sidebar.right.pane.tab']({sessionId:sid,
    inputActions:{setDraft:text=>window.drafts.push([sid,text])}}));
  window.closeTab = () => { tabs.length=0; pane.render(null) };
  const sidebarRight={
    mounted:{getSnapshot:()=>window.active,subscribe:()=>()=>{}},openTabs:{getSnapshot:()=>tabs},
    openTabIn(sid,kind){
      if(kind!==window.definition.kind || sid!==window.active) throw Error('错误的标签或会话');
      tabs.push({kind,sessionId:sid,tabId:'one'}); window.manual(sid); return 'one';
    },
    dockIn(sid,id,expanded){if(id!=='one'||!expanded) throw Error('标签复用失败'); window.manual(sid)}
  };
  window.__ModuleLoader__={load({factory}){
    const client=factory(()=>React);
    const ctx={sidebarRight,sidebarRightTabs:{register(def){window.definition=def;return ()=>{}}},
      configForms:{get(key){if(key!=='workflow-assistant')throw Error('错误配置键');return form}},
      sessions:{scope:sid=>({get:()=>({send:text=>{if(window.failSend) return new Promise((_,reject)=>window.fail=()=>reject(Error('离线')));window.sent.push([sid,text])}})})},
      std:{timer:{interval(fn,ms){window.poll=fn;window.pollMs=ms}}},
      effect:f=>cleanups.push(f()),slots:{inject:(_,f)=>f(),register({name,key},render){
        if(name==='sidebar.right.pane.tab') window.bodyKey=key;
        renders[name]=render;return ()=>{};
      }}};
    window.missing=client.inject.filter(key=>key!=='std:timer' && !ctx[key]);
    if(window.missing.length) return;
    client.apply(ctx); window.tabs=tabs; window.show('test');
    settings.render(renders['settings.section']?.({})??null);
    window.dispose=()=>{overlay.unmount();pane.unmount();settings.unmount();bridge.unmount();cleanups.reverse().forEach(fn=>fn?.())};
  }};
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome'});
  try {
    const page=await browser.newPage();
    page.setDefaultTimeout(3000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    let response=state;
    const sidebar=require('./viewer-sidebar.cjs');
    const viewer=await sidebar.viewer(root,file);
    const otherFile='T-20261231-002.md';
    const otherViewer=await sidebar.viewer(root,otherFile);
    const posts=[];
    let release,missing=true,delay;
    await page.route('https://viewer.test/**',async r=>{
      const u=new URL(r.request().url());
      if(delay && u.pathname==='/workorders-viewer' && u.searchParams.get('file')===file){
        delay.started.resolve();await delay.resume.promise;
      }
      if(u.pathname==='/workorders-viewer') return missing?r.fulfill({status:404,body:'已删除'}):
        (u.searchParams.get('file')===otherFile?otherViewer:viewer)(r,u);
      if(u.pathname==='/workorders-api') {
        if(r.request().method()==='POST') {
          posts.push(r.request().postDataJSON());
          if(posts.length===1) await new Promise(resolve=>release=resolve);
          response={...state,todos:[]};
          return r.fulfill({json:{ok:true,state:response}});
        }
        const sid=u.searchParams.get('sessionId');
        if(!['test','other'].includes(sid)) return r.abort();
        if(!response) return r.fulfill({status:500,json:{ok:false,error:'服务不可用'}});
        return r.fulfill({json:{ok:true,state:sid==='other'?{...state,todos:[]}:response}});
      }
      return r.fulfill({contentType:'text/html; charset=utf-8',body:'<style>body{margin:0} #pane{width:min(100vw,440px);height:90vh}</style><div id="root" style="pointer-events:none"></div><div id="pane"></div>'});
    });
    async function load(){
      await page.goto('https://viewer.test/');
      for(const pkg of ['react','react-dom']) await page.addScriptTag({path:path.join(path.dirname(require.resolve(pkg)),'umd',pkg+'.production.min.js')});
      await page.evaluate(mountHost);
      await page.addScriptTag({path:path.join(root,'lib/client.js')});
      await page.locator('aside select').first().waitFor();
    }
    await load();
    assert.deepEqual(await page.evaluate(()=>window.missing),[]);
    assert.ok(await page.evaluate(()=>window.definition?.guide?.length && window.definition.id===window.bodyKey),'缺少工作单原生入口');
    assert.equal(await page.evaluate(()=>window.pollMs),30000);
    const capsule=page.locator('.wo-capsule');
    const pane=page.locator('#pane');
    const button=name=>pane.getByRole('button',{name});
    const prefs=page.locator('aside');
    assert.equal(await prefs.locator('select').count(),3,'系统设置应提供三项偏好');
    const set=(key,value)=>prefs.locator(`select[name=${key}]`).selectOption(value);
    const samples=Array.from({length:12},(_,i)=>({...state.worksheets[0],
      file:`T-20261231-${i+1}-${'工作单标题'.repeat(12)}.md`,
      title:['工作单助手界面优化','项目列表与状态筛选','工作单详情查看器'][i%3]}));
    response={hasWorkflow:true,worksheets:samples,todos:samples.map((w,i)=>({
      worksheet:w.file,kind:i%2?'accept-pending':'review-pending',
      title:i%2?'工作单待人工验收':'工作单待人工评审',
      note:i%2?'实现与测试已通过，请按验收标准确认。':'工作单已齐备，进入实现前请确认评审。'
    }))};
    await page.evaluate(()=>window.poll());
    await capsule.click();
    const floating=page.locator('.wo-panel');
    await require('./appearance.cjs')(page,floating,prefs);
    response=state; await page.evaluate(()=>window.poll());
    await floating.locator('.wo-card').nth(1).waitFor({state:'detached'});
    await floating.getByRole('button',{name:'打回'}).click();
    await floating.waitFor({state:'hidden'});
    assert.equal(await page.evaluate(()=>window.drafts[0][0]),'test');
    assert.equal(await page.evaluate(()=>window.tabs.length),0);
    await capsule.click();await floating.getByRole('button',{name:'展示设置'}).click();
    await page.evaluate(()=>window.refuse=true);
    await set('capsuleMode','hidden');await prefs.getByRole('alert').waitFor();await capsule.waitFor();
    await page.evaluate(()=>window.refuse=false);
    await floating.locator('select[name=capsuleMode]').selectOption('pending');
    assert.equal(await prefs.locator('select[name=capsuleMode]').inputValue(),'pending');
    await prefs.getByRole('alert').waitFor({state:'hidden'});
    await set('assistantMode','sidebar');
    await floating.waitFor({state:'hidden'});
    await page.evaluate(()=>window.dispose());await load();
    assert.equal(await prefs.locator('select[name=assistantMode]').inputValue(),'sidebar');
    assert.equal(await prefs.locator('select[name=capsuleMode]').inputValue(),'pending');
    await capsule.click(); await button(/查看/).first().waitFor();
    await button('展示设置').click(); await capsule.click();await button('查看详情').waitFor();
    await button(/全部/).click();
    await capsule.click(); assert.equal(await page.evaluate(()=>window.tabs.length),1);
    assert.equal(await button(/待办/).getAttribute('aria-pressed'),'true');
    await page.evaluate(()=>window.closeTab());
    await pane.locator('section').waitFor({state:'hidden'});
    response={...state,todos:[]}; await page.evaluate(()=>window.poll());
    await capsule.waitFor({state:'hidden'});
    await page.evaluate(()=>window.manual('test'));
    await pane.getByText('浏览器回归').waitFor();
    response=state;
    await page.evaluate(()=>{window.closeTab();window.show('other');window.manual('other')});
    await pane.getByText('浏览器回归').first().waitFor();
    await capsule.waitFor({state:'hidden'});
    await page.evaluate(()=>{window.closeTab();window.show('test')});
    await capsule.click();
    for(const [data,label] of [[null,/服务不可用/],[{hasWorkflow:false},/未找到/],[{hasWorkflow:true,worksheets:[],todos:[]},/暂无工作单/],[state,/浏览器回归/]]) {
      response=data; await button('刷新').click(); await pane.getByText(label).first().waitFor();
    }
    await button('查看详情').click(); await pane.getByText(/404/).waitFor();
    assert.equal(await button('评审通过').count(),0);
    missing=false; await button(/返回列表/).click();
    await sidebar.check(page);
    await button('评审通过').evaluate(b=>{b.click();b.click()});
    await button('评审通过').locator('visible=true').waitFor();
    await page.evaluate(()=>window.show('other'));
    assert.ok(release); release();
    await page.waitForFunction(()=>window.sent.length===1);
    assert.equal(await page.evaluate(()=>window.sent[0][0]),'test');
    await page.evaluate(()=>window.show('test'));
    for(const [kind,label] of [['accept','验收通过'],['deliver','确认交付'],['review','评审通过']]) {
      response={...state,todos:[{...state.todos[0],kind:kind+'-pending'}]};
      await button('刷新').click();
      if(kind==='review') await page.evaluate(()=>window.failSend=true);
      await button(label).click();
      if(kind!=='review') await button(label).waitFor({state:'hidden'});
    }
    await page.waitForFunction(()=>!!window.fail);
    await page.evaluate(()=>{window.closeTab();window.show('other')});
    await pane.locator('section').waitFor({state:'hidden'});
    await page.evaluate(()=>window.fail());
    await page.evaluate(()=>{window.show('test');window.manual('test')});
    await pane.getByText(/已勾选.*发送失败/).waitFor();
    assert.deepEqual(posts,['review','accept','deliver','review'].map(kind=>({sessionId:'test',worksheet:file,kind})));
    assert.equal(await page.evaluate(()=>window.sent.length),2);
    response=state;
    await page.evaluate(()=>{window.dispose();localStorage.setItem('prefs',JSON.stringify({assistantMode:'invalid',capsuleMode:'always',detailMode:'floating'}))});
    await load();
    assert.equal(await prefs.locator('select[name=assistantMode]').inputValue(),'floating');
    assert.equal(await prefs.locator('select[name=detailMode]').inputValue(),'floating');
    await prefs.getByText('恢复默认设置').click();
    assert.deepEqual(await prefs.locator('select').evaluateAll(nodes=>nodes.map(n=>n.value)),['floating','always','sidebar']);
    missing=true;await capsule.click();await floating.getByText('查看详情').click();
    await floating.getByText(/404/).waitFor();
    missing=false;await floating.getByText('查看详情').click();
    await pane.frameLocator('iframe').locator('.detail').waitFor();
    await capsule.click();await floating.getByText('工作单',{exact:true}).click();
    await page.evaluate(()=>window.poll());await pane.locator('iframe').waitFor();
    response={...state,worksheets:[...state.worksheets,{...state.worksheets[0],file:otherFile}]};
    await page.evaluate(()=>window.poll());
    await floating.locator('.wo-file').filter({hasText:otherFile}).click();await floating.waitFor({state:'hidden'});
    assert.ok((await pane.locator('iframe').getAttribute('srcdoc')).includes(otherFile));
    assert.equal(await page.evaluate(()=>window.tabs.length),1);
    await page.setViewportSize({width:1280,height:800});
    await pane.frameLocator('iframe').locator('h1').last().waitFor();
    await button(/返回列表/).focus();await page.keyboard.press('Enter'); await pane.locator('iframe').waitFor({state:'hidden'});
    await button(/全部/).click();await capsule.click();
    delay={started:Promise.withResolvers(),resume:Promise.withResolvers()};
    await floating.getByText('查看详情').click();await delay.started.promise;
    await button('查看详情').last().click();await pane.locator('iframe').waitFor();
    const loaded=page.waitForResponse(r=>r.url().includes('workorders-viewer') && new URL(r.url()).searchParams.get('file')===file);
    delay.resume.resolve();await (await loaded).finished();delay=null;
    await floating.getByText('正在加载详情…').waitFor({state:'hidden'});
    assert.ok((await pane.locator('iframe').getAttribute('srcdoc')).includes(otherFile),'旧请求不能覆盖新选择');
    await floating.getByRole('button',{name:'关闭'}).click();
    response=state;await page.evaluate(()=>window.poll());
    await require('./combinations.cjs')(page,set);
    await page.evaluate(()=>window.closeTab());await prefs.getByText('恢复默认设置').click();
    for(const [kind,label] of [['review','评审通过'],['accept','验收通过'],['deliver','确认交付']]) {
      response={...state,todos:[{...state.todos[0],kind:kind+'-pending'}]};
      await page.evaluate(()=>window.poll());await capsule.click();
      await floating.getByRole('button',{name:label}).click();
      await floating.waitFor({state:'hidden'});
      await capsule.filter({hasText:/暂无待办/}).waitFor();
    }
    assert.deepEqual(posts.slice(-3).map(p=>p.kind),['review','accept','deliver']);
    assert.equal(await page.evaluate(()=>window.sent.length),2);
    await page.evaluate(()=>window.dispose());
    assert.deepEqual(errors,[]);
    console.log('PASS: 原生入口、复用、主会话切换、空态与重试、详情、折叠、打回、重复提交、确认与部分失败');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
