import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 c=b.new_context(viewport={'width':390,'height':844})
 p=c.new_page()
 p.set_default_timeout(3000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(os.getenv('KRATOS_URL','http://localhost:8056/'),timeout=30000)
 p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
 def go(i):
  p.locator(f'nav a[href="#{i}"]').click()
  p.wait_for_url(f'**/#{i}')
  p.locator(f'nav > :nth-child({i+1}):is(b)').wait_for()
 go(8)
 for x,v in zip(p.locator('input').all(),[30,80,180,3,1,1,10,8]): x.fill(str(v))
 for x,v in zip(p.locator('select').all(),[2,2,2]):x.select_option(index=v)
 p.locator('button').first.click()
 p.wait_for_url('**/#0')
 p.locator('.hero').wait_for()
 go(1)
 for x in p.locator('select').all():x.select_option(index=1)
 p.locator('button').click()
 p.get_by_text('Suspenda',exact=False).wait_for()
 p.locator('select').first.select_option(index=2)
 p.locator('button').click()
 p.locator("section form").wait_for()
 assert p.locator("section article").count()==p.locator("section .motion:visible").count()
 assert p.locator("section .motion").count()>=7
 for k in [10,11]:
  assert p.locator(f"article:has(input[name=s{k}]) .motion svg").count()==3
 p.locator("select").first.select_option(index=1)
 assert not p.locator("section form").count()
 p.locator("select").first.select_option(index=2)
 p.locator("button").click()
 for x in p.locator('input').all():x.fill('1')
 p.locator('select').last.select_option(index=1)
 p.locator('button').last.click()
 p.wait_for_url('**/#7')
 go(5)
 p.locator('select').select_option(index=1)
 p.locator('input').fill('45')
 p.locator('button').click()
 p.wait_for_url('**/#2')
 c.set_offline(True)
 p.reload()
 p.get_by_text('45 kgf',exact=True).wait_for()
 for i in [0,1,2,3,4,5,6,7,8]:
  go(i)
  assert p.evaluate('document.body.scrollWidth<=innerWidth'),i
  if i==4:
   assert p.locator('.motion:visible').count()==13
   assert p.evaluate("Array.from(document.querySelectorAll('.motion')).every(e=>e.querySelectorAll('svg').length>=2)")
 assert not errors,errors
 print('mobile, safety, training, assessment, persistence, offline OK')
 with p.expect_download() as download:
  p.locator('#backup').click()
 path=download.value.path()
 original=p.evaluate("localStorage.getItem('kratos.1')")
 p.evaluate("localStorage.removeItem('kratos.1')")
 p.reload()
 p.once("dialog",lambda d:d.accept())
 with p.expect_navigation():
  p.locator('#restore').set_input_files(path)
 assert original==p.evaluate("localStorage.getItem('kratos.1')")
 print("Backup round trip OK")
