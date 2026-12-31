const assert = require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

exports.viewer = async (root,file)=>{
  const {apply}=await import(pathToFileURL(path.join(root,'lib/index.js')));
  const routes={};
  const services={webServer:{register:r=>{routes[r.path]=r.handler}},sessions:{get:()=>({header:{cwd:root}})}};
  apply({get:k=>services[k],effect:f=>f(),on(){},fs:{resolve:p=>p,listDir:()=>[{name:file}],
    readText:()=> '# 任务工作单：浏览器回归\n\n## 需求\n查看详情\n\n| 编号 | 说明 | 日期 | 状态 | 负责人 | 备注 |\n|---|---|---|---|---|---|\n| 01 | 测试 | 今天 | 完成 | 张三 | 无 |'}});
  return async (r,u)=>{
    assert.equal(u.searchParams.get('sessionId'),'test');
    assert.equal(u.searchParams.get('file'),file);
    const headers={}; let body,status;
    await routes[u.pathname]({method:'GET',url:u.pathname+u.search},{writeHead:(s,h)=>{status=s;Object.assign(headers,h)},end:b=>body=b});
    await r.fulfill({status,headers,body,contentType:'text/html; charset=utf-8'});
  };
};

exports.check = async page=>{
  const pane=page.locator('#pane');
  const button=name=>pane.getByRole('button',{name});
  for(const width of [1280,375]) {
    await page.setViewportSize({width,height:720});
    if(width===375) await button(/全部/).click();
    await button('查看详情').first().click();
    const frame=pane.frameLocator('iframe');
    await frame.locator('.detail h1').waitFor();
    assert.match(await frame.locator('.detail h1').innerText(),/浏览器回归/);
    assert.ok(await frame.locator('body').evaluate(e=>e.scrollWidth<=innerWidth));
    assert.ok(await frame.locator('table').evaluate(t=>t.parentElement.scrollWidth>t.parentElement.clientWidth));
    await frame.locator('summary').first().click();
    await frame.locator('table').waitFor({state:'hidden'});
    await button('评审通过').waitFor();
    assert.equal(await page.evaluate(()=>window.opens),0);
    await button(/返回列表/).click();
    await button('查看详情').first().waitFor();
  }
  const previous=await page.evaluate(()=>window.drafts.length);
  await button('打回').click();
  assert.equal(await page.evaluate(()=>window.drafts.length),previous+1);
  assert.equal(await page.evaluate(()=>window.drafts.at(-1)[0]),'test');
  assert.equal(await page.evaluate(()=>window.sent.length),0);
};
