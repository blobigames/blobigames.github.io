# Makes the pages load fast. Runs by itself inside tools/from_nicepage.py; by hand: python tools/fast.py
#   - nicepage.fast.css: the rules of nicepage.css (1.6 MB) that this site can use, plus the site's own fonts (fonts/)
#   - in every page: that file instead of nicepage.css and Google Fonts, the game script asked for right away,
#     the newsletter script (Kit) a few seconds after the page is there, no hidden copy of the whole site in an iframe
# nicepage.css itself stays: the next run needs it. Running this twice changes nothing.
import glob, hashlib, os, re

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + os.sep
CK = '<script src="https://f.convertkit.com/ckjs/ck.5.js"></script>'
CK_LATER = ("<script>/* newsletter (Kit): loads after the page, so it cannot hold it up */addEventListener('load',function(){setTimeout(function(){"
            "var s=document.createElement('script');s.src='https://f.convertkit.com/ckjs/ck.5.js';document.head.appendChild(s)},3000)})</script>")
PRELOAD = ('<link rel="preload" href="https://blobigames.github.io/js/blobi-grid.js" as="script" fetchpriority="high">'
           '<link rel="preload" href="fonts/roboto-latin.woff2" as="font" type="font/woff2" crossorigin>')


def read(p):
    return open(p, encoding='utf-8', errors='surrogateescape', newline='').read()


def blocks(css):
    """[(head, body or None)] of one nesting level; strings and comments are already safe to skip."""
    out, i, n, start = [], 0, len(css), 0
    while i < n:
        c = css[i]
        if c in '"\'':
            i = css.index(c, i + 1)
            while css[i - 1] == '\\':
                i = css.index(c, i + 1)
        elif c == ';':
            out.append((css[start:i].strip(), None)); start = i + 1
        elif c == '{':
            head, depth, j = css[start:i].strip(), 1, i + 1
            while depth:
                d = css[j]
                if d in '"\'':
                    j = css.index(d, j + 1)
                    while css[j - 1] == '\\':
                        j = css.index(d, j + 1)
                depth += (d == '{') - (d == '}')
                j += 1
            out.append((head, css[i + 1:j - 1])); i = j - 1; start = j
        i += 1
    return out


def split(sel):
    """Selector list at its top-level commas."""
    out, depth, cur = [], 0, ''
    for c in sel:
        depth += (c in '([') - (c in ')]')
        if c == ',' and not depth:
            out.append(cur); cur = ''
        else:
            cur += c
    return out + [cur]


def purge(css, words, starts):
    def used(sel):
        s = re.sub(r':not\((?:[^()]|\([^()]*\))*\)', '', sel)
        s = re.sub(r'\[[^\]]*\]', '', s)
        return all(w in words or w.startswith(starts) for w in re.findall(r'[.#]((?:[\w-]|\\.)+)', s))

    out = []
    for head, body in blocks(css):
        if body is None:
            out.append(head + ';' if head else '')
        elif re.match(r'@(media|supports)', head):
            inner = purge(body, words, starts)
            if inner:
                out.append(' '.join(head.split()) + '{' + inner + '}')
        elif head.startswith('@'):   # @font-face, @keyframes
            out.append(' '.join(head.split()) + '{' + ' '.join(body.split()) + '}')
        else:
            keep = [' '.join(s.split()) for s in split(head) if used(s)]
            if keep and body.strip():
                out.append(','.join(keep) + '{' + ' '.join(body.split()) + '}')
    return ''.join(out)


def make_css(pages, css, js):
    """pages: the texts of all html pages; css, js: nicepage.css and nicepage.js"""
    js += ''.join(read(p) for p in sorted(glob.glob(REPO + 'js/*.js')) + sorted(glob.glob(REPO + 'intlTelInput/**/*.js', recursive=True)))
    # every word in the pages and scripts may be a class; scripts also build names ("u-carousel-duration-" + x)
    words = set(re.findall(r'[A-Za-z_][\w-]*', ''.join(pages) + js))
    starts = tuple(sorted({w for w in re.findall(r'["\']\.?((?:u|iti)-[\w-]*[a-z]-)["\']', js)})) or ('\0',)
    css = re.sub(r'/\*.*?\*/', '', css.lstrip('\ufeff'), flags=re.S)
    return read(REPO + 'fonts/fonts.css').strip() + '\n' + purge(css, words, starts)


def fast(h, css):
    """One page's html -> the fast version of it."""
    v = hashlib.md5(css.encode('utf-8', 'surrogateescape')).hexdigest()[:8]
    h = re.sub(r'<link rel="stylesheet" href="nicepage(?:\.fast)?\.css[^"]*"', '<link rel="stylesheet" href="nicepage.fast.css?v=' + v + '"', h, count=1)
    h = re.sub(r'\s*<link id="u-page-google-font"[^>]*>', '', h)
    h = h.replace(CK, CK_LATER)
    if 'nicepage.fast.css' in h and PRELOAD not in h:
        h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n    ' + PRELOAD, 1)
    # the old tablet view: a copy of the whole site in a frame (blobi-grid.js removed it, but only after it had started to load)
    h = re.sub(r'\s*<section(?:(?!</section>).)*?<iframe src="https://blobigames\.(?:nicepage|github)\.io/?"(?:(?!</section>).)*?</section>', '', h, flags=re.S)
    return h


def everything(new):
    """{file name: text} of new files (from_nicepage.py) -> the same plus nicepage.fast.css and all pages of the site, made fast"""
    text = lambda f: new[f] if f in new else read(REPO + f)
    pages = {f: fast(text(f), '') for f in sorted({os.path.basename(p) for p in glob.glob(REPO + '*.html')} | {f for f in new if f.endswith('.html') and '/' not in f})}
    css = make_css(pages.values(), text('nicepage.css'), text('nicepage.js'))
    return {**new, **{f: fast(h, css) for f, h in pages.items()}, 'nicepage.fast.css': css}


def main():
    new = everything({})
    css = new['nicepage.fast.css']
    for f, t in new.items():
        p = REPO + f
        if not os.path.exists(p) or read(p) != t:
            open(p, 'w', encoding='utf-8', errors='surrogateescape', newline='').write(t)
            print('changed', f)
    print('nicepage.css %d KB -> nicepage.fast.css %d KB' % (os.path.getsize(REPO + 'nicepage.css') // 1024, len(css.encode('utf-8', 'surrogateescape')) // 1024))


if __name__ == '__main__':
    t = purge('.a{x:1} .b,.a .c{y:2} @media (x){.b{z:1}.a:not(.b){z:2}} .u-d-5{q:1} a[href="}"]{w:1}', {'a', 'c'}, ('u-d-',))
    assert t == '.a{x:1}.a .c{y:2}@media (x){.a:not(.b){z:2}}.u-d-5{q:1}a[href="}"]{w:1}', t
    main()
