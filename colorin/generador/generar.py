"""Generador de láminas para Colorín.

Dos formas de usarlo:

1) MANUAL (con tu cuenta de Gemini en el navegador, sin clave y sin costo)
     python generar.py prompts            -> crea prompts.txt con un prompt por lámina pendiente
   Pega cada prompt en gemini.google.com, descarga la imagen y guárdala en
     generador/entrada/<libro>/<nombre-de-la-lamina>.png   (el nombre aparece en prompts.txt)
   Luego:
     python generar.py procesar           -> limpia, revisa y agrega las láminas a los libros

2) AUTOMÁTICO (con una clave de API: Gemini/Imagen de Google AI Studio u OpenAI)
     python generar.py generar --libro tiernos --cantidad 3
   La clave se lee de generador/.env (GEMINI_API_KEY=... u OPENAI_API_KEY=...), que nunca se sube a git.

Otros:
     python generar.py estado             -> cuántas láminas hay y cuáles faltan por libro
     python generar.py generar --simular  -> prueba todo el flujo sin internet (usa láminas existentes)
     python generar.py procesar --solo-revisar archivo.png -> solo revisa una imagen
     python generar.py numerar <id>       -> pone los números de una lámina de colorear por números

Cada lámina pasa por la misma limpieza que el importador de la app (línea negra pura sobre
blanco) y por una revisión de zonas: si quedan muy pocas zonas pintables (líneas abiertas que
dejan escapar el balde), se marca para revisar y NO se agrega al libro.
"""
import argparse
import base64
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path

try:
    import numpy as np
    from PIL import Image
except ImportError:
    sys.exit('Faltan librerías. Instálalas con:  pip install pillow numpy')

for _f in (sys.stdout, sys.stderr):
    try:
        _f.reconfigure(encoding='utf-8')
    except Exception:
        pass

AQUI = Path(__file__).resolve().parent
APP = AQUI.parent
TEMAS = AQUI / 'temas.json'
CATALOGO = AQUI / 'catalogo.json'
CATALOGO_JS = APP / 'js' / 'catalogo.js'
SALIDA = APP / 'img' / 'laminas'
ENTRADA = AQUI / 'entrada'
REVISAR = AQUI / 'revisar'

MODELOS = {'gemini': 'imagen-4.0-generate-001', 'openai': 'gpt-image-1'}


# ---------------------------------------------------------------- utilidades
def slug(texto):
    t = unicodedata.normalize('NFD', texto.lower())
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    t = re.sub(r'^(un|una|unos|unas|el|la|los|las|dos)\s+', '', t)
    t = re.sub(r'[^a-z0-9]+', '-', t).strip('-')
    return t[:48].rstrip('-')


def titulo(tema):
    t = re.sub(r'^(un|una|unos|unas|el|la|los|las)\s+', '', tema.strip(), flags=re.I)
    t = t[0].upper() + t[1:]
    if len(t) > 34:
        t = t[:35].rsplit(' ', 1)[0]
        while True:
            n = re.sub(r'\s+(de|con|y|en|a|al|del|la|el|los|las|un|una|su|sus|sobre|entre|rodeado|rodeada|cerca|\w+ando|\w+iendo|\w+endo)$', '', t)
            if n == t:
                break
            t = n
    return t


def leer_env():
    env = AQUI / '.env'
    if env.exists():
        for linea in env.read_text(encoding='utf-8').splitlines():
            if '=' in linea and not linea.strip().startswith('#'):
                k, v = linea.split('=', 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"\''))


def cargar_temas():
    return json.loads(TEMAS.read_text(encoding='utf-8'))


def cargar_catalogo():
    if CATALOGO.exists():
        return json.loads(CATALOGO.read_text(encoding='utf-8'))
    return []


def guardar_catalogo(cat):
    cat.sort(key=lambda e: (e['book'], e['orden']))
    for e in cat:
        if e.get('tema'):
            e['title'] = titulo(e['tema'])
    CATALOGO.write_text(json.dumps(cat, ensure_ascii=False, indent=2), encoding='utf-8')
    lineas = ['/* ARCHIVO GENERADO por generador/generar.py: no editar a mano.',
              '   Láminas incluidas en los libros (además de las de books.js). */',
              'export const CATALOGO = [']
    for e in cat:
        lineas.append('  ' + json.dumps({'book': e['book'], 'id': e['id'], 'title': e['title'], 'image': e['image']}, ensure_ascii=False) + ',')
    lineas.append('];')
    CATALOGO_JS.write_text('\n'.join(lineas) + '\n', encoding='utf-8')


def pendientes(temas, cat, libros):
    hechos = {(e['book'], e['id']) for e in cat}
    out = []
    for libro in libros:
        for i, tema in enumerate(temas['libros'][libro]['temas']):
            if (libro, slug(tema)) not in hechos:
                out.append((libro, i, tema))
    return out


def prompt_de(temas, libro, tema):
    return 'Tema: ' + tema + '. ' + temas['estilo_base'] + ' ' + temas['libros'][libro]['estilo']


# ---------------------------------------------------------------- limpieza y revisión
def etiquetar(mask):
    """Componentes conexos (4 vecinos) de una máscara booleana. Devuelve (etiquetas, tamaños).
    Usa scipy si está instalado (rápido); si no, un recorrido simple en Python (más lento)."""
    try:
        from scipy import ndimage
        lab, n = ndimage.label(mask)
        return lab, np.bincount(lab.ravel(), minlength=n + 1) * np.r_[0, np.ones(n, dtype=np.int64)]
    except ImportError:
        pass
    h, w = mask.shape
    lab = np.zeros((h, w), dtype=np.int32)
    flat = mask.ravel()
    labf = lab.ravel()
    sizes = [0]
    n = 0
    idx = np.flatnonzero(flat)
    for p in idx:
        if labf[p]:
            continue
        n += 1
        pila = [p]
        labf[p] = n
        cnt = 0
        while pila:
            q = pila.pop()
            cnt += 1
            x = q % w
            for r, ok in ((q - 1, x > 0), (q + 1, x < w - 1), (q - w, q >= w), (q + w, q < h * w - w)):
                if ok and flat[r] and not labf[r]:
                    labf[r] = n
                    pila.append(r)
        sizes.append(cnt)
    return lab, np.array(sizes)


def limpiar(img, nivel=40, engrosar=True):
    """Imagen cualquiera -> línea negra pura sobre blanco (misma lógica que js/importer.js)."""
    img = img.convert('RGBA')
    fondo = Image.new('RGBA', img.size, (255, 255, 255, 255))
    fondo.alpha_composite(img)
    img = fondo.convert('RGB')
    lado = max(img.size)
    escala = 1600 / lado if lado > 1600 else (1000 / lado if lado < 1000 else 1)
    if escala != 1:
        img = img.resize((round(img.width * escala), round(img.height * escala)), Image.LANCZOS)
    a = np.asarray(img).astype(np.float32)
    lum = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    sat = a.max(axis=2) - a.min(axis=2)
    t = 205 - nivel * 0.9
    tinta = ((lum < t) & (sat < 70)) | (lum < t * 0.42)
    # quitar manchitas sueltas
    lab, sizes = etiquetar(tinta)
    minimo = max(5, round(tinta.size / 250000))
    tinta = tinta & (sizes[lab] > minimo)
    if engrosar:
        g = tinta.copy()
        g[1:, :] |= tinta[:-1, :]
        g[:-1, :] |= tinta[1:, :]
        g[:, 1:] |= tinta[:, :-1]
        g[:, :-1] |= tinta[:, 1:]
        tinta = g
    out = np.where(tinta, 20, 255).astype(np.uint8)
    return Image.fromarray(out, 'L')


def revisar(lamina):
    """Cuenta las zonas pintables. Pocas zonas = líneas abiertas que dejan escapar el balde."""
    a = np.asarray(lamina) > 128
    lab, sizes = etiquetar(a)
    total = a.size
    grandes = sizes[1:][sizes[1:] >= total * 0.0004]
    mayor = sizes[1:].max() / total if len(sizes) > 1 else 1
    tinta = 1 - a.mean()
    problemas = []
    if len(grandes) < 6:
        problemas.append('muy pocas zonas para pintar (%d): puede tener líneas abiertas' % len(grandes))
    if mayor > 0.85:
        problemas.append('una sola zona ocupa el %d%% de la hoja' % round(mayor * 100))
    if tinta > 0.45:
        problemas.append('demasiada tinta (%d%%): puede venir con fondo oscuro o relleno negro' % round(tinta * 100))
    return {'zonas': int(len(grandes)), 'mayor': round(float(mayor), 3), 'tinta': round(float(tinta), 3), 'problemas': problemas}


def agregar(cat, libro, orden, tema, img_original, nivel, forzar=False):
    lamina = limpiar(img_original, nivel)
    info = revisar(lamina)
    nombre = slug(tema)
    if info['problemas'] and not forzar:
        REVISAR.mkdir(parents=True, exist_ok=True)
        destino = REVISAR / (libro + '__' + nombre + '.png')
        lamina.save(destino, optimize=True)
        print('  !! %s: NO agregada, revisar %s' % (nombre, destino.relative_to(APP.parent)))
        for p in info['problemas']:
            print('     - ' + p)
        print('     (puedes regenerarla, o si se ve bien forzarla con: procesar --forzar)')
        return False
    carpeta = SALIDA / libro
    carpeta.mkdir(parents=True, exist_ok=True)
    lamina.save(carpeta / (nombre + '.png'), optimize=True)
    cat[:] = [e for e in cat if not (e['book'] == libro and e['id'] == nombre)]
    cat.append({'book': libro, 'id': nombre, 'title': titulo(tema), 'image': 'img/laminas/%s/%s.png' % (libro, nombre),
                'orden': orden, 'tema': tema, 'zonas': info['zonas']})
    print('  ok %s  (%d zonas)' % (nombre, info['zonas']))
    if libro == 'numeros':
        print('     falta ponerle los números:  python generar.py numerar ' + nombre)
    return True


# ---------------------------------------------------------------- proveedores de imágenes
def _post(url, body, headers):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=dict(headers, **{'Content-Type': 'application/json'}))
    for intento in range(4):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            detalle = e.read().decode(errors='replace')[:600]
            if e.code in (429, 500, 502, 503) and intento < 3:
                espera = 15 * (intento + 1)
                print('     el servicio pidió esperar (%d), reintento en %ds...' % (e.code, espera))
                time.sleep(espera)
                continue
            raise RuntimeError('Error %d del servicio: %s' % (e.code, detalle))
    raise RuntimeError('El servicio no respondió')


def generar_gemini(prompt, modelo):
    clave = os.environ.get('GEMINI_API_KEY') or os.environ.get('GOOGLE_API_KEY')
    if not clave:
        sys.exit('Falta GEMINI_API_KEY en generador/.env (créala gratis en https://aistudio.google.com/apikey con tu cuenta de Google).')
    base = 'https://generativelanguage.googleapis.com/v1beta/models/' + modelo
    head = {'x-goog-api-key': clave}
    if modelo.startswith('imagen'):
        r = _post(base + ':predict', {'instances': [{'prompt': prompt}], 'parameters': {'sampleCount': 1, 'aspectRatio': '1:1'}}, head)
        datos = r['predictions'][0]['bytesBase64Encoded']
    else:  # modelos "gemini-*-image": generateContent con salida de imagen
        r = _post(base + ':generateContent', {'contents': [{'parts': [{'text': prompt}]}],
                                              'generationConfig': {'responseModalities': ['IMAGE', 'TEXT']}}, head)
        partes = r['candidates'][0]['content']['parts']
        datos = next(p['inlineData']['data'] for p in partes if 'inlineData' in p)
    return base64.b64decode(datos)


def generar_openai(prompt, modelo):
    clave = os.environ.get('OPENAI_API_KEY')
    if not clave:
        sys.exit('Falta OPENAI_API_KEY en generador/.env')
    r = _post('https://api.openai.com/v1/images/generations', {'model': modelo, 'prompt': prompt, 'size': '1024x1024', 'n': 1},
              {'Authorization': 'Bearer ' + clave})
    return base64.b64decode(r['data'][0]['b64_json'])


_sim = []


def generar_simulado(prompt, modelo):
    """Sin internet: devuelve una lámina existente con un poco de color y ruido encima,
    para probar la limpieza, la revisión y el catálogo de punta a punta."""
    if not _sim:
        _sim.extend(sorted((APP / 'img').glob('*.png')))
    src = Image.open(_sim[len(prompt) % len(_sim)]).convert('RGB')
    a = np.asarray(src).astype(np.int16)
    claro = a.mean(axis=2) > 200
    a[claro] = (a[claro] * np.array([1.0, 0.85, 0.75])).astype(np.int16)  # relleno de color
    a += np.random.randint(-25, 25, a.shape).astype(np.int16)              # ruido tipo JPG
    from io import BytesIO
    buf = BytesIO()
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(buf, 'JPEG', quality=70)
    return buf.getvalue()


# ---------------------------------------------------------------- comandos
def elegir_libros(temas, arg):
    todos = list(temas['libros'].keys())
    if not arg or arg == ['todos']:
        return todos
    for l in arg:
        if l not in todos:
            sys.exit('Libro desconocido: %s. Opciones: %s' % (l, ', '.join(todos)))
    return arg


def cmd_estado(a):
    temas, cat = cargar_temas(), cargar_catalogo()
    for libro in temas['libros']:
        hechos = [e for e in cat if e['book'] == libro]
        falta = [t for (_, _, t) in pendientes(temas, cat, [libro])]
        print('%-10s %2d listas, %2d por hacer' % (libro, len(hechos), len(falta)))
        for t in falta:
            print('             - ' + t)


def cmd_prompts(a):
    temas, cat = cargar_temas(), cargar_catalogo()
    lista = pendientes(temas, cat, elegir_libros(temas, a.libro))
    if not lista:
        print('No hay láminas pendientes.')
        return
    out = ['PROMPTS PARA GEMINI (o cualquier generador de imágenes)', '',
           'Pega un prompt, descarga la imagen y guárdala con el NOMBRE indicado dentro de',
           'generador/entrada/<libro>/   (PNG o JPG). Luego ejecuta:  python generar.py procesar', '']
    for libro, _, tema in lista:
        (ENTRADA / libro).mkdir(parents=True, exist_ok=True)
        out += ['=' * 70, 'LIBRO: %s   NOMBRE: %s.png' % (libro, slug(tema)), '-' * 70, prompt_de(temas, libro, tema), '']
    (AQUI / 'prompts.txt').write_text('\n'.join(out), encoding='utf-8')
    print('Listo: %d prompts en %s' % (len(lista), (AQUI / 'prompts.txt').relative_to(APP.parent)))
    print('Las carpetas para dejar las imágenes ya están creadas en generador/entrada/<libro>/')


def cmd_procesar(a):
    temas, cat = cargar_temas(), cargar_catalogo()
    if a.solo_revisar:
        lam = limpiar(Image.open(a.solo_revisar), a.nivel)
        print(json.dumps(revisar(lam), ensure_ascii=False, indent=2))
        return
    temas_por_slug = {(l, slug(t)): (i, t) for l in temas['libros'] for i, t in enumerate(temas['libros'][l]['temas'])}
    n = 0
    archivos = [f for f in sorted(ENTRADA.glob('*/*')) if f.is_file() and not f.parent.name.startswith('_')]
    if not archivos:
        print('No encontré imágenes en generador/entrada/<libro>/. Guarda ahí las imágenes descargadas.')
        return
    for archivo in archivos:
        libro, nombre = archivo.parent.name, slug(archivo.stem.replace('-', ' '))
        if libro not in temas['libros']:
            print('  ?? carpeta de libro desconocida: ' + libro)
            continue
        try:
            img = Image.open(archivo)
            img.load()
        except Exception:
            print('  ?? %s/%s no es una imagen que se pueda leer, la salto' % (libro, archivo.name))
            continue
        if (libro, nombre) in temas_por_slug:
            orden, tema = temas_por_slug[(libro, nombre)]
        else:
            orden, tema = 999, re.sub(r'[-_]+', ' ', archivo.stem).strip()
            print('  aviso: "%s" no coincide con ningún tema de prompts.txt; se usará ese nombre como título.' % archivo.name)
            print('         Renómbrala con el NOMBRE que aparece en prompts.txt para que quede con su título.')
        print('%s / %s' % (libro, archivo.name))
        ok = agregar(cat, libro, orden, tema, img, a.nivel, a.forzar)
        if ok:
            n += 1
            hecho = ENTRADA / '_procesadas' / libro
            hecho.mkdir(parents=True, exist_ok=True)
            archivo.replace(hecho / archivo.name)
    guardar_catalogo(cat)
    print('\n%d lámina(s) agregada(s). Recarga la app para verlas.' % n)


def cmd_generar(a):
    leer_env()
    temas, cat = cargar_temas(), cargar_catalogo()
    proveedor = 'simulado' if a.simular else a.proveedor
    modelo = a.modelo or MODELOS.get(proveedor, '-')
    fn = {'gemini': generar_gemini, 'openai': generar_openai, 'simulado': generar_simulado}[proveedor]
    libros = elegir_libros(temas, a.libro)
    lista = pendientes(temas, cat, libros)
    if a.cantidad:
        cuenta, filtrada = {}, []
        for x in lista:
            if cuenta.get(x[0], 0) < a.cantidad:
                cuenta[x[0]] = cuenta.get(x[0], 0) + 1
                filtrada.append(x)
        lista = filtrada
    if not lista:
        print('No hay láminas pendientes para esos libros.')
        return
    print('Generando %d lámina(s) con %s (%s)...' % (len(lista), proveedor, modelo))
    hechas = 0
    for libro, orden, tema in lista:
        print('%s: %s' % (libro, tema))
        try:
            datos = fn(prompt_de(temas, libro, tema), modelo)
        except RuntimeError as e:
            print('  xx ' + str(e))
            if 'not found' in str(e).lower() or '404' in str(e):
                print('     El modelo "%s" no existe para tu cuenta. Prueba otro con --modelo.' % modelo)
                break
            continue
        crudo = AQUI / 'originales' / libro
        crudo.mkdir(parents=True, exist_ok=True)
        (crudo / (slug(tema) + '.png')).write_bytes(datos)
        from io import BytesIO
        if agregar(cat, libro, orden, tema, Image.open(BytesIO(datos)), a.nivel):
            hechas += 1
        guardar_catalogo(cat)
        time.sleep(1)
    print('\n%d de %d lámina(s) agregada(s). Recarga la app para verlas.' % (hechas, len(lista)))


# ---------------------------------------------------------------- numerar (colorear por números)
NUMERAR = AQUI / 'numerar'
CLAVE = {1: '#FFD600', 2: '#4FC3F7', 3: '#F48FB1', 4: '#FB8C00', 5: '#66BB6A',
         6: '#8D6E63', 7: '#AB47BC', 8: '#E53935', 9: '#3949AB', 10: '#B0BEC5'}  # = NUMBER_KEY de js/books.js


def _fuente(px):
    from PIL import ImageFont
    for f in ('arialbd.ttf', 'DejaVuSans-Bold.ttf', 'Arial Bold.ttf'):
        try:
            return ImageFont.truetype(f, px)
        except OSError:
            pass
    return ImageFont.load_default()


def _distancia(libre):
    """Distancia de cada píxel libre a la línea más cercana (el borde de la hoja cuenta como línea)."""
    try:
        from scipy import ndimage
        return ndimage.distance_transform_edt(np.pad(libre, 1))[1:-1, 1:-1]
    except ImportError:
        sys.exit('numerar necesita scipy:  pip install scipy')


def cmd_numerar(a):
    """Pone los números de una lámina de colorear por números, a partir de un mapa zona -> número.
    1ª vez: crea numerar/<id>_zonas.png (cada zona con su id) y numerar/<id>.json para llenar.
    Con el mapa lleno: crea numerar/<id>_vista.png (pintada con la clave, en magenta lo que falta)
    y publica la lámina con los números en img/laminas/numeros/<id>.png."""
    from PIL import ImageDraw
    NUMERAR.mkdir(exist_ok=True)
    publicada = SALIDA / 'numeros' / (a.id + '.png')
    base = NUMERAR / (a.id + '_base.png')
    if not base.exists():
        if not publicada.exists():
            sys.exit('No existe %s (primero agrégala con procesar).' % publicada.relative_to(APP.parent))
        Image.open(publicada).convert('L').save(base)       # la versión sin números queda guardada
    g = np.asarray(Image.open(base).convert('L'))
    libre = g >= 128
    lab, tam = etiquetar(libre)
    dist = _distancia(libre)
    mapa_f = NUMERAR / (a.id + '.json')
    mapa = json.loads(mapa_f.read_text(encoding='utf-8')) if mapa_f.exists() else {}
    zonas = {int(k): int(v) for k, v in mapa.get('zonas', {}).items()}
    sin = set(int(x) for x in mapa.get('sin_numero', []))
    minimo = mapa.get('minimo', 60)

    def punto(z, dd=None):
        ys, xs = np.nonzero(lab == z)
        d = dist[ys, xs] if dd is None else dd
        i = int(np.argmax(d))
        return ys, xs, d, i

    if not zonas:
        im = Image.open(base).convert('RGB')
        dr = ImageDraw.Draw(im)
        f = _fuente(14)
        for z in range(1, len(tam)):
            if tam[z] < minimo:
                continue
            ys, xs, d, i = punto(z)
            dr.text((xs[i] - 7, ys[i] - 7), str(z), fill=(220, 0, 0), font=f)
        im.save(NUMERAR / (a.id + '_zonas.png'))
        if not mapa_f.exists():
            mapa_f.write_text(json.dumps({'zonas': {}, 'sin_numero': [], 'minimo': minimo}, indent=1), encoding='utf-8')
        print('Mira numerar/%s_zonas.png y llena numerar/%s.json:' % (a.id, a.id))
        print('  "zonas": {"<id de zona>": <número 1-10>, ...}   "sin_numero": [ids que quedan en blanco]')
        print('Clave: 1 amarillo, 2 celeste, 3 rosado, 4 naranjo, 5 verde, 6 café, 7 morado, 8 rojo, 9 azul, 10 gris')
        return

    # vista previa pintada con la clave
    rgb = np.stack([g] * 3, -1).copy()
    faltan = []
    for z in range(1, len(tam)):
        m = lab == z
        if z in zonas:
            c = CLAVE[zonas[z]]
            rgb[m] = [int(c[i:i + 2], 16) for i in (1, 3, 5)]
        elif z not in sin and tam[z] >= minimo:
            rgb[m] = (255, 0, 255)
            faltan.append(z)
    rgb[~libre] = 0
    Image.fromarray(rgb.astype(np.uint8)).save(NUMERAR / (a.id + '_vista.png'))
    if faltan and not a.forzar:
        print('Faltan %d zona(s) sin número ni "sin_numero" (en magenta en numerar/%s_vista.png): %s'
              % (len(faltan), a.id, faltan))
        print('Agrégalas al mapa, o publica igual con --forzar.')
        return

    # lámina final: el número en el punto más lejano de la línea; zonas grandes llevan 2-3
    out = Image.open(base).convert('L')
    dr = ImageDraw.Draw(out)
    chicas = []
    for z, n in zonas.items():
        if z >= len(tam):
            continue
        ys, xs, d, i = punto(z)
        d = d.copy()
        veces = 3 if tam[z] > 60000 else (2 if tam[z] > 25000 else 1)
        for q in range(veces):
            i = int(np.argmax(d))
            y, x, r = ys[i], xs[i], d[i]
            if q and r < 30:
                break
            px = int(min(34, r * 1.25))
            if px < 11:
                chicas.append(z)
                break
            f = _fuente(px)
            bb = dr.textbbox((0, 0), str(n), font=f)
            dr.text((x - (bb[0] + bb[2]) / 2, y - (bb[1] + bb[3]) / 2), str(n), fill=0, font=f)
            d[(ys - y) ** 2 + (xs - x) ** 2 < 260 ** 2] = 0
    out.save(publicada, optimize=True)
    print('Publicada %s (vista previa: numerar/%s_vista.png).' % (publicada.relative_to(APP.parent), a.id))
    if chicas:
        print('Zonas demasiado chicas para escribir el número (se pintan libres): %s' % chicas)


def main():
    ap = argparse.ArgumentParser(description='Generador de láminas para Colorín')
    sub = ap.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('estado', help='Láminas listas y pendientes por libro')
    s.set_defaults(fn=cmd_estado)
    s = sub.add_parser('prompts', help='Crea prompts.txt para generar a mano en Gemini')
    s.add_argument('--libro', nargs='*')
    s.set_defaults(fn=cmd_prompts)
    s = sub.add_parser('procesar', help='Agrega a los libros las imágenes de generador/entrada/<libro>/')
    s.add_argument('--nivel', type=int, default=40, help='Limpieza 0-100 (más alto = más limpio, menos líneas)')
    s.add_argument('--forzar', action='store_true', help='Agregar aunque la revisión encuentre problemas')
    s.add_argument('--solo-revisar', help='Solo revisa una imagen y muestra el resultado')
    s.set_defaults(fn=cmd_procesar)
    s = sub.add_parser('generar', help='Genera automáticamente con una API de imágenes')
    s.add_argument('--libro', nargs='*')
    s.add_argument('--cantidad', type=int, default=0, help='Máximo de láminas nuevas por libro')
    s.add_argument('--proveedor', choices=['gemini', 'openai'], default='gemini')
    s.add_argument('--modelo', help='Modelo de imágenes (por defecto: %s)' % ', '.join('%s=%s' % kv for kv in MODELOS.items()))
    s.add_argument('--nivel', type=int, default=40)
    s.add_argument('--simular', action='store_true', help='Probar sin internet')
    s.set_defaults(fn=cmd_generar)
    s = sub.add_parser('numerar', help='Pone los números de una lámina de colorear por números')
    s.add_argument('id', help='Nombre de la lámina (sin .png), p. ej. pez-tropical-con-escamas-grandes')
    s.add_argument('--forzar', action='store_true', help='Publicar aunque falten zonas por asignar')
    s.set_defaults(fn=cmd_numerar)
    a = ap.parse_args()
    a.fn(a)


if __name__ == '__main__':
    main()
