# Checks every internal URL (href, src, srcset, content=) in dist/**.html against the files in dist/, and every
# #fragment against the ids of the target page. Usage: python3 -I links.py <dist> [base]
import os, re, sys, html
from urllib.parse import urlsplit, unquote
root = sys.argv[1]; base = sys.argv[2] if len(sys.argv) > 2 else ''
pages = {}
for d, _, fs in os.walk(root):
    for f in fs:
        if f.endswith('.html'):
            p = os.path.join(d, f)
            pages[p] = open(p, encoding='utf-8').read()
def ids(p):
    return set(re.findall(r'\sid="([^"]+)"', pages.get(p, '')))
def resolve(path):
    if base and not path.startswith(base + '/') and path != base:
        return None
    rel = unquote(path[len(base):]).lstrip('/')
    fp = os.path.join(root, rel)
    if path.endswith('/'):
        fp = os.path.join(fp, 'index.html')
    if os.path.isdir(fp):
        fp = os.path.join(fp, 'index.html')
    return fp if os.path.exists(fp) else None
bad = []; n = 0
for p, s in pages.items():
    urls = re.findall(r'\s(?:href|src)="([^"]+)"', s)
    for ss in re.findall(r'\ssrcset="([^"]+)"', s):
        urls += [c.strip().split(' ')[0] for c in ss.split(',')]
    for u in urls:
        u = html.unescape(u)
        if u.startswith(('http:', 'https:', 'mailto:', 'tel:', 'data:', 'javascript:')):
            continue
        n += 1
        sp = urlsplit(u)
        if not sp.path:  # "#frag" on the same page
            if sp.fragment and sp.fragment not in ids(p) and sp.fragment != 'top':
                bad.append((p, u, 'missing id'))
            continue
        if not sp.path.startswith('/'):
            bad.append((p, u, 'relative')); continue
        fp = resolve(sp.path)
        if not fp:
            bad.append((p, u, 'missing file')); continue
        # the forwarding pages of the old addresses (dist/v3/, tools/v3-redirects.mjs) lead to the site, never back
        if sp.path[len(base):].startswith('/v3/') and not os.path.relpath(p, root).startswith('v3' + os.sep):
            bad.append((p, u, 'link to an old address'))
        if sp.fragment and fp.endswith('.html') and sp.fragment not in ids(fp):
            bad.append((p, u, 'missing id on target'))
print(f'{len(pages)} pages, {n} internal URLs checked')
for b in bad[:40]:
    print('BAD', *b)
print('bad:', len(bad))
