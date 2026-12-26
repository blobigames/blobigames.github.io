"""Add a game in one go: shrink the picture, make the short link, add the line to games.json.

  python tools/add_game.py                      asks for everything
  python tools/add_game.py --name "My Game" --section 2 --picture C:/path/shot.png
         --url https://example.com/game --text "Kurze Beschreibung" [--no-phone] [--scratch] [--push]

The short link needs a short.io *secret* API key in env SHORTIO_KEY or the file ~/.shortio-key.
Never put the key in this folder: the repo is public.
"""
import argparse, json, os, re, subprocess, sys, unicodedata, urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_W = 640                                      # cards are never wider than about 400 px
HOST = 'blobigames.short.gy'


def slug(name):
    s = name.lower().replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue')
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def insert(text, section, game):
    """games.json with the game as last line of that section; the rest of the file stays as it is."""
    last = json.loads(text)['sections'][section]['games'][-1]
    start = text.rfind('{', 0, text.index(json.dumps(last['link'], ensure_ascii=False)))
    end = start + json.JSONDecoder().raw_decode(text[start:])[1]
    nl = '\r\n' if '\r\n' in text else '\n'
    out = text[:end] + ',' + nl + ' ' * 8 + json.dumps(game, ensure_ascii=False, separators=(',', ':')) + text[end:]
    assert json.loads(out)['sections'][section]['games'][-1] == game
    return out


def shortlink(target, name):
    keyfile = Path.home() / '.shortio-key'
    key = os.environ.get('SHORTIO_KEY') or (keyfile.read_text(encoding='utf-8-sig') if keyfile.exists() else '')
    if not key.strip():
        sys.exit(f'No key: put your short.io secret API key into {keyfile}, or give a {HOST} link as --url.')
    req = urllib.request.Request(
        'https://api.short.io/links',
        data=json.dumps({'domain': HOST, 'originalURL': target, 'path': name}).encode(),
        headers={'Authorization': key.strip(), 'Content-Type': 'application/json', 'User-Agent': 'add-game-script'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.load(r)['shortURL']
    except urllib.error.HTTPError as e:          # e.g. 409: that short name already points somewhere else
        sys.exit(f'short.io {e.code}: {e.read().decode(errors="replace")}')


def picture(src, name):
    """(path in the repo, image to save or None to copy as it is)"""
    from PIL import Image
    im = Image.open(src)
    if im.format == 'GIF':
        return f'images/{name}.gif', None
    if im.width > MAX_W:
        im = im.resize((MAX_W, round(im.height * MAX_W / im.width)), Image.LANCZOS)
    see_through = im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 255
    return (f'images/{name}.png', im.convert('RGBA')) if see_through else (f'images/{name}.jpg', im.convert('RGB'))


def git(*args):
    subprocess.run(['git', *args], cwd=ROOT, check=True)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for flag in ('--name', '--picture', '--url', '--text'):
        a.add_argument(flag)
    a.add_argument('--section', type=int, choices=(1, 2, 3))
    a.add_argument('--no-phone', action='store_true', help='needs a keyboard or mouse')
    a.add_argument('--scratch', action='store_true', help='made with Scratch')
    a.add_argument('--push', action='store_true', help='commit and push without asking')
    o = a.parse_args()
    asked = not all((o.name, o.section, o.picture, o.url, o.text))

    def ask(value, question):
        value = value or input(question + ': ').strip().strip('"')
        return value or sys.exit(f'{question} is needed.')

    name = ask(o.name, 'Name')
    section = int(ask(o.section, 'Section (1 = our games, 2 = other games, 3 = apps)'))
    src = ask(o.picture, 'Picture file')
    url = ask(o.url, 'Address of the game')
    text = ask(o.text, 'Short description (Swiss German, ss)')
    if asked and not o.no_phone:
        o.no_phone = input('Playable on phones? (Y/n): ').strip().lower().startswith('n')
    if section not in (1, 2, 3) or not url.startswith(('https://', 'http://')) or not slug(name):
        sys.exit('Section must be 1-3, the address must start with https://, the name needs letters or digits.')

    if o.push or asked:
        git('pull', '--rebase', '--autostash', '-q')
    path = ROOT / 'games.json'
    old = path.read_bytes().decode('utf-8')
    games = [g for s in json.loads(old)['sections'] for g in s['games']]
    for key, value in (('name', name), ('text', text), ('link', url)):
        if any(g[key] == value for g in games):
            sys.exit(f'A game with this {key} is already there: {value}')
    image, im = picture(src, slug(name))
    if list((ROOT / 'images').glob(slug(name) + '.*')):
        sys.exit(f'images/{slug(name)}.* exists already: pick another name.')

    link = url if url.split('/')[2] == HOST else shortlink(url, slug(name))   # last thing that can fail
    game = {'name': name, 'link': link, 'image': image, 'text': text}
    if o.no_phone:
        game['phone'] = False
    if o.scratch:
        game['scratch'] = True
    new = insert(old, section - 1, game)
    if im is None:
        (ROOT / image).write_bytes(Path(src).read_bytes())
    else:
        im.save(ROOT / image, quality=85)
    path.write_bytes(new.encode('utf-8'))
    subprocess.run([sys.executable, 'tools/check_games.py'], cwd=ROOT, check=True)
    print(f'Added {name}: {link}, picture {image} ({(ROOT / image).stat().st_size // 1024} KB)')

    if o.push or (asked and input('Put it online now? (y/N): ').strip().lower().startswith('y')):
        git('add', 'games.json', image)
        git('commit', '-q', '-m', f'Add {name}')
        git('push', '-q')
        print('Pushed. It is on the site in about a minute.')


if __name__ == '__main__':
    main()
