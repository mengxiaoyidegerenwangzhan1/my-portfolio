"""Build lightweight page tiles; keep the source PDF outside the public website.

Requires Pillow and Poppler. Pass PDF and cover paths; --rendered-dir can reuse a render.
"""
import argparse
import json
import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageOps

parser = argparse.ArgumentParser()
parser.add_argument('pdf', type=Path)
parser.add_argument('cover', type=Path)
parser.add_argument('--rendered-dir', type=Path)
args = parser.parse_args()
root = Path(__file__).resolve().parent.parent
out = root / 'public/assets/optimized/fitness'
out.mkdir(parents=True, exist_ok=True)

def web_image(image, stem, width):
    image = image.convert('RGB')
    image.thumbnail((width, 10000), Image.Resampling.LANCZOS)
    target = out / (stem + '.webp')
    image.save(target, 'WEBP', quality=88, method=4)
    result = {'src': '/assets/optimized/fitness/' + target.name,
              'width': image.width, 'height': image.height}
    small = image.copy()
    small.thumbnail((720, 10000), Image.Resampling.LANCZOS)
    target = out / (stem + '-720.webp')
    small.save(target, 'WEBP', quality=87, method=4)
    result.update(small='/assets/optimized/fitness/' + target.name, smallWidth=small.width)
    return result

with tempfile.TemporaryDirectory() as scratch:
    render_dir = args.rendered_dir or Path(scratch)
    if not args.rendered_dir:
        subprocess.run(['pdftoppm', '-scale-to-x', '1440', '-scale-to-y', '-1',
                        '-png', str(args.pdf), str(render_dir / 'page')], check=True)
    pages = []
    for source in sorted(render_dir.glob('page-*.png')):
        with Image.open(source) as image:
            segments = []
            for i, y in enumerate(range(0, image.height, 1440)):
                tile = image.crop((0, y, image.width, min(y + 1440, image.height)))
                segments.append(web_image(tile, f'{source.stem}-{i+1}', 1440))
            pages.append({'width': image.width, 'height': image.height, 'segments': segments})
    if not pages:
        raise ValueError('No PDF pages rendered')
    with Image.open(args.cover) as image:
        cover = web_image(ImageOps.exif_transpose(image), 'cover', 1600)
    (root / 'src/fitness-portfolio.json').write_text(
        json.dumps({'cover': cover, 'pages': pages}, indent=2) + '\n')
    print(f'{len(pages)} pages, {sum(len(p["segments"]) for p in pages)} tiles')
    print('All desktop tiles:', sum((root / 'public' / s['src'].lstrip('/')).stat().st_size
                                    for p in pages for s in p['segments']), 'bytes')
