"""Puts screenshots side by side: python scripts/sheet.py out.jpg height a.jpg b.jpg ..."""
import sys
from PIL import Image
out, height, *files = sys.argv[1:]
ims = [Image.open(f).convert('RGB') for f in files]
ims = [i.resize((round(i.width * int(height) / i.height), int(height))) for i in ims]
sheet = Image.new('RGB', (sum(i.width for i in ims) + 12 * (len(ims) - 1), int(height)), 'white')
x = 0
for i in ims:
    sheet.paste(i, (x, 0)); x += i.width + 12
sheet.save(out, quality=82)
