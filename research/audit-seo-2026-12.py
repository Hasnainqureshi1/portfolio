"""Read public pages without executing analytics or submitting enquiries."""
from pathlib import Path
from urllib.request import Request, urlopen, build_opener, HTTPRedirectHandler
from urllib.error import HTTPError
from urllib.parse import urljoin, urlparse
from concurrent.futures import ThreadPoolExecutor
from collections import Counter, defaultdict
from bs4 import BeautifulSoup
import json, time, xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = 'https://hasnainqureshi.online'
OUT = ROOT / 'research/seo-evidence-2026-12-17.json'

def fetch(url, first=False):
    class NoRedirect(HTTPRedirectHandler):
        def redirect_request(self, *args, **kwargs): return None
    start = time.monotonic()
    try:
        request = Request(url, headers={'User-Agent':'PortfolioReadOnlyAudit/1.0'})
        opener = build_opener(NoRedirect()) if first else build_opener()
        with opener.open(request, timeout=18) as res:
            return {'url':url, 'status':res.status, 'final_url':res.url, 'headers':dict(res.headers), 'seconds':round(time.monotonic()-start,2), 'body':res.read().decode('utf-8','replace')}
    except HTTPError as e:
        return {'url':url,'status':e.code,'location':e.headers.get('Location'),'error':str(e)}
    except Exception as e: return {'url':url,'error':str(e)}

def inspect(url):
    res = fetch(url)
    soup = BeautifulSoup(res.pop('body',''),'html.parser')
    res['title'] = soup.title.get_text() if soup.title else None
    res['canonical'] = [e.get('href') for e in soup.select('link[rel="canonical"]')]
    res['h1'] = [e.get_text(' ',strip=True) for e in soup.select('h1')]
    res['robots'] = [e.get('content') for e in soup.select('meta[name="robots"]')]
    return res

if __name__ == '__main__':
    local_urls = [e.text for e in ET.parse(ROOT/'sitemap.xml').findall('{*}url/{*}loc')]
    sitemap = fetch(BASE+'/sitemap.xml')
    live_urls = [e.text for e in ET.fromstring(sitemap.get('body','')).findall('{*}url/{*}loc')] if sitemap.get('status') == 200 else []
    with ThreadPoolExecutor(max_workers=8) as pool:
        pages = list(pool.map(inspect, local_urls))
        variants = list(pool.map(lambda u:fetch(u,True), [BASE+'/index.html',BASE+'/services/nextjs-development',BASE+'/services/nextjs-development/index.html','https://www.hasnainqureshi.online/','http://hasnainqureshi.online/',BASE+'/missing-seo-audit-20261217']))
    for row in variants: row.pop('body',None)
    local = []
    incoming = defaultdict(set)
    for url in local_urls:
        route = urlparse(url).path
        path = ROOT/(route.lstrip('/')+('index.html' if route.endswith('/') else ''))
        soup = BeautifulSoup(path.read_text(encoding='utf-8'),'html.parser')
        main = soup.select_one('main') or soup
        for a in main.select('a[href]'):
            target = urljoin(url,a['href']).split('#')[0]
            if target != url: incoming[target].add(route)
        description = soup.select_one('meta[name="description"]')
        local.append({'route':route,'title':soup.title.get_text(),'description':description.get('content') if description else None,'h1':[e.get_text(' ',strip=True) for e in soup.select('h1')], 'main_words':len(main.get_text(' ',strip=True).split()),'missing_alt':[e.get('src') for e in main.select('img:not([alt])')], 'missing_image_dimensions':[e.get('src') for e in main.select('img') if not e.get('width') or not e.get('height')], 'external_images':[e.get('src') for e in main.select('img[src^="https:"]')], 'forms':[{'action':e.get('action'),'id':e.get('id')} for e in main.select('form')]})
    for row in local: row['incoming_main_pages'] = len(incoming[BASE+row['route']])
    robots = fetch(BASE+'/robots.txt')
    report = {'date':'2026-12-17','live_sitemap_status':sitemap.get('status'),'live_sitemap_urls':live_urls,'not_in_live_sitemap':sorted(set(local_urls)-set(live_urls)),'local':local,'live':pages,'variants':variants,'robots':robots}
    OUT.write_text(json.dumps(report,indent=2),encoding='utf-8')
    print(json.dumps({'local_pages':len(local),'live_sitemap_pages':len(live_urls),'not_in_live_sitemap':report['not_in_live_sitemap'],'live_issues':[r for r in pages if r.get('status')!=200 or r.get('canonical')!=[r['url']] or len(r['h1'])!=1], 'variants':variants,'weak_main_linking':[{'route':r['route'],'incoming':r['incoming_main_pages']} for r in local if r['incoming_main_pages']==0], 'saved':str(OUT)},indent=2))
