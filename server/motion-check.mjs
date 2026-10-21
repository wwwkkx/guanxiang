import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1360,height:1000}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:8787/');
 assert.equal(await page.locator('#minute-pointer,.minute-tick,.paper-head .dial').count(),0);
 assert.equal(await page.locator('.orbit-ticks').count(),1);
 await page.locator('#time').fill('16:17');assert.equal(await page.locator('#dial-branch').innerText(),'申时');assert.equal(await page.locator('#dial-clock').innerText(),'16:17');
 const a=await page.locator('.season-preview').boundingBox(),b=await page.locator('.flow-preview').boundingBox();assert.ok(Math.abs(a.y-b.y)<1&&b.x>a.x);assert.ok(Math.abs(a.height-b.height)<1);
 await page.locator('[data-flow="克"]').click();assert.equal(await page.locator('#flow-diagram').getAttribute('data-mode'),'克');
 await page.locator('.workspace').screenshot({path:'motion-desktop.png'});
 for(const width of [390,768]){await page.setViewportSize({width,height:844});for(const selector of ['.celestial-dial','.season-preview','.flow-preview'])assert.equal(await page.locator(selector).isVisible(),false);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
 await page.setViewportSize({width:390,height:844});await page.locator('.workspace').screenshot({path:'motion-mobile.png'});assert.deepEqual(errors,[]);console.log('PASS: restored dial and time input; desktop equal-height cards; three animations hidden at 390/768px; no errors');
}finally{await browser.close();}
