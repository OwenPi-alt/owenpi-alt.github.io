// Local-only browser regression. Use the same PLAYWRIGHT_PATH as render-resumes.cjs.
const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const origin='https://owenpi-alt.github.io';
async function check(){
  const browser=await chromium.launch({channel:'chrome'});
  try {
    for(const lang of ['zh','en']) for(const width of [375,768,1440]){
      const p=await browser.newPage({viewport:{width,height:880},reducedMotion:'reduce'});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      await p.route('**/*',r=>{
        const url=new URL(r.request().url());
        if(url.origin!==origin) return r.abort();
        const file=path.resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''));
        if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return r.abort();
        return r.fulfill({path:file});
      });
      await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.testCopy=text;}}}));
      await p.goto(origin+'/'+lang+'/');
      const hiring=p.locator('.audience-route').first();
      assert.equal(await hiring.evaluate(a=>a.href),origin+(lang==='en'?'/en':'')+'/resume.html');
      assert.equal(await p.locator('#experience > article:visible').count(),2);
      const review=p.locator('#experience a[href$="#queue-example"]');
      await review.click();
      assert.equal(await p.locator('#queue-example').count(),1);
      await p.goBack();
      await p.locator('.audience-route').last().click();
      assert.equal(new URL(p.url()).hash,'#services');
      assert.equal(await p.locator('#services .service-options article').count(),6);
      const results=[[/1,000/,/¥0/,/400/],[/09:14/,/09:18/,/No record|没有记录/],[/120 ms/,/920 ms/,/1500 ms/]];
      for(const [i,checks] of results.entries()){
        const scene=p.locator('[data-scene]').nth(i);
        await scene.click();
        assert.equal(await scene.getAttribute('aria-pressed'),'true');
        for(const [j,pattern] of checks.entries()){
          await p.locator('[data-controls] button').nth(j).click();
          assert.match(await p.locator('#work-samples output').innerText(),pattern);
          assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
        }
      }
      await p.locator('a[href="#delivery"]:visible').last().click();
      assert.equal(new URL(p.url()).hash,'#delivery');
      assert.equal(await p.locator('#delivery a[download]').count(),4);
      for (const a of await p.locator('#delivery a[download]').all()) {
        const pathname=await a.evaluate(link=>new URL(link.href).pathname);
        assert.ok(fs.existsSync(path.join(root,pathname)),pathname);
      }
      await p.locator('#brief-copy').click();
      assert.equal(await p.evaluate(()=>window.testCopy),await p.locator('#brief-text').inputValue());
      await p.evaluate(()=>{delete navigator.clipboard.writeText});
      await p.locator('#brief-copy').click();
      assert.match(await p.locator('#brief-status').innerText(),/手动|manually/);
      await p.locator('#delivery a[href="#contact"]').click();
      assert.equal(new URL(p.url()).hash,'#contact');
      assert.deepEqual(errors,[]);
      if(process.env.PREVIEW_DIR){
        for(const id of ['home','work-samples','experience','delivery']){
          await p.locator('#'+id).screenshot({path:path.join(process.env.PREVIEW_DIR,lang+width+id+'.png')});
        }
      }
      await p.close();
      console.log(lang,width,'ok');
    }
  } finally {await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1});
