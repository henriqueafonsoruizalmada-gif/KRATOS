import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    c=b.new_context(viewport={'width':390,'height':844})
    p=c.new_page()
    p.set_default_timeout(8000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(os.getenv('KRATOS_URL','http://localhost:8057/'),timeout=45000)
    p.wait_for_selector('#profile')
    p.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    p.wait_for_function('!!navigator.serviceWorker.controller')
    assert not p.locator('nav a').count()
    assert p.locator('input[type=range]').count()==8
    p.screenshot(path='/tmp/kratos-profile.png')
    def go(area):
        p.click(f'nav a[href="#{area}"]')
        p.wait_for_url('**/#'+area)
        p.wait_for_selector(f'nav a[href="#{area}"]',state='detached')
    def choose(name,n):
        p.select_option(f'[name="{name}"]',index=n)
    for k,n in dict(limit=1,meals=1,routine=2,goal=1,level=2,running=3,gear=2,pain=2,sleep=1,fatigue=1).items():
        choose(k,n)
    p.click('#profile button')
    p.wait_for_selector('#guides')
    assert p.locator('nav a').count()==4
    def prep():
        assert not p.locator('main input,main textarea').count()
        assert p.is_visible('.objective')
        p.wait_for_selector('#record')
        assert p.locator('#record .exercise').count()==p.locator('[data-swap]').count()
        assert p.evaluate("document.body.scrollWidth<=innerWidth")
    prep()
    p.click('#guides')
    assert not p.locator('.motion,video,.guide').count()
    p.screenshot(path='/tmp/kratos-list.png')
    go('corrida')
    p.reload()
    p.wait_for_selector('#record')
    assert p.get_attribute('#guides','aria-checked')=='false'
    assert not p.locator('.motion,video,.guide').count()
    p.click('#guides')
    go('perfil')
    choose('pain',1)
    p.click('#profile button')
    p.wait_for_selector('#session aside')
    assert not p.locator('#record').count()
    go('perfil')
    choose('pain',2)
    p.click('#profile button')
    p.wait_for_selector('#record')
    prep()
    for area,n in [('forca',3),('corrida',2),('artes',3)]:
        if area!='forca':go(area)
        for i in range(n):
            p.click(f'[data-mode="{i}"]')
            prep()
            if area=='corrida' and i==1: assert p.locator('[data-id="19"]').count()
            if area=='artes':
                assert p.locator('#record video').count()
                for video in p.locator('#record video').all():
                    video.evaluate('v=>v.play()')
                    video.evaluate('v=>v.pause()')
    c.set_offline(True)
    p.reload()
    p.wait_for_selector('#guides')
    prep()
    p.locator('#record video').first.evaluate('v=>v.play()')
    p.locator('#record video').first.evaluate('v=>v.pause()')
    p.locator('#record .exercise').nth(1).screenshot(path='/tmp/kratos-aula.png')
    p.locator('.swapToggle').nth(1).click()
    choose('period1',2)
    p.click('[data-swap="1"]')
    assert p.input_value('[name=period1]')=='2'
    p.click('.journal')
    p.wait_for_selector('#log')
    for x in p.locator('#log input').all():x.fill('1')
    choose('result',1)
    p.click('#log button')
    p.wait_for_url('**/#diario')
    p.click('details summary')
    with p.expect_download() as download:p.click('#backup')
    original=p.evaluate("localStorage.getItem('kratos.1')")
    p.once("dialog",lambda d:d.accept())
    with p.expect_navigation():p.locator('#restore').set_input_files(download.value.path())
    p.wait_for_selector('#profile')
    assert original==p.evaluate("localStorage.getItem('kratos.1')")
    go('forca')
    assert '48' in p.inner_text('#session')
    # Reopen an older installation and complete only the new fields.
    p.evaluate('''()=>{
      const d=JSON.parse(localStorage.getItem("kratos.1"))
      for(const k of ["version","meals","hours","water","period","goal","routine","running"])delete d.profile[k]
      d.tests=[{i:0,time:Date.now(),v:35}]
      delete d.rotation
      delete d.rotationStart
      localStorage.setItem("kratos.1",JSON.stringify(d))
    }''')
    p.reload()
    p.wait_for_selector('#profile')
    for k,n in dict(meals=1,routine=2,goal=1,running=2).items(): choose(k,n)
    p.click('#profile button')
    p.wait_for_selector('#guides')
    go('diario')
    assert '35' in p.inner_text('main') and p.is_visible('#metric')
    assert not errors,errors
    print('Profile, all tabs, readiness, video playback, offline, swap, log, backup and rest OK')
