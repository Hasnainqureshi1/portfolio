"""Browser audit with analytics/chat blocked and form responses simulated locally."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://hasnainqureshi.online'
report = {'date':'2026-12-17','base':BASE,'pages':[],'forms':[],'limits':['Browser timings are one unthrottled lab observation, not Core Web Vitals field data.','Third-party chat and analytics scripts blocked. Contact POST responses stubbed; inbox delivery not verified.']}
with sync_playwright() as p:
    browser=p.chromium.launch()
    context=browser.new_context(reduced_motion='reduce')
    state={'status':503}
    def route(r):
        url=r.request.url
        if r.request.method=='POST' and 'formspree.io' in url:
            r.fulfill(status=state['status'],content_type='application/json',body=json.dumps({'ok':state['status']==200}))
        elif url.startswith(BASE) or url.startswith('https://red-bull-variant-stage.vercel.app/') or url.startswith('https://velune-beauty-launch.vercel.app/'):
            r.continue_()
        else:r.fulfill(status=200,body='')
    context.route('**/*',route)
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    for width in (375,1440):
        page.set_viewport_size({'width':width,'height':900})
        for path in ('/','/services/','/services/saas-mvp-development/','/services/service-marketplace-app-development/','/services/nextjs-development/'):
            try:
                response=page.goto(BASE+path,wait_until='domcontentloaded',timeout=30000)
                page.wait_for_timeout(1200)
                metrics=page.evaluate('''() => ({overflow:document.documentElement.scrollWidth>innerWidth+1,h1:getComputedStyle(document.querySelector('h1')).fontSize,resources:performance.getEntriesByType('resource').filter(e=>e.initiatorType==='img').map(e=>({url:e.name,bytes:e.encodedBodySize,ms:Math.round(e.duration)})),navMs:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),headerContactVisible:!!document.querySelector('.shared-contact')?.getBoundingClientRect().width})''')
                report['pages'].append({'width':width,'path':path,'status':response.status,**metrics})
            except Exception as e:report['pages'].append({'width':width,'path':path,'error':str(e)})
    page.goto(BASE+'/',wait_until='domcontentloaded')
    form=page.locator('#contact-form')
    form.locator('[name="name"]').fill('Local audit')
    form.locator('[name="email"]').fill('audit@example.com')
    form.locator('[name="message"]').fill('Local browser test; request intercepted, not delivered.')
    for status in (503,200):
        state['status']=status
        form.locator('button[type="submit"]').click()
        page.wait_for_timeout(400)
        report['forms'].append({'simulated_status':status,'status_text':page.locator('#contact-status').inner_text(),'message_preserved':bool(form.locator('[name="message"]').input_value()),'lead_events':page.evaluate("(window.dataLayer||[]).filter(x=>x[0]==='event'&&x[1]==='generate_lead').length")})
    report['javascript_errors']=errors
    context.close()
    nojs=browser.new_context(java_script_enabled=False,viewport={'width':375,'height':900})
    nojs.route('**/*',route)
    page=nojs.new_page()
    page.goto(BASE+'/',wait_until='domcontentloaded')
    report['no_javascript']={'h1_visible':page.locator('h1').is_visible(),'contact_visible':page.locator('#contact-form').is_visible()}
    browser.close()
out=ROOT/'research/conversion-evidence-2026-12-17.json'
out.write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps({'pages':len(report['pages']),'issues':[x for x in report['pages'] if x.get('overflow') or x.get('error')],'forms':report['forms'],'javascript_errors':errors,'nojs':report['no_javascript'],'saved':str(out)},indent=2))
