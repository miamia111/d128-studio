import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--no-first-run','--no-default-browser-check']});
const page=await browser.newPage({viewport:{width:1324,height:920}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
for(const view of ['lighting','painting','hair','hair-back']){
 await page.goto(`http://127.0.0.1:4181/?review=${view}`);
 await page.waitForFunction(()=>window.__studio?.ready,{timeout:120000});
 await page.waitForTimeout(200);await page.screenshot({path:`qa/fixed-${view}.png`});
 if(view==='lighting'){
  const toggle=page.getByRole('switch',{name:'Movable walls'});await toggle.uncheck();await page.waitForTimeout(100);
  assert.ok(await page.evaluate(()=>window.__studio.groups.movable.every(o=>!o.visible)));
  assert.ok(await page.evaluate(()=>window.__studio.layoutVariants.every(o=>o.visible===(o.userData.layout==='open'))));
  await page.screenshot({path:'qa/fixed-open-layout.png'});
  await toggle.check();await page.waitForTimeout(100);
  assert.ok(await page.evaluate(()=>window.__studio.layoutVariants.every(o=>o.visible===(o.userData.layout==='closed'))));
 }
}
await page.getByRole('button',{name:'Studio interior',exact:true}).click();await page.locator('.viewport canvas').focus();
await page.keyboard.down('d');await page.waitForTimeout(4000);await page.keyboard.up('d');
const closed=await page.evaluate(()=>window.__studio.camera.position.x);assert.ok(closed<6.4);
await page.getByRole('switch',{name:'Movable walls'}).uncheck();await page.locator('.viewport canvas').focus();
await page.keyboard.down('d');await page.waitForTimeout(1000);await page.keyboard.up('d');
const open=await page.evaluate(()=>window.__studio.camera.position.x);assert.ok(open>6.8);
const report={closedWallStopX:closed,hiddenWallPassageX:open,errors};assert.deepEqual(errors,[]);
fs.writeFileSync('qa/asset-fix-browser-results.json',JSON.stringify(report,null,2));console.log(report);await browser.close();
