# Puts a Nicepage HTML export onto this GitHub site, keeping everything that only GitHub has.
#
#   1. Nicepage: export the site as HTML into an empty folder.
#   2. In this folder (blobigames.github.io), run:
#        python tools/from_nicepage.py "C:\path\to\the\export"          -> only shows what would change
#        python tools/from_nicepage.py "C:\path\to\the\export" --write  -> only changes the files here (to look at them first)
#        python tools/from_nicepage.py "C:\path\to\the\export" --push   -> changes the files, commits and pushes
#
# What it keeps from GitHub (Nicepage does not know these):
#   - per page: <title>, description, robots (index / noindex), canonical, og:* and twitter:* tags of the current GitHub file
#   - the game cards from games.json (js/head-snippet.html loader instead of the old blobi-plus.js tag) and the what's-new tour patch
#   - the game list for Google (ItemList), made fresh from games.json
#   - index: the script that loads the carousel pictures late (fast first paint)
#   - picture names: a picture that GitHub already has (same content) keeps its GitHub name
#   - the logo's alt text "Blobigames Logo"; Nicepage's empty "u-backlink" strip is left out
#   - Nicepage's demo blog/ and products/ pages are not copied (untick "Include Blog Posts" and
#     "Include E-Commerce Products" when exporting, then they are not even made)
#   - files Nicepage does not make (games.json, js/, tools/, robots.txt, sitemap.xml, ...) are never touched; nothing is deleted
import hashlib, json, os, re, subprocess, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + os.sep
SITE = 'https://blobigames.github.io/'
COPY_DIRS = ('images', 'intlTelInput')
NEVER = {'robots.txt', 'sitemap.xml', 'games.json'}
# head tags that belong to GitHub: taken from the current GitHub file, not from Nicepage
OWNED = [r'<title>.*?</title>', r'<meta name="(?:description|robots|keywords)"[^>]*>', r'<link rel="canonical"[^>]*>',
         r'<meta property="og:(?!site_name)[^"]*"[^>]*>', r'<meta name="twitter:[^"]*"[^>]*>',
         r'<script type="application/ld\+json">\s*\{\s*"@context":\s*"https?://schema.org",\s*"@type":\s*"Organization".*?</script>',
         r'<script>/\* Blobigames: carousel images are lazy.*?</script>']
ITEMLIST = re.compile(r'\s*<script type="application/ld\+json">\s*\{\s*"@context":\s*"https://schema.org",\s*"@type":\s*"ItemList".*?</script>', re.S)


def read(p):
    return open(p, encoding='utf-8', errors='surrogateescape', newline='').read()


def md5(p):
    return hashlib.md5(open(p, 'rb').read()).hexdigest()


def itemlist():
    data = json.load(open(REPO + 'games.json', encoding='utf-8'))
    games = [g for s in data['sections'] if s.get('awards', True) for g in s['games']]
    items = [{'@type': 'ListItem', 'position': i + 1, 'item': {'@type': 'VideoGame', 'name': g['name'], 'url': g['link'],
              'description': g.get('text', ''), 'image': SITE + g['image'], 'gamePlatform': 'Web browser'}} for i, g in enumerate(games)]
    return '\n    <script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'ItemList',
        'name': 'Kostenlose Online-Spiele auf Blobigames', 'numberOfItems': len(items), 'itemListElement': items}, ensure_ascii=False) + '</script>'


def page(name, h, old, pics):
    """One exported page -> the GitHub version."""
    i = h.find('</head>')
    assert i > 0, name + ': no </head>'
    head, body = h[:i], h[i:]
    head = head.replace('https://blobigames.nicepage.io', SITE.rstrip('/'))
    # GitHub's own head tags (a page that is new on GitHub keeps Nicepage's)
    if old:
        for pat in OWNED:
            head = re.sub(r'[ \t]*' + pat + r'\n?', '', head, flags=re.S)
        ohead = old[:old.find('</head>')]
        mine = [m.group(0) for pat in OWNED for m in re.finditer(pat, ohead, re.S)]
        mine.sort(key=ohead.find)
        if '"Organization"' in head:   # Nicepage's head code already has it (in its "@graph" block)
            mine = [t for t in mine if '"Organization"' not in t]
        if mine:
            head = head.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n    ' + '\n    '.join(mine), 1)
    head = ITEMLIST.sub('', head)
    if name == 'index.html':
        head += itemlist() + '\n'
        # the new game cards (loader) instead of the old search script; Nicepage may already have the loader
        snippet = read(REPO + 'js/head-snippet.html').strip()
        head, n = re.subn(r'(<!-- Blobigames plus[^>]*-->\s*)?<script src="(?:https://blobigames\.github\.io/)?js/blobi-plus\.js" defer></script>', lambda m: snippet, head)
        if not n and 'js/blobi-grid.js' not in head:
            head += snippet + '\n'
        # what's-new tour: find the new cards, and start once they are built
        head = head.replace("var box = btn && btn.closest('.u-group');", "var box = btn && btn.closest('.u-group, .bg-box');")
        head = head.replace("  if (document.readyState !== 'loading') setTimeout(init, 300); else document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 300); });",
                            "  var runInit = function () { setTimeout(init, 300); }, whenReady = function () { if (window.blobiGridReady) window.blobiGridReady.then(runInit, runInit); else runInit(); };\n  if (document.readyState !== 'loading') whenReady(); else document.addEventListener('DOMContentLoaded', whenReady);")
        # an earlier version of the patch named its helper go, which broke the tour's own go()
        head = head.replace("var go = function () { setTimeout(init, 300); }, ready = function () { if (window.blobiGridReady) window.blobiGridReady.then(go, go); else go(); };\n  if (document.readyState !== 'loading') ready(); else document.addEventListener('DOMContentLoaded', ready);",
                            "var runInit = function () { setTimeout(init, 300); }, whenReady = function () { if (window.blobiGridReady) window.blobiGridReady.then(runInit, runInit); else runInit(); };\n  if (document.readyState !== 'loading') whenReady(); else document.addEventListener('DOMContentLoaded', whenReady);")
        # old hand-placed cards are hidden behind the new ones: lazy pictures, so they are not downloaded
        body = re.sub(r'<img (?![^>]*loading=)', '<img loading="lazy" ', body)
    body = re.sub(r'<img (?![^>]*\balt=)([^>]*class="u-logo-image)', r'<img alt="Blobigames Logo" \1', body)
    body = re.sub(r'\s*<section class="u-backlink[^"]*">.*?</section>', '', body, flags=re.S)
    return pics(head + body)


def check():
    """python tools/from_nicepage.py --check : tests page() on a small made-up page"""
    org = '<script type="application/ld+json">{"@context": "https://schema.org", "@type": "Organization", "name": "B"}</script>'
    lazy = "<script>/* Blobigames: carousel images are lazy, x */go();</script>"
    old = '<head><meta charset="utf-8">\n<title>GH</title>\n' + org + '\n' + lazy + '\n</head><body></body>'
    np = ('<head><meta charset="utf-8">\n<title>NP</title>\n<script type="application/ld+json">{"@graph": [{"@type": "Organization"}]}</script>\n</head>'
          '<body><img src="images/l.png" class="u-logo-image u-logo-image-1"><img alt="x" src="a.png" class="u-logo-image">'
          '\n<section class="u-backlink u-clearfix u-grey-80"><a>Website Builder</a></section></body>')
    out = page('contact.html', np, old, lambda s: s)
    assert '<title>GH</title>' in out and 'NP' not in out, out
    assert out.count('"Organization"') == 1 and org not in out, out
    assert lazy in out and 'u-backlink' not in out, out
    assert '<img alt="Blobigames Logo" src="images/l.png"' in out and '<img alt="x"' in out, out
    print('ok')


def main():
    if sys.argv[1:] == ['--check']:
        return check()
    if len(sys.argv) < 2:
        sys.exit('usage: python tools/from_nicepage.py "<Nicepage export folder>" [--push]')
    src = os.path.abspath(sys.argv[1]) + os.sep
    push = '--push' in sys.argv
    write = push or '--write' in sys.argv
    assert os.path.isfile(src + 'index.html') and os.path.isfile(src + 'nicepage.css'), 'not a Nicepage HTML export: ' + src
    assert 'u-carousel' in read(src + 'index.html'), 'index.html of the export has no game carousel'

    # pictures: same content as a GitHub picture -> GitHub's name
    have = {}
    for f in sorted(os.listdir(REPO + 'images')):
        if os.path.isfile(REPO + 'images/' + f):
            have.setdefault(md5(REPO + 'images/' + f), f)
    rename, new_pics = {}, []
    for f in sorted(os.listdir(src + 'images')) if os.path.isdir(src + 'images') else []:
        if not os.path.isfile(src + 'images/' + f):
            continue
        h = md5(src + 'images/' + f)
        if h in have:
            rename[f] = have[h]
        else:
            new_pics.append(f)
    pics = lambda s: re.sub(r'images/([^"\'()?\s/]+)', lambda m: 'images/' + rename.get(m.group(1), m.group(1)), s)

    out = {}   # repo path -> new text, or ('copy', source path)
    for f in sorted(os.listdir(src)):
        p = src + f
        if os.path.isdir(p) or f in NEVER:
            continue
        ext = os.path.splitext(f)[1].lower()
        if ext == '.html':
            old = read(REPO + f) if os.path.isfile(REPO + f) else ''
            out[f] = page(f, read(p), old, pics)
        elif ext == '.css':
            out[f] = pics(read(p))
        elif ext == '.js':
            out[f] = read(p)
    for d in COPY_DIRS:
        if d == 'images':
            for f in new_pics:
                out['images/' + f] = ('copy', src + 'images/' + f)
            continue
        for root, _, files in os.walk(src + d):
            for f in files:
                rel = os.path.relpath(os.path.join(root, f), src).replace(os.sep, '/')
                out[rel] = ('copy', os.path.join(root, f))
    skipped = sorted(set(os.listdir(src)) - set(p.split('/')[0] for p in out) - {'images'})

    changed = []
    for rel, v in out.items():
        dst = REPO + rel
        new = open(v[1], 'rb').read() if isinstance(v, tuple) else v.encode('utf-8', 'surrogateescape')
        # git stores text with LF line endings, so CRLF/LF alone is not a change
        same = os.path.isfile(dst) and open(dst, 'rb').read().replace(b'\r\n', b'\n') == new.replace(b'\r\n', b'\n')
        if not same:
            changed.append(rel)
    print('Export:', src)
    print('Pictures GitHub already has (kept under their GitHub name):', len(rename))
    print('Changed or new files:', len(changed))
    for rel in sorted(changed):
        print('  ', ('new  ' if not os.path.exists(REPO + rel) else 'change ') + rel)
    if skipped:
        print('Not copied (not part of the website):', ', '.join(skipped))
    if not write:
        print('\nNothing was changed. To put this on GitHub: add --push')
        return
    if not changed:
        print('Nothing to do.')
        return
    git = lambda *a: subprocess.run(['git', '-C', REPO] + list(a), check=True, capture_output=True, text=True).stdout
    if push:
        assert not git('status', '--porcelain', '--untracked-files=no').strip(), 'GitHub folder has unsaved changes: commit or undo them first'
        git('pull', '--ff-only')
    for rel in changed:
        v = out[rel]
        os.makedirs(os.path.dirname(REPO + rel) or REPO, exist_ok=True)
        if isinstance(v, tuple):
            open(REPO + rel, 'wb').write(open(v[1], 'rb').read())
        else:
            open(REPO + rel, 'w', encoding='utf-8', errors='surrogateescape', newline='').write(v)
    if not push:
        print('\nFiles changed here, nothing committed. Look at them, then commit and push (or undo with: git checkout -- .)')
        return
    git('add', '--', *changed)
    git('commit', '-m', 'Nicepage export ' + os.path.basename(src.rstrip(os.sep)) + ' (tools/from_nicepage.py)')
    git('push')
    print('\nDone: pushed. The site updates in 1-2 minutes (see the Actions tab on github.com).')


if __name__ == '__main__':
    main()
