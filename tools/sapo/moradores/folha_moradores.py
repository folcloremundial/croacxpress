# Folha de aprovação dos moradores: base CC-BY convertida para o estilo picoCAD (paleta PICO-8, 2 tons por face + xadrez)
import sys, io, numpy as np
sys.path.insert(0, '/home/claude/sapo-tools')
from pico import GLB, render, para_rgb, PICO8, SOMBRA, rgb
from PIL import Image, ImageDraw

P8 = np.array([rgb(i) for i in range(16)], float)
def lin2srgb(c): c = np.clip(c, 0, 1); return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
def perto(c):  # cor RGB 0-255 → índice PICO-8 mais próximo (peso perceptual simples)
    d = ((P8 - c) ** 2 * np.array([0.3, 0.59, 0.11])).sum(1); return int(d.argmin())

def carregar(path, nome_arq):
    g = GLB(path); tris, mats = g.malha(); j = g.j
    # cor por triângulo: textura no centro UV do triângulo × baseColorFactor
    tex = {}
    for mi, m in enumerate(j.get('materials', [])):
        pbr = m.get('pbrMetallicRoughness', {}); f = np.array(pbr.get('baseColorFactor', [1, 1, 1, 1])[:3])
        im = None
        if 'baseColorTexture' in pbr:
            src = j['textures'][pbr['baseColorTexture']['index']]['source']; bv = j['bufferViews'][j['images'][src]['bufferView']]
            im = np.asarray(Image.open(io.BytesIO(g.bin[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB'), float) / 255
        tex[mi] = (f, im)
    uvs = []
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        for p in j['meshes'][nd['mesh']]['primitives']:
            idx = g.acc(p['indices'])[:, 0] if 'indices' in p else np.arange(j['accessors'][p['attributes']['POSITION']]['count'])
            if 'TEXCOORD_0' in p['attributes']: uvs.append(g.acc(p['attributes']['TEXCOORD_0']).astype(float)[idx].reshape(-1, 3, 2))
            else: uvs.append(np.zeros((len(idx) // 3, 3, 2)))
    uv = np.concatenate(uvs).mean(1)
    cores = []; cs = []
    for k in range(len(tris)):
        f, im = tex.get(int(mats[k]), (np.ones(3), None))
        if im is not None:
            h, w, _ = im.shape; u, v = uv[k] % 1.0
            c = im[min(int(v * h), h - 1), min(int(u * w), w - 1)] * f
        else: c = lin2srgb(f)
        cs.append(c * 255)
    cs = np.array(cs); L = cs @ np.array([0.3, 0.59, 0.11]); rank = L.argsort().argsort() / max(1, len(L) - 1)
    for k in range(len(tris)):
        luz, som = PALETA[nome_arq](cs[k], L[k], rank[k], int(mats[k]))
        cores.append((luz, som, 'normal'))
    # chão em y = 0, centro em x/z = 0
    lo, hi = tris.reshape(-1, 3).min(0), tris.reshape(-1, 3).max(0)
    tris = tris - np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2])
    return tris, cores, hi - lo

# paletas aconchegantes no PICO-8: a textura da base só diz onde é claro e escuro; a cor vem da paleta do bicho
def faixa(r, lista):  # posição (0–1) no ranking de claridade → par (luz, sombra)
    return lista[min(int(r * len(lista)), len(lista) - 1)]
PALETA = {
    'tatu': lambda c, L, r, m: faixa(r, [(4, 2), (4, 2), (9, 4), (15, 9)]),
    'tartaruga': lambda c, L, r, m: (10, 9) if L > 180 else faixa(r, [(3, 1), (3, 1), (11, 3), (11, 3)]),
    'coruja': lambda c, L, r, m: (0, 0) if L < 55 else ((15, 9) if c[0] > c[2] + 25 else faixa(r, [(4, 2), (4, 2), (9, 4), (9, 4)])),
    'grilo': lambda c, L, r, m: ((11, 3) if c[1] > c[0] else (4, 2)) if L < 170 else (10, 11),
    'lesma': lambda c, L, r, m: {0: (9, 4), 1: (15, 14), 2: (0, 0), 3: (4, 2)}.get(m, (7, 6)),
}
GIRO = {'lesma': -1.5708}
NOMES = [('tatu', 'SEU TATU'), ('tartaruga', 'DONA TARTARUGA'), ('coruja', 'DONA CORUJA'), ('grilo', 'OS GRILOS'), ('lesma', 'DONA LESMA')]
VISTAS = [('frente', 0.0, 0.15), ('3/4', 0.75, 0.25), ('lado', 1.5708, 0.12), ('costas', 3.1416, 0.2)]
E = 3; T = 128 * E
folha = Image.new('RGB', (T * 4 + 20, (T + 30) * len(NOMES) + 10), rgb(1)); d = ImageDraw.Draw(folha)
for r, (arq, nome) in enumerate(NOMES):
    tris, cores, tam = carregar(f'/home/claude/moradores-base/{arq}.glb', arq)
    print(arq, 'tamanho', np.round(tam, 2), 'tris', len(tris))
    y0 = r * (T + 30) + 10
    d.text((10, y0), nome, fill=rgb(7))
    for c, (rot, ry, el) in enumerate(VISTAS):
        img, _, _ = render(tris, cores, tam=128, rotY=ry + GIRO.get(arq, 0), elev=el, fov=26)
        folha.paste(para_rgb(img, E, fundo=1), (10 + c * T, y0 + 16))
        d.text((14 + c * T, y0 + 20), rot, fill=rgb(6))
folha.save('/home/claude/moradores/folha_v4.png')
