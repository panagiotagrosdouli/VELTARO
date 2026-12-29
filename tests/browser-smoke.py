from pathlib import Path
import os,subprocess,time,urllib.request,json,sys,socket
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with socket.socket() as sock:
 sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
server=subprocess.Popen([sys.executable,"-m","http.server",str(port),"--bind","127.0.0.1"],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 for attempt in range(50):
  try:urllib.request.urlopen(f"http://127.0.0.1:{port}/",timeout=1);break
  except OSError:time.sleep(.1)
 with sync_playwright() as p:
  executable=os.environ.get("CHROMIUM_PATH")
  browser=p.chromium.launch(**({"executable_path":executable} if executable else {}),headless=True,args=["--no-sandbox"])
  page=browser.new_page(locale='el-GR');errors=[];page.on('pageerror',lambda error:errors.append(str(error)));results=[]
  for width in [390,1440]:
   page.set_viewport_size({"width":width,"height":1000})
   for file in sorted(root.glob('*.html')):
    response=page.goto(f"http://127.0.0.1:{port}/{file.name}")
    assert response.status==200,file.name
    assert not page.evaluate('document.documentElement.scrollWidth>innerWidth+2'),file.name
    if width==1440:
     page.add_script_tag(path=str(root/'tests/vendor/axe.min.js'))
     violations=page.evaluate("async()=> (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))")
     assert not violations,(file.name,violations)
    results.append({"page":file.name,"width":width,"http":response.status})
  page.goto(f"http://127.0.0.1:{port}/")
  assert page.locator('html').get_attribute('lang')=='el'
  assert page.locator('#verdict').inner_text()=='Όχι.'
  page.click('#language');assert page.locator('html').get_attribute('lang')=='en';assert page.locator('#verdict').inner_text()=='No.'
  page.reload();assert page.locator('html').get_attribute('lang')=='en'
  page.click('#language');assert page.locator('html').get_attribute('lang')=='el'
  page.locator('#t-shifts').fill('3');page.locator('#t-wage').fill('20');assert page.locator('#verdict').inner_text()=='Ναι.'
  page.goto(f"http://127.0.0.1:{port}/contact.html");assert 'Τεστ ρομπότ' in page.locator('#c-message').input_value()
  page.goto(f"http://127.0.0.1:{port}/");page.set_viewport_size({"width":390,"height":850});page.locator('.menu').click()
  assert page.locator('.menu').get_attribute('aria-expanded')=='true'
  assert page.locator('#nav').is_visible()
  page.keyboard.press('Escape');assert not page.locator('#nav').is_visible()
  page.set_viewport_size({"width":1440,"height":1000})
  page.goto(f"http://127.0.0.1:{port}/research-hub.html?lang=en");assert page.locator('html').get_attribute('lang')=='en';assert '€8.44' in page.locator('#map-text').inner_text();page.click('[data-shifts="1"]');assert '€16.88' in page.locator('#map-text').inner_text()
  english=[p.name for p in root.glob('*.html') if 'assets/site.js' in p.read_text()]
  assert len(english)>=18
  for name in english:
   page.goto(f"http://127.0.0.1:{port}/{name}?lang=en");left=page.evaluate("[...document.querySelectorAll('main,header,footer')].map(e=>e.innerText).join(' ').replace('Ελληνικά','').match(/[α-ωά-ώ]{3,}/gi)");assert not left,(name,left)
  page.goto(f"http://127.0.0.1:{port}/labs-workspace.html");page.fill('#question','What public evidence supports mobility assumptions?');page.check('#local-consent');page.locator('#intake button').click();assert 'NOT submitted' in page.locator('#workspace-status').inner_text();page.fill('#source-url','https://www.easa.europa.eu/');page.fill('#finding','<script>bad()</script> Evidence finding');page.click('#add-source');assert '<script>' in page.locator('#evidence-list').inner_text()
  for button in ['#export-json','#export-report']:
   with page.expect_download() as download:page.click(button)
   assert download.value.suggested_filename
  page.click('#erase');assert page.locator('#project').is_hidden()
  page.goto(f"http://127.0.0.1:{port}/scenario-explorer.html");page.wait_for_function("document.querySelector('#results').children.length===2");before=page.locator('#results').inner_text();page.locator('#multiplier').fill('80');page.locator('#multiplier').dispatch_event('input');assert page.locator('#results').inner_text()!=before
  assert not errors,errors
  browser.close();print(json.dumps({"routes":len(results),"pageErrors":errors,"scope":"static browser smoke; no form delivery or physical evidence"}))
finally:server.terminate();server.wait(timeout=5)
