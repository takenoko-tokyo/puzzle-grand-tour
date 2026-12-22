import asyncio,json,sys,os
from pathlib import Path
sys.path.insert(0,str(Path('output/playwright-tools').resolve()))
os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(Path('output/playwright-browsers').resolve())
from playwright.async_api import async_playwright
async def main():
 fixtures=json.loads(Path('output/ipad-fixtures.json').read_text(encoding='utf-8')); rows=[]; errors=[]
 async with async_playwright() as p:
  browser=await p.webkit.launch(headless=True)
  context=await browser.new_context(viewport={'width':1024,'height':768},has_touch=True)
  page=await context.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
  for width,height in [(1024,768),(1180,820),(1194,834),(1366,1024),(1024,620)]:
   await page.set_viewport_size({'width':width,'height':height})
   for game in ['sudoku','same','number','three','mines','loop','bridge','rectangle','tents']:
    for mode in ['normal','tour-end']:
     f=fixtures[game+'|'+mode];await page.goto('http://127.0.0.1:4192/output/blank.html');await page.evaluate('(f)=>{localStorage.setItem("pgt-hub-v1",JSON.stringify(f.h));localStorage.setItem("pgt-v1",JSON.stringify(f.s));}',f);await page.goto('http://127.0.0.1:4192/');await page.locator('#resume').click();await page.wait_for_timeout(120)
     bounds=await page.evaluate('({horizontal:document.documentElement.scrollWidth>innerWidth+1,vertical:document.documentElement.scrollHeight>innerHeight+1,bottom:document.querySelector(".panel").getBoundingClientRect().bottom})');rows.append({'game':game,'mode':mode,'width':width,'height':height,**bounds})
     if bounds['horizontal'] or bounds['vertical'] or bounds['bottom']>height+1:
      await page.screenshot(path='output/webkit-overflow.png');raise AssertionError(str(rows[-1]))
     if width==1024 and height==768 and mode=='normal':await page.screenshot(path=f'output/webkit-{game}-landscape.png')
  # Real touch tap and WebKit Pointer Event mouse swipes (touch drags separately tested in Chromium).
  await page.set_viewport_size({'width':1024,'height':620})
  for game in ['number','three']:
   for direction,dx,dy in [('up',0,-70),('down',0,70),('left',-70,0),('right',70,0)]:
    f=fixtures[game+'|normal'];f['s']['board']=[[0]*4 for _ in range(4)];f['s']['board'][1][1]=3 if game=='three' else 8
    await page.goto('http://127.0.0.1:4192/output/blank.html');await page.evaluate('(f)=>{localStorage.setItem("pgt-hub-v1",JSON.stringify(f.h));localStorage.setItem("pgt-v1",JSON.stringify(f.s));}',f);await page.goto('http://127.0.0.1:4192/');await page.locator('#resume').click();await page.wait_for_timeout(100);r=await page.locator('[data-x="1"][data-y="1"]').bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+dx,y+dy,steps=4);await page.mouse.up();await page.wait_for_timeout(270)
    assert await page.evaluate('JSON.parse(localStorage.getItem("pgt-v1")).moves')==1,(game,direction)
    assert await page.evaluate('scrollX===0&&scrollY===0')
  await context.close();await browser.close()
 Path('output/webkit-ipad-results.json').write_text(json.dumps({'engine':'WebKit 27.2','rows':rows,'swipes':'mouse pointer events: eight directions passed','touch':'has_touch context; Chromium covers real touch swipes','errors':errors},ensure_ascii=False,indent=2),encoding='utf-8')
 assert not errors,errors
 print('WebKit passed',len(rows),'layouts and 8 mouse swipes')
asyncio.run(main())
