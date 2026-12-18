"""Keep original homepage images, then list visible illustrations on canonical Korean pages."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote, quote
import xml.etree.ElementTree as ET
import sys
root=Path(__file__).resolve().parents[1]
base='https://wecocompany.com/'
target=root/'image-sitemap.xml'
class Pictures(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths=[]
        self.canonical=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='link' and a.get('rel')=='canonical':
            self.canonical=a.get('href')
        if tag!='img' or not a.get('alt','').strip() or not a.get('src'):return
        u=urlsplit(urljoin(base,a['src']))
        if u.netloc!='wecocompany.com':return
        path=unquote(u.path).lstrip('/')
        if not path.startswith(('images/','brand-assets/home-render/')):return
        if not (root/path).is_file():raise ValueError('Missing '+path)
        full=base+quote(path,safe='/._-')
        if full not in self.paths:self.paths.append(full)
current=target.read_text()
start=current.split('</url>',1)[0]
assert '<loc>'+base+'</loc>' in start
rows=[start+'</url>']
for loc in ET.parse(root/'sitemap.xml').findall('.//{*}loc'):
    url=loc.text
    if not url.startswith(base) or not url.endswith('.html') or url in (base+'en.html',base+'vi.html'):continue
    f=root/url[len(base):]
    parser=Pictures()
    parser.feed(f.read_text())
    if not parser.paths or parser.canonical!=url:continue
    rows.append('<url><loc>'+url+'</loc>')
    rows.extend('<image:image><image:loc>'+path+'</image:loc></image:image>' for path in parser.paths)
    rows.append('</url>')
result='\n'.join(rows)+'\n</urlset>\n'
tree=ET.fromstring(result)
if '--check' in sys.argv:
    if result!=current:raise SystemExit('Update image-sitemap.xml')
else: target.write_text(result)
print(len(tree),'pages',len(tree.findall('.//{*}image')),'image references')
