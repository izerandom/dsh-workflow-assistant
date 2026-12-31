const assert=require('node:assert/strict');
module.exports=async function combinations(page,set){
  const capsule=page.locator('.wo-capsule'),pane=page.locator('#pane'),panel=page.locator('.wo-panel');
  for(const assistant of ['floating','sidebar']) for(const capsuleMode of ['always','pending','hidden']) for(const detail of ['sidebar','floating']) {
    await page.evaluate(()=>window.closeTab());
    await pane.locator('section').waitFor({state:'hidden'});
    await set('assistantMode',assistant);await set('capsuleMode',capsuleMode);await set('detailMode',detail);
    const hidden=capsuleMode==='hidden';
    await capsule.waitFor({state:hidden?'hidden':'visible'});
    if(hidden) await page.evaluate(()=>window.manual('test'));else await capsule.click();
    const owner=hidden || assistant==='sidebar'?pane:panel;
    await owner.getByRole('button',{name:'查看详情'}).click();
    const target=detail==='sidebar'?pane:page.locator('.wo-window');
    await target.frameLocator('iframe').locator('.detail h1').waitFor();
    await panel.waitFor({state:'hidden'});
    assert.equal(await page.locator('iframe').count(),1);
    if(detail==='floating'){
      await target.getByRole('button',{name:'全宽'}).click();
      await target.getByRole('button',{name:'还原'}).click();
      await target.getByRole('button',{name:'关闭'}).click();
    }else await target.getByRole('button',{name:/返回列表/}).click();
  }
  console.log('PASS: 12 种助手、胶囊和详情组合');
};
