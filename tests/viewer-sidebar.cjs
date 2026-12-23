const assert = require('node:assert/strict');
module.exports = async function verifySidebar(page, narrow) {
  const panel = page.getByRole('complementary', {name:'工作单查看器'});
  const {width,height} = page.viewportSize();
  const full = {x:0, y:100, width, height:height-200};
  const initial = narrow ? full : {...full, x:width/2, width:width/2};
  assert.deepEqual(await panel.boundingBox(), initial);
  const frame = panel.frameLocator('iframe');
  await frame.locator('.detail').waitFor();
  assert.ok((await panel.locator('iframe').boundingBox()).height >= initial.height-60);
  assert.ok(await frame.locator('body').evaluate(e=>e.scrollWidth<=innerWidth));
  if(narrow) {
    assert.ok(await frame.locator('table').evaluate(t=>t.scrollWidth>t.clientWidth || t.parentElement.scrollWidth>t.parentElement.clientWidth));
  } else {
    await page.locator('#conversation').click();
    await panel.getByRole('button',{name:'全宽'}).click();
    assert.deepEqual(await panel.boundingBox(),full);
    assert.ok((await frame.locator('.detail').boundingBox()).width>1100);
    await panel.getByRole('button',{name:'还原'}).click();
    assert.deepEqual(await panel.boundingBox(),initial);
  }
  if(process.env.WO_SHOTS) await page.screenshot({path:require('node:path').join(process.env.WO_SHOTS, narrow?'narrow.png':'wide.png')});
  return frame;
};
