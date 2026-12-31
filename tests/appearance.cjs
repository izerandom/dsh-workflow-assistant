const assert=require('node:assert/strict');

module.exports=async function appearance(page,panel,prefs){
  await panel.waitFor();
  const size=await panel.boundingBox();
  assert.equal(size.width,480);
  assert.equal(size.height,680);
  const style=(locator,key,pseudo)=>locator.evaluate((e,[k,p])=>getComputedStyle(e,p)[k],[key,pseudo]);
  async function checkMenu(control){
    assert.equal(await style(control,'borderRadius','::picker(select)'),'12px');
    const {width,height}=page.viewportSize();
    for(const item of await control.locator('option').all()) {
      const box=await item.boundingBox();
      assert.ok(box && box.y>=0 && box.y+box.height<=height && box.x>=0 && box.x+box.width<=width);
    }
    assert.notEqual(await style(control.locator('option:checked'),'backgroundColor'),'rgba(0, 0, 0, 0)');
  }
  if(process.env.WO_SHOTS) await panel.screenshot({path:process.env.WO_SHOTS+'/panel.png'});
  assert.equal(await style(panel,'borderRadius'),'12px');
  assert.equal(await style(panel.locator('.wo-card').first(),'borderRadius'),'10px');
  assert.equal(await style(panel.locator('[aria-pressed=true]'),'borderBottomWidth'),'2px');
  assert.ok(await panel.locator('.wo-list').evaluate(e=>e.scrollHeight>e.clientHeight && e.scrollWidth===e.clientWidth));
  await page.setViewportSize({width:375,height:720});
  await panel.getByText('工作单',{exact:true}).click();
  const name=panel.locator('.wo-file span:first-child').first();
  assert.equal(await style(name,'textOverflow'),'ellipsis');
  assert.ok(await name.evaluate(e=>e.scrollWidth>e.clientWidth));
  assert.ok(await panel.locator('.wo-list').evaluate(e=>e.scrollWidth===e.clientWidth));
  await panel.getByRole('button',{name:'展示设置'}).click();
  for(const [width,height,theme] of [[1280,800,'light'],[375,720,'dark'],[740,375,'dark']]){
    await page.setViewportSize({width,height});
    await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
    await page.evaluate(t=>document.documentElement.style.colorScheme=t,theme);
    assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth && e.getBoundingClientRect().right<=innerWidth));
    const controls=panel.locator('select');
    assert.equal(new Set(await controls.evaluateAll(nodes=>nodes.map(n=>n.offsetWidth))).size,1);
    for(const select of await controls.all()) {
      await select.click();await page.waitForFunction(()=>document.querySelector('.wo-panel select:open'));
      await checkMenu(select);
      if(process.env.WO_SHOTS && width===1280 && await select.getAttribute('name')==='capsuleMode') {
        await page.screenshot({path:process.env.WO_SHOTS+'/preferences.png',clip:await panel.boundingBox()});
      }
      const initial=await select.inputValue();await page.keyboard.press('ArrowDown');await page.keyboard.press('Escape');
      assert.equal(await select.inputValue(),initial);
    }
  }
  await page.setViewportSize({width:1280,height:720});
  await panel.getByRole('button',{name:'返回助手'}).click();
  await panel.getByRole('button',{name:/待办/}).click();
  for(const control of await prefs.locator('select').all()) {
    await control.click();await page.waitForFunction(()=>document.querySelector('aside select:open'));
    await checkMenu(control);
    await page.keyboard.press('Escape');
  }
  const select=prefs.locator('select[name=capsuleMode]');
  await select.click();await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');
  assert.equal(await select.inputValue(),'pending');
  await prefs.getByText('恢复默认设置').click();
  await page.evaluate(()=>{document.documentElement.style.colorScheme='';window.scrollTo(0,0)});
  console.log('PASS: 经典尺寸与卡片、明暗主题、375px 和横屏、下拉选中及取消');
};
