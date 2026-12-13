import sys
sys.path.insert(0, sys.argv[2])
import segno
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1]
URL = 'https://scott-diaz-urrea.github.io/carbon-lector/tienda-aseo/'
W, H = 1748, 2480
OSC, VERDE, CLARO, CORAL, GRIS = (10,79,70), (15,123,108), (228,244,239), (255,122,89), (90,100,110)
F = 'C:/Windows/Fonts/'
def f(n, s): return ImageFont.truetype(F + n, s)
B, R, SB = 'segoeuib.ttf', 'segoeui.ttf', 'seguisb.ttf'
im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im)
# cabecera con degradado
for x in range(W):
    t = x / W
    c = tuple(int(OSC[i] + (VERDE[i] - OSC[i]) * min(1, t * 1.4)) for i in range(3))
    d.line([(x, 0), (x, 390)], fill=c)
d.ellipse([W-330, -160, W+170, 340], fill=tuple(min(255, v+18) for v in VERDE))
def centro(y, txt, font, fill):
    w = d.textlength(txt, font=font); d.text(((W - w) / 2, y), txt, font=font, fill=fill)
centro(100, 'Brillo de Feria', f(B, 150), 'white')
centro(275, 'Productos de aseo de marca para tu casa', f(R, 58), (220, 245, 238))
centro(455, 'Escanea y haz tu pedido', f(B, 104), OSC)
centro(580, 'por WhatsApp', f(B, 104), CORAL)
# QR
qr = segno.make(URL, error='q')
n = qr.symbol_size(scale=1, border=0)[0]; s = 880 // n; qimg = Image.new('RGB', ((qr.symbol_size(scale=1, border=0)[0]) * s,) * 2, 'white')
qd = ImageDraw.Draw(qimg)
for y, row in enumerate(qr.matrix):
    for x, v in enumerate(row):
        if v: qd.rectangle([x*s, y*s, x*s+s-1, y*s+s-1], fill=OSC)
q = qimg.size[0]; bx0, by0 = (W - 1090) // 2, 745; bx1, by1 = bx0 + 1090, by0 + 1090
im.paste(qimg, ((W - q) // 2, by0 + (1090 - q) // 2))
d.rounded_rectangle([bx0, by0, bx1, by1], radius=60, outline=VERDE, width=14)
centro(1880, 'Apunta la cámara del celular al código', f(R, 54), GRIS)
# beneficios
d.rounded_rectangle([110, 1980, W-110, 2280], radius=55, fill=CLARO)
for i, t in enumerate(['Las marcas que conoces', 'Despacho a domicilio', 'Packs con descuento']):
    y = 2015 + i * 85; cx, cy = 240, y + 35
    d.ellipse([cx-24, cy-24, cx+24, cy+24], fill=VERDE)
    d.line([(cx-12, cy), (cx-3, cy+10), (cx+13, cy-10)], fill='white', width=7)
    d.text((295, y), t, font=f(B, 62), fill=OSC)
centro(2370, 'scott-diaz-urrea.github.io/carbon-lector/tienda-aseo', f(R, 40), GRIS)
im.save(out + '/cartel-puesto.png', dpi=(300, 300))
im.save(out + '/cartel-puesto.pdf', resolution=300)
qr.save(out + '/qr-tienda.png', scale=20, border=4, dark=OSC)
