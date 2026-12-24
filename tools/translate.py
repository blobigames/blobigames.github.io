# Translates the site's German texts into English and Ukrainian, once, and saves them in lang/<code>.json.
# js/blobi-grid.js (language part) shows the page in the visitor's language with these files; visitors never call the translator.
#
#   python tools/translate.py          -> collects the texts, translates only the new ones, drops ones no longer on the site
#   python tools/translate.py --check  -> self-test of the text collecting, translates nothing
#
# Runs by itself on GitHub after every push (.github/workflows/translate.yml) and once a day.
# Texts come from: the pages (text + placeholder/title/aria-label/alt), games.json (not the game names),
# T('...') in the scripts, and the what's-new tour in index.html's head. A number in a text is written {n}
# ("Schritt {n} von {n}" also translates "Schritt 2 von 5"). Fix a bad translation by editing lang/en.json or lang/uk.json: it is kept.
# Translator: DeepL when the DEEPL_KEY secret is set (see ADD-A-GAME.md), else MyMemory (free, no key, less accurate,
# about 5000 characters a day; with the MYMEMORY_EMAIL secret about 50000).
# A run that hits the limit saves what it has; the next run goes on.
import glob, html, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from html.parser import HTMLParser

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
LANGS = ['en', 'uk']
PAGES = [p for p in glob.glob(REPO + '*.html') if not re.search(r'[\\/](dev|google|Home\.)', p)]
SCRIPTS = ['js/blobi-grid.js', 'js/blobi-plus.js']
ATTRS = {'placeholder', 'title', 'aria-label', 'alt'}   # the same list as in the language part of blobi-grid.js
SKIP = {'script', 'style', 'noscript', 'textarea', 'code', 'pre', 'svg', 'template'}
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}


def norm(s):   # the same as norm() in the language part of blobi-grid.js: the key a text is found by
    return re.sub(r'\s+', ' ', re.sub('[\u200b-\u200d\ufeff]', '', s)).strip()


def wanted(s, names):
    return (re.search(r'[A-Za-zÄÖÜäöüß]{2}', s) and s not in names
            and not re.search(r'"[^"]+"', s)   # nicknames in quotes (team page) stay as they are
            and not re.match(r'^(https?:|mailto:|www\.|[\w.+-]+@[\w-]+\.)', s) and not re.search(r'\.(png|jpe?g|webp|gif|svg)$', s))


class Page(HTMLParser):
    def __init__(self, out, names):
        super().__init__(convert_charrefs=True)
        self.out, self.names, self.skip, self.body = out, names, 0, False
        self.nt, self.nt_tag = 0, ''   # inside an element with translate="no" (stays in its language, like the casting role sheets)

    def handle_starttag(self, tag, attrs):
        if tag == 'body': self.body = True
        if self.nt:
            if tag == self.nt_tag: self.nt += 1
            return
        if dict(attrs).get('translate') == 'no':
            if tag not in VOID: self.nt, self.nt_tag = 1, tag
            return
        if self.body and not self.skip:   # before SKIP: a textarea's placeholder is shown, only its contents are not
            for k, v in attrs:
                if k in ATTRS and v and wanted(norm(v), self.names): self.out.add(norm(v))
        if tag in SKIP: self.skip += 1

    def handle_endtag(self, tag):
        if self.nt:
            if tag == self.nt_tag: self.nt -= 1
            return
        if tag in SKIP and self.skip: self.skip -= 1

    def handle_data(self, data):
        s = norm(data)
        if self.body and not self.skip and not self.nt and s and wanted(s, self.names): self.out.add(s)


def js_texts(src):
    out = []
    for q, s in re.findall(r"\bT\(\s*(['\"])((?:\\.|(?!\1).)*)\1\s*\)", src):
        s = s.replace('\\"', '"').replace("\\'", "'")
        out.append(json.loads('"' + s.replace('"', '\\"') + '"'))   # JS escapes like \u2026 -> the letter
    return out


TOUR_PIECES = ['Schritt {n} von {n}']   # built from pieces in the tour code ('Schritt ' + n + ' von ' + total)


def tour_texts(page):   # the quoted texts of the what's-new tour script in the page's head
    i = page.find('whats-new tour.')
    if i < 0: return []
    src = page[page.rfind('<script', 0, i):page.find('</script>', i)]
    out = []
    for q, s in re.findall(r"(['\"])((?:\\.|(?!\1).)*)\1", src):
        s = s.replace("\\'", "'").replace('\\"', '"')
        if (s == s.strip() and re.search(r'[a-zäöü]{2}', s) and not re.search(r'[<>;=#()\[\]]|\{(?!n\})|^[.#]|^(bwn-|header )|^Escape$', s)
                and (' ' in s or re.fullmatch(r'[A-ZÄÖÜ][a-zäöü]+', s))):   # a sentence, or one word like 'Suche' (not 'ArrowLeft', 'Escape')
            out.append(s)
    return out + TOUR_PIECES


def collect():
    data = json.load(open(REPO + 'games.json', encoding='utf-8'))
    names, texts = set(), set()
    for sec in data['sections']:
        texts.add(sec.get('title', ''))
        texts.add(sec.get('button', ''))
        for g in sec.get('games', []):
            names.add(norm(g.get('name', '')))
            texts.update([g.get('text', ''), g.get('button', '')])
            if not re.match(r'^(neu|neu-top|hot|favorit)?$', str(g.get('tag', '')), re.I): texts.add(g['tag'])   # those 4 are codes
        for x in sec.get('adsLeft', []) + sec.get('adsRight', []): texts.add(x.get('text', ''))
    texts = {norm(t) for t in texts if t}
    for p in PAGES:
        Page(texts, names).feed(open(p, encoding='utf-8').read())
    texts.update(norm(t) for t in tour_texts(open(REPO + 'index.html', encoding='utf-8').read()))
    for s in SCRIPTS:
        texts.update(norm(t) for t in js_texts(open(REPO + s, encoding='utf-8').read()))
    return sorted(t for t in texts if t and wanted(t, names))


class Limit(Exception): pass


def mymemory(text, lang):
    q = {'q': text, 'langpair': 'de|' + lang}
    if os.environ.get('MYMEMORY_EMAIL'): q['de'] = os.environ['MYMEMORY_EMAIL']
    req = urllib.request.Request('https://api.mymemory.translated.net/get?' + urllib.parse.urlencode(q),
                                 headers={'User-Agent': 'blobigames-translate'})
    j = json.load(urllib.request.urlopen(req, timeout=30))
    out = html.unescape((j.get('responseData') or {}).get('translatedText') or '')
    if re.search('[ÃÐÑ][\x80-\xbf]', out):   # garbled letters: take the machine translation, else keep German
        out = next((m['translation'] for m in j.get('matches', []) if m.get('created-by') == 'MT!'), text)
    if str(j.get('responseStatus')) != '200' or 'MYMEMORY WARNING' in out:
        raise Limit(str(j.get('responseStatus')) + ' ' + (j.get('responseDetails') or out)[:200])
    time.sleep(0.3)
    return norm(out)


def deepl(text, lang):
    key = os.environ['DEEPL_KEY']
    q = {'text': [text], 'source_lang': 'DE', 'target_lang': {'en': 'EN-US'}.get(lang, lang.upper()),
         'formality': 'prefer_less',   # the site says "du"
         'context': 'Short text on a website with free browser games and apps for young players.'}
    host = 'api-free.deepl.com' if key.endswith(':fx') else 'api.deepl.com'
    req = urllib.request.Request('https://' + host + '/v2/translate', json.dumps(q).encode(),
                                 {'Authorization': 'DeepL-Auth-Key ' + key, 'Content-Type': 'application/json'})
    try:
        return norm(json.load(urllib.request.urlopen(req, timeout=30))['translations'][0]['text'])
    except urllib.error.HTTPError as e:
        if e.code in (429, 456): raise Limit(f'DeepL {e.code}')   # too fast / free characters used up
        raise   # wrong key etc.: the run fails, so it gets noticed


def translate(text, lang):
    if os.environ.get('DEEPL_KEY'): return deepl(text, lang)
    if len(text) <= 450: return mymemory(text, lang)   # the free API takes at most 500 bytes a request
    parts, cur = [], ''
    for s in re.split(r'(?<=[.!?])\s+', text):
        if cur and len(cur) + len(s) > 450: parts.append(cur); cur = ''
        cur = (cur + ' ' + s).strip()
    return ' '.join(mymemory(p, lang) for p in parts + [cur])


def main():
    texts = collect()
    os.makedirs(REPO + 'lang', exist_ok=True)
    left = 0
    for lang in LANGS:
        path = REPO + 'lang/' + lang + '.json'
        old = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
        new = {t: old[t] for t in texts if t in old}
        todo, kept = [t for t in texts if t not in new], len(new)
        try:
            for t in todo: new[t] = translate(t, lang)
        except Limit as e:
            print(lang, 'translator limit reached, the next run goes on:', e)
        left += len([t for t in texts if t not in new])
        json.dump(dict(sorted(new.items())), open(path, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=0)
        print(lang, len(new), 'texts,', len(todo), 'new,', len(old) - kept, 'removed')
    print(left, 'still to translate' if left else 'all translated')


def check():
    out, names = set(), {'Hay Day'}
    Page(out, names).feed('<head><title>Kopf</title></head><body><h1 title="Ein Titel"> Hallo\n  Welt </h1>'
                          '<script>var a = "nein"</script><p>Hay Day</p><p>12</p><a href="#">https://x.y</a>'
                          '<svg><text>Bild</text></svg><img alt="Werbung"><textarea placeholder="Ideen">Inhalt</textarea></body>')
    assert out == {'Ein Titel', 'Hallo Welt', 'Werbung', 'Ideen'}, out
    out = set()
    Page(out, set()).feed('<body><div translate="no"><div><p>Lines</p></div><img alt="Fish"><p title="Tipp">Hi there</p></div>'
                          '<p>Danach</p><img translate="no" alt="Bild"><span translate="no">Old Kettle</span><b>Rolle</b></body>')
    assert out == {'Danach', 'Rolle'}, out
    assert js_texts("T('Zu Favoriten') + T(\"Spiel suchen \\u2026\") + T('Bauen & Farmen')") == \
        ['Zu Favoriten', 'Spiel suchen \u2026', 'Bauen & Farmen']
    assert tour_texts("<script>/* whats-new tour. */ x({ title: 'Neue Apps', text: '{n} neue Hits: Rennen', cls: 'bwn-btn bwn-pri', k: 'Escape', q: 'header img', a: 'click', b: 'ArrowLeft', c: ' von ', d: '.u-group, .bg-box', e: 'Suche' })</script>") == \
        ['Neue Apps', '{n} neue Hits: Rennen', 'Suche'] + TOUR_PIECES
    assert norm(' a\u00a0 b\u200b ') == 'a b'
    print('ok')


if __name__ == '__main__':
    check() if '--check' in sys.argv else main()
