import {chromium} from 'playwright';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const page=await browser.newPage({viewport:{width:1000,height:850}});
await page.goto('http://127.0.0.1:4181/');await page.waitForFunction(()=>window.__studio?.ready,{timeout:120000});
for(const [name,position] of Object.entries({front:[1.5,1.45,-.326],left:[1.3,1.55,.1],right:[1.3,1.55,-.8],back:[.35,1.5,-.326],top:[.88,1.95,-.326]})){
 await page.evaluate(p=>{const v=window.__studio;v.controls.minDistance=.05;v.controls.target.set(.888,1.29,-.326);v.camera.near=.01;v.camera.updateProjectionMatrix();v.camera.position.set(...p);v.controls.update();},position);
 await page.waitForTimeout(150);await page.screenshot({path:`qa/hair-second-${name}.png`});
 if(name==='left')await page.screenshot({path:'qa/hair-filled-detail.png',clip:{x:335,y:295,width:345,height:385}});
}
await browser.close();
