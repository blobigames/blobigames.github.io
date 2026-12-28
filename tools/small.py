# Makes small WebP copies of the game and ad pictures in games.json: images/small/<name>.webp
# The cards load these (the originals are up to 4 MB). Runs by itself on github.com after every change
# (.github/workflows/small-pictures.yml); a missing copy is fine, the card then loads the original.
# Also writes images/small/sizes.json (width x height of every picture), so the cards know their height before the pictures load.
# sizes.json also marks pictures with pink edges, so their cards get a border.
# And images/small/added.json: the day each game first appeared; its card is NEU for two weeks from then.
# By hand: pip install pillow, then: python tools/small.py
import datetime, json, os
from PIL import Image, ImageSequence

GAME_W, AD_W = 640, 360          # cards are at most ~400 px wide, ads 174 px (x2 for sharp screens)
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def small_path(src):
    return 'images/small/' + os.path.splitext(os.path.basename(src))[0] + '.webp'


def make(src, width, still=False):
    dst = small_path(src)
    if not os.path.exists(src) or (os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src)):
        return False
    im = Image.open(src)
    scale = min(1, width / im.width)
    size = (max(1, round(im.width * scale)), max(1, round(im.height * scale)))
    frames = [f.convert('RGBA').resize(size, Image.LANCZOS) for f in ImageSequence.Iterator(im)]
    if still:             # the ad has a "video" in games.json: only its first picture, shown until the video plays
        frames = frames[:1]
    if len(frames) > 1:   # animated GIF ad stays animated
        durs = [f.info.get('duration', 100) for f in ImageSequence.Iterator(Image.open(src))]
        frames[0].save(dst, 'WEBP', save_all=True, append_images=frames[1:], duration=durs, loop=0, quality=40, method=4, minimize_size=True)
    else:
        frames[0].save(dst, 'WEBP', quality=80, method=6)
    print(f'{src} {os.path.getsize(src) // 1024} KB -> {dst} {os.path.getsize(dst) // 1024} KB')
    return True


def size(path):
    """[width, height], plus 1 when most of the outer rim is about as pink as the page (the card then gets a border)."""
    im = Image.open(path)
    rim = im.convert('RGB').resize((100, 63))
    px = [rim.getpixel((x, y)) for x in range(100) for y in range(63) if x < 4 or x > 95 or y < 4 or y > 58]
    pink = sum(r >= 238 and g >= 175 and b >= 185 and r - g >= 5 and r >= b for r, g, b in px)
    return list(im.size) + ([1] if pink * 2 >= len(px) else [])


def stamp(data, path='images/small/added.json'):
    added = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
    for s in data['sections']:
        for g in s['games']:
            added.setdefault(g['link'], datetime.date.today().isoformat())
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(added, f, indent=0)


if __name__ == '__main__':
    os.makedirs('images/small', exist_ok=True)
    data = json.load(open('games.json', encoding='utf-8'))
    stamp(data)
    jobs = {}
    for s in data['sections']:
        for g in s['games']:
            jobs[g['image']] = GAME_W
        for a in s.get('adsLeft', []) + s.get('adsRight', []):
            if a.get('image'):
                jobs.setdefault(a['image'], AD_W)
    assert len({small_path(p) for p in jobs}) == len(jobs), 'two pictures with the same name in different folders'
    movies = {a['image'] for s in data['sections'] for a in s.get('adsLeft', []) + s.get('adsRight', []) if a.get('video')}
    n = sum(make(p, w, p in movies) for p, w in jobs.items())
    sizes = {p: size(p) for p in sorted(jobs) if os.path.exists(p)}
    with open('images/small/sizes.json', 'w', encoding='utf-8', newline='\n') as f:
        json.dump(sizes, f, separators=(',', ':'))
    print(n, 'made,', len(jobs) - n, 'already up to date')
