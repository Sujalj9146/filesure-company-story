const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
(async()=>{
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
try{
const page=await browser.newPage({viewport:{width:1440,height:1000}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(process.env.APP_URL||'http://127.0.0.1:4173');
await page.getByRole('heading',{name:'Tarangini Packaging Private Limited'}).waitFor();
assert.equal(await page.getByText('18 unique filings').count(),1);
assert.equal(await page.getByText('Loan dates conflict',{exact:true}).count(),1);
if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/desktop.png',fullPage:false});
await page.getByRole('button',{name:'View data table'}).click();
assert.equal(await page.getByRole('row').count(),10);
await page.getByRole('button',{name:'View charts'}).click();
await page.getByLabel('Filter filings').selectOption('Flagged');
assert.equal(await page.locator('.event').count(),3);
await page.getByLabel('Filter filings').selectOption('All');
const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Download JSON'}).click();const download=await downloadPromise;assert.equal(download.suggestedFilename(),'filings.json');
assert.deepEqual(JSON.parse(await fs.readFile(await download.path(),'utf8')),JSON.parse(await fs.readFile('public/filings.json','utf8')));
await page.locator('input[type=file]').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('bad')});
await page.getByRole('alert').waitFor();
await page.getByRole('button',{name:'Dismiss'}).click();
await page.locator('input[type=file]').setInputFiles({name:'empty.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({company:'Empty company',filings:[]}))});
await page.getByRole('heading',{name:'Empty company'}).waitFor();assert.equal(await page.getByText('No valid financial years are available in this dataset.').count(),1);
await page.getByRole('button',{name:'Reset sample'}).click();await page.getByRole('heading',{name:'Tarangini Packaging Private Limited'}).waitFor();
await page.setViewportSize({width:390,height:844});
if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/mobile.png',fullPage:false});
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
assert.deepEqual(errors,[]);console.log('Browser smoke tests passed: sample, chart/table, filter, exact JSON download, malformed and empty upload, mobile overflow, no JS errors.');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
