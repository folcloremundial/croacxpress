# Folha de aprovação: móveis da casa do sapo e comidas da cozinha (insetos que o sapo pega com a língua viram
# comida de verdade: torta, sopa, frito, assado, doce). Estilo picoCAD (128 px, 2 tons por face + xadrez, só
# PICO-8) com textura pintada por pixel como na segunda folha dos moradores (veio de madeira, pintinhas, trama,
# xadrez de toalha, placas). Rodar: python3 tools/sapo/casa/folha_casa.py  →  tools/sapo/casa/folha-casa.png
import os, sys, numpy as np
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from pico_casa import render, rgb

# ── geometria ──
def rot(ax, a):
    c, s = np.cos(a), np.sin(a)
    return {'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), 'y': np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]), 'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])}[ax]
def caixa(c, s, R=np.eye(3)):
    v = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]) * np.array(s) / 2
    v = v @ R.T + np.array(c)
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return np.array([[v[a], v[b], v[cc]] for a, b, cc, d in f] + [[v[a], v[cc], v[d]] for a, b, cc, d in f])
def cil(c, r, h, n=10, r2=None, R=np.eye(3), tampa=True, a0=0.0, arco=2 * np.pi):
    """cilindro (ou tronco de cone com r2) de pé em c (base), altura h"""
    r2 = r if r2 is None else r2; t = []
    for k in range(n):
        a, b = a0 + arco * k / n, a0 + arco * (k + 1) / n
        p = lambda ang, rr, y: np.array([np.cos(ang) * rr, y, np.sin(ang) * rr])
        A, B, C, D = p(a, r, 0), p(b, r, 0), p(b, r2, h), p(a, r2, h)
        t += [[A, B, C], [A, C, D]]
        if tampa: t += [[np.zeros(3), B, A], [np.array([0, h, 0]), D, C]]
    return np.array(t) @ R.T + np.array(c)
def esfera(c, r, nu=10, nv=6, esc=(1, 1, 1), meia=False, R=np.eye(3)):
    t = []
    for i in range(nv):
        a0 = (np.pi * i / nv - np.pi / 2) if not meia else np.pi / 2 * i / nv
        a1 = (np.pi * (i + 1) / nv - np.pi / 2) if not meia else np.pi / 2 * (i + 1) / nv
        for j in range(nu):
            b0, b1 = 2 * np.pi * j / nu, 2 * np.pi * (j + 1) / nu
            p = lambda a, b: r * np.array(esc) * np.array([np.cos(a) * np.cos(b), np.sin(a), np.cos(a) * np.sin(b)])
            t += [[p(a0, b0), p(a1, b0), p(a1, b1)], [p(a0, b0), p(a1, b1), p(a0, b1)]]
    return np.array(t) @ R.T + np.array(c)
def anel(c, r, esp, n=12, R=np.eye(3)):
    """argola deitada (no plano xz)"""
    t = []
    for k in range(n):
        a = 2 * np.pi * (k + 0.5) / n
        t.append(caixa(np.array([np.cos(a) * r, 0, np.sin(a) * r]), (2 * np.pi * r / n * 1.08, esp, esp), rot('y', -a + np.pi / 2)))
    return np.concatenate(t) @ R.T + np.array(c)

# ── texturas pintadas por pixel (campo < 1 → cor alternativa) ──
def frac(x): return x - np.floor(x)
def listras(eixo, freq, larg, onda=0.0):
    return lambda P: np.abs(frac((P[..., eixo] + onda * np.sin(P[..., (eixo + 2) % 3] * 7 + P[..., (eixo + 1) % 3] * 5)) * freq) - 0.5) / larg
def veio(eixo, freq=9, larg=0.07): return listras(eixo, freq, larg, onda=0.04)
def pintas(passo, raio_, sem=0, dens=0.45):
    def f(P):
        g = np.floor(P / passo); h = frac(np.sin((g * np.array([12.9898, 78.233, 37.719])).sum(-1) + sem) * 43758.5453)
        cen = (g + 0.25 + 0.5 * h[..., None]) * passo
        return np.linalg.norm(P - cen, axis=-1) / raio_ * np.where(h > dens, 1, 9)
    return f
def xadrez(p): return lambda P: np.where(((np.floor(P[..., 0] / p) + np.floor(P[..., 2] / p) + np.floor(P[..., 1] / p)) % 2) == 0, 0.0, 9.0)
def aneis(cx, cz, freq, larg): return lambda P: np.abs(frac(np.hypot(P[..., 0] - cx, P[..., 2] - cz) * freq) - 0.5) / larg
def trama(p): return lambda P: np.minimum(np.abs(frac(P[..., 0] / p) - 0.5), np.abs(frac(P[..., 2] / p) - 0.5)) / 0.09
def raios(cx, cz, n, larg): return lambda P: np.abs(frac(np.arctan2(P[..., 2] - cz, P[..., 0] - cx) / (2 * np.pi) * n) - 0.5) / larg
def junto(*fs): return lambda P: np.minimum.reduce([f(P) for f in fs])

class Obj:
    def __init__(s): s.t, s.c, s.px = [], [], []
    def add(s, tris, luz, som, alt=None, padrao=None, tipo='normal'):
        s.t.append(tris); cor = [luz, som, tipo]
        if alt: cor += [alt, padrao]
        s.c += [cor] * len(tris); return s
    def brilho(s, p, c=7): s.px.append((np.array(p, float), c)); return s
    def pronto(s): return np.concatenate(s.t), s.c

# madeira: (luz, sombra) e veio (alternativa)
MAD = (4, 2); VEIO = (9, 4); MAD_CLARA = (15, 9)

# ═════════ MÓVEIS ═════════
def cama():
    o = Obj()
    for x in (-1.05, 1.05):
        o.add(caixa((x, 0.55, -1.55), (0.2, 1.1, 0.2)), *MAD, VEIO, veio(1)); o.add(caixa((x, 0.35, 1.55), (0.2, 0.7, 0.2)), *MAD, VEIO, veio(1))
        o.add(esfera((x, 1.15, -1.55), 0.15, 6, 3), 9, 4)
    o.add(caixa((0, 0.75, -1.55), (2.1, 0.6, 0.12)), *MAD, VEIO, veio(0, 6))
    o.add(caixa((0, 0.3, 0), (2.2, 0.25, 3.1)), *MAD, VEIO, veio(2, 5))
    # colchão de vitória-régia (verde, com veias em raio) e lençol cor-de-rosa de pintinhas
    o.add(cil((0, 0.42, 0), 1.25, 0.16, 14, R=rot('y', 0.3)) * np.array([0.88, 1, 1.25]) + np.array([0, 0, 0]), 11, 3, (3, 1), raios(0, 0, 9, 0.06))
    o.add(caixa((0, 0.67, 0.55), (2.0, 0.12, 1.9)), 14, 2, (7, 15), pintas(0.25, 0.07, 3))
    o.add(caixa((0, 0.71, -0.35), (2.0, 0.1, 0.25)), 7, 6)
    o.add(esfera((-0.45, 0.78, -1.05), 0.5, 8, 4, (1, 0.35, 0.6)), 7, 6, (12, 13), listras(0, 6, 0.08))
    o.add(esfera((0.5, 0.78, -1.05), 0.5, 8, 4, (1, 0.35, 0.6)), 7, 6, (12, 13), listras(0, 6, 0.08))
    return o
def poltrona():
    o = Obj()
    o.add(cil((0, 0, 0), 0.55, 0.7, 8, 0.45), 15, 9, (7, 15), listras(1, 9, 0.06))   # pé de cogumelo
    o.add(cil((0, 0.7, 0), 1.25, 0.35, 12, 1.15), 8, 2, (7, 14), pintas(0.38, 0.12, 1, 0.3))   # assento: chapéu vermelho de pintas brancas
    o.add(esfera((0, 0.98, 0), 1.08, 12, 3, (1, 0.25, 1), meia=True), 15, 9, (9, 4), raios(0, 0, 16, 0.08))   # lamelas
    enc = esfera((0, 1.0, 0.55), 1.15, 12, 4, (1, 1.05, 0.5), meia=True, R=rot('x', -1.25))
    o.add(enc, 8, 2, (7, 14), pintas(0.38, 0.12, 4, 0.3))
    o.add(esfera((0, 1.18, -0.2), 0.62, 8, 3, (1, 0.3, 0.8)), 12, 1, (7, 6), xadrez(0.22))   # almofada xadrez
    return o
def mesa():
    o = Obj()
    o.add(cil((0, 0, 0), 1.0, 1.15, 12, 0.9), *MAD, (5, 0), veio(1, 4, 0.06))          # casca
    o.add(cil((0, 1.15, 0), 0.92, 0.06, 12), 15, 9, (9, 4), aneis(0, 0, 3.2, 0.09))     # anéis do tronco
    for k in range(5):
        a = k * 1.256; o.add(cil((np.cos(a) * 0.85, 0, np.sin(a) * 0.85), 0.2, 0.25, 5, 0.05), *MAD)   # raízes
    o.add(cil((0.3, 1.21, 0.15), 0.32, 0.05, 10), 7, 6, (12, 1), aneis(0.3, 0.15, 9, 0.12))   # prato
    o.add(cil((-0.35, 1.21, -0.2), 0.14, 0.32, 8), 12, 1, (7, 6), listras(1, 14, 0.1))   # copo
    o.add(esfera((0.3, 1.33, 0.15), 0.12, 6, 3), 8, 2)                                # amora
    return o
def banco():
    o = Obj()
    o.add(cil((0, 0, 0), 0.55, 0.75, 10, 0.5), *MAD, (5, 0), veio(1, 4, 0.06))
    o.add(cil((0, 0.75, 0), 0.52, 0.05, 10), 15, 9, (9, 4), aneis(0, 0, 4.5, 0.1))
    o.add(cil((0, 0.8, 0), 0.47, 0.1, 10), 14, 2, (7, 15), pintas(0.16, 0.05, 2))     # almofadinha
    return o
def fogao():
    o = Obj()
    o.add(caixa((0, 0.75, 0), (2.0, 1.5, 1.2)), 13, 5, (6, 13), listras(1, 3.2, 0.05))   # tijolinhos (linhas)
    o.add(caixa((0, 1.53, 0), (2.1, 0.08, 1.3)), 5, 0)
    o.add(caixa((-0.45, 0.55, 0.61), (0.75, 0.55, 0.04)), 0, 0)
    o.add(caixa((-0.45, 0.52, 0.63), (0.55, 0.32, 0.02)), 9, 8, (10, 9), pintas(0.1, 0.05, 6, 0.2), tipo='chapado')   # fogo na portinha
    o.add(caixa((0.5, 0.55, 0.61), (0.6, 0.55, 0.04)), 5, 0, (6, 5), listras(1, 12, 0.12))
    for x in (-0.5, 0.45): o.add(anel((x, 1.6, 0), 0.25, 0.06, 10), 0, 0)
    o.add(cil((-0.5, 1.6, 0), 0.32, 0.4, 10, 0.3), 6, 5, (12, 13), listras(1, 10, 0.1))   # panela
    o.add(cil((-0.5, 2.0, 0), 0.34, 0.05, 10), 5, 0); o.add(esfera((-0.5, 2.08, 0), 0.06, 4, 2), 9, 4)
    o.add(cil((0.75, 1.55, -0.35), 0.16, 1.7, 8), 5, 0, (6, 5), listras(1, 4, 0.06))      # chaminé
    o.add(cil((0.75, 3.25, -0.35), 0.22, 0.12, 8), 0, 0)
    return o
def armario():
    o = Obj()
    o.add(caixa((0, 0.9, 0), (1.7, 1.8, 0.8)), *MAD, VEIO, veio(1))
    o.add(caixa((-0.41, 0.95, 0.41), (0.78, 1.5, 0.04)), *MAD_CLARA, VEIO, veio(1, 11))
    o.add(caixa((0.41, 0.95, 0.41), (0.78, 1.5, 0.04)), *MAD_CLARA, VEIO, veio(1, 11))
    for x in (-0.12, 0.12): o.add(esfera((x, 0.95, 0.46), 0.06, 5, 3), 10, 9)
    for x in (-0.41, 0.41): o.add(esfera((x, 1.3, 0.44), 0.16, 6, 2, (1, 1, 0.2)), 14, 2)   # florzinhas na porta
    o.add(caixa((0, 1.83, 0), (1.85, 0.08, 0.9)), *MAD)
    for i, (x, cor) in enumerate([(-0.55, (10, 9)), (-0.05, (8, 2)), (0.5, (11, 3))]):   # potes de mel, geleia, picles
        o.add(cil((x, 1.87, 0), 0.2, 0.42, 8), 7, 6, cor, listras(1, 2.2, 0.35)); o.add(cil((x, 2.29, 0), 0.22, 0.08, 8), 8 if i != 1 else 12, 2, (7, 6), xadrez(0.08))
    return o
def estante():
    o = Obj()
    for x in (-0.95, 0.95): o.add(caixa((x, 1.25, 0), (0.12, 2.5, 0.6)), *MAD, VEIO, veio(1))
    for y in (0.05, 0.85, 1.65, 2.45): o.add(caixa((0, y, 0), (2.0, 0.1, 0.6)), *MAD, VEIO, veio(0, 5))
    o.add(caixa((0, 1.25, -0.28), (1.8, 2.45, 0.04)), 2, 1)
    cores = [(8, 2), (12, 1), (11, 3), (10, 9), (14, 2), (9, 4), (13, 5)]
    rng = np.random.default_rng(5)
    for y in (0.1, 0.9, 1.7):
        x = -0.85
        while x < 0.75:
            w = 0.12 + rng.random() * 0.1; h = 0.5 + rng.random() * 0.22; c = cores[rng.integers(len(cores))]
            o.add(caixa((x + w / 2, y + h / 2, 0.02), (w, h, 0.45)), *c, (7, 15), listras(1, 7, 0.06)); x += w + 0.015
    o.add(cil((0.62, 0.9, 0.05), 0.14, 0.3, 8, 0.18), 9, 4); o.add(esfera((0.62, 1.32, 0.05), 0.22, 6, 3), 11, 3, (3, 1), pintas(0.07, 0.03, 2))
    return o
def luminaria():
    o = Obj()
    o.add(cil((0, 0, 0), 0.4, 0.12, 10), *MAD, VEIO, aneis(0, 0, 5, 0.12))
    o.add(cil((0, 0.12, 0), 0.07, 1.6, 6), 15, 9, (9, 4), listras(1, 7, 0.08))
    o.add(esfera((0, 1.7, 0), 0.7, 12, 4, (1, 0.6, 1), meia=True), 10, 9, (7, 10), pintas(0.22, 0.08, 8, 0.25), tipo='claro')   # chapéu que brilha
    o.add(esfera((0, 1.72, 0), 0.62, 12, 1, (1, 0.12, 1), meia=True, R=rot('x', np.pi)), 9, 4, tipo='chapado')
    for k in range(6): a = k * 1.05; o.brilho((np.cos(a) * 0.95, 1.5 + 0.25 * np.sin(k * 2.3), np.sin(a) * 0.95), 10)
    return o
def tapete():
    o = Obj()
    o.add(cil((0, 0, 0), 1.6, 0.05, 20), 14, 2, (15, 9), aneis(0, 0, 3.0, 0.2))
    o.add(anel((0, 0.05, 0), 1.6, 0.08, 24), 2, 1)
    o.add(cil((0, 0.05, 0), 0.5, 0.02, 12), 10, 9, (9, 4), raios(0, 0, 8, 0.15))
    return o
def samambaia():
    o = Obj()
    o.add(cil((0, 0, 0), 0.38, 0.6, 10, 0.5), 9, 4, (4, 2), listras(1, 7, 0.08))
    o.add(cil((0, 0.6, 0), 0.55, 0.1, 10), 9, 4); o.add(cil((0, 0.68, 0), 0.47, 0.04, 10), 4, 2)
    for k in range(9):
        a = k * 2 * np.pi / 9 + 0.2; R = rot('y', -a) @ rot('z', 0.75 + 0.25 * (k % 2))
        base = np.array([np.cos(a) * 0.15, 0.7, np.sin(a) * 0.15])
        for j in range(6):
            p = R @ np.array([0.18 + j * 0.2, 0, 0]); o.add(caixa(base + p, (0.22, 0.03, 0.22 - j * 0.03), R @ rot('x', 0.4 * (-1) ** j)), 11, 3, (3, 1), listras(0, 18, 0.15))
    return o
def relogio():
    o = Obj()
    o.add(caixa((0, 1.2, 0), (0.8, 2.4, 0.5)), *MAD, VEIO, veio(1))
    o.add(esfera((0, 2.4, 0), 0.4, 10, 2, (1, 0.6, 0.62), meia=True), *MAD, VEIO, veio(1))
    o.add(cil((0, 1.95, 0.26), 0.28, 0.03, 12, R=rot('x', np.pi / 2)) + np.array([0, 0, 0]), 7, 6, (13, 5), raios(0, 1.95, 12, 0.05))
    o.add(caixa((0, 2.0, 0.29), (0.03, 0.2, 0.01)), 0, 0); o.add(caixa((0.06, 1.95, 0.29), (0.14, 0.03, 0.01)), 0, 0)
    o.add(caixa((0, 1.05, 0.255), (0.5, 1.1, 0.01)), 1, 0)
    o.add(caixa((0.06, 1.0, 0.27), (0.03, 0.75, 0.01), rot('z', 0.15)), 10, 9); o.add(cil((0.11, 0.62, 0.27), 0.12, 0.03, 10, R=rot('x', np.pi / 2)), 10, 9)
    return o
def bau():
    o = Obj()
    o.add(caixa((0, 0.45, 0), (1.6, 0.9, 0.95)), *MAD, VEIO, veio(0, 6))
    o.add(cil((-0.8, 0.9, 0), 0.475, 1.6, 10, R=rot('z', -np.pi / 2), a0=np.pi / 2, arco=np.pi), *MAD, VEIO, veio(0, 6))
    for x in (-0.55, 0.55): o.add(caixa((x, 0.75, 0), (0.12, 1.55, 1.0)), 10, 9, (9, 4), pintas(0.12, 0.03, 2, 0.2))
    o.add(caixa((0, 0.85, 0.49), (0.22, 0.28, 0.05)), 10, 9); o.add(caixa((0, 0.82, 0.52), (0.06, 0.1, 0.02)), 0, 0)
    o.add(caixa((0.15, 1.42, 0.05), (0.75, 0.04, 0.5), rot('z', 0.3)), 7, 6)   # carta saindo pela tampa
    o.add(caixa((0.17, 1.46, 0.06), (0.12, 0.05, 0.12), rot('z', 0.3)), 8, 2)
    return o
def guardaroupa():
    o = Obj()
    o.add(caixa((0, 1.3, 0), (1.6, 2.6, 0.8)), *MAD, VEIO, veio(1))
    o.add(caixa((0, 2.65, 0), (1.75, 0.12, 0.9)), *MAD)
    for x in (-0.39, 0.39):
        o.add(caixa((x, 1.35, 0.41), (0.75, 2.2, 0.04)), 12, 1, (7, 6), listras(1, 5, 0.05))
        o.add(caixa((x, 1.7, 0.43), (0.45, 0.6, 0.02)), 7, 6)      # espelhinho
    for x in (-0.08, 0.08): o.add(esfera((x, 1.3, 0.45), 0.06, 5, 3), 10, 9)
    o.add(caixa((0, 0.12, 0), (1.55, 0.24, 0.75)), *MAD_CLARA, VEIO, veio(0, 6))
    # quepe e flor guardados lá em cima
    o.add(cil((-0.35, 2.71, 0), 0.32, 0.22, 10, 0.36), 12, 1); o.add(caixa((-0.35, 2.74, 0.33), (0.5, 0.05, 0.25)), 1, 0); o.add(caixa((-0.35, 2.85, 0.34), (0.12, 0.1, 0.02)), 10, 9)
    for k in range(5): a = k * 1.256; o.add(esfera((0.4 + np.cos(a) * 0.17, 2.78, np.sin(a) * 0.17), 0.14, 5, 2, (1, 0.4, 1)), 14, 2)
    o.add(esfera((0.4, 2.8, 0), 0.09, 5, 2), 10, 9)
    return o
def banheira():
    o = Obj()
    o.add(esfera((0, 0.75, 0), 1.1, 14, 4, (1, 0.7, 0.75), meia=True, R=rot('x', np.pi)), 15, 9, (14, 2), raios(0, 0, 14, 0.12))   # concha com gomos
    o.add(anel((0, 0.75, 0), 1.08, 0.12, 18) * np.array([1, 1, 0.75]) + np.array([0, 0, 0]), 14, 2)
    o.add(cil((0, 0.62, 0), 1.02, 0.03, 16) * np.array([1, 1, 0.73]), 12, 1, (7, 12), pintas(0.2, 0.06, 5, 0.3))
    for (x, z, r) in [(-0.3, 0.1, 0.18), (0.1, -0.15, 0.24), (0.35, 0.2, 0.15), (-0.05, 0.3, 0.12), (0.5, -0.25, 0.1)]: o.add(esfera((x, 0.72, z), r, 6, 3), 7, 12)
    for x in (-0.65, 0.65):
        for z in (-0.4, 0.4): o.add(esfera((x, 0.1, z), 0.14, 6, 3), 10, 9)
    o.add(cil((-0.95, 0.75, 0), 0.06, 0.55, 6), 6, 5); o.add(caixa((-0.82, 1.3, 0), (0.3, 0.08, 0.08)), 6, 5)
    o.add(esfera((0.55, 0.98, 0.05), 0.15, 6, 3), 10, 9); o.add(cil((0.66, 0.97, 0.05), 0.04, 0.06, 4, R=rot('z', -np.pi / 2)), 9, 4)   # patinho
    return o
def vitrola():
    o = Obj()
    o.add(caixa((0, 0.4, 0), (1.3, 0.8, 1.1)), *MAD, VEIO, veio(0, 6))
    o.add(caixa((0, 0.4, 0.56), (1.0, 0.45, 0.02)), 2, 1, (14, 2), xadrez(0.08))
    o.add(cil((0, 0.8, 0), 0.48, 0.04, 16), 0, 0, (5, 1), aneis(0, 0, 9, 0.12)); o.add(cil((0, 0.84, 0), 0.14, 0.01, 10), 8, 2)
    o.add(cil((0.5, 0.8, -0.4), 0.06, 0.6, 6), 10, 9)
    R = rot('z', 0.9) @ rot('x', -0.35)
    o.add(cil((0.5, 1.35, -0.4), 0.07, 1.15, 12, 0.62, R=R, tampa=False), 10, 9, (9, 4), raios(0, 0, 12, 0.1))   # corneta
    o.add(caixa((0.1, 0.95, 0.15), (0.75, 0.04, 0.05), rot('y', 0.5)), 6, 5)
    return o
def sofa():
    o = Obj()
    o.add(caixa((0, 0.35, 0), (2.4, 0.5, 1.0)), *MAD)
    o.add(caixa((0, 0.7, 0.05), (2.1, 0.25, 0.95)), 11, 3, (3, 1), pintas(0.14, 0.05, 2))
    o.add(caixa((0, 1.05, -0.42), (2.1, 0.75, 0.3)), 11, 3, (3, 1), pintas(0.14, 0.05, 6))
    for x in (-1.12, 1.12): o.add(caixa((x, 0.85, 0), (0.3, 0.6, 1.0)), 3, 1, (11, 3), listras(2, 8, 0.15))
    for x in (-0.5, 0.5): o.add(esfera((x, 1.0, -0.15), 0.38, 8, 4, (1, 0.85, 0.35)), 14 if x < 0 else 10, 2 if x < 0 else 9, (7, 15), xadrez(0.12))
    for x in (-1.0, 1.0):
        for z in (-0.4, 0.4): o.add(cil((x, 0, z), 0.08, 0.12, 6), *MAD)
    return o
def quadro():
    o = Obj()
    o.add(caixa((0, 1.0, 0), (1.6, 1.2, 0.1)), 10, 9, (9, 4), listras(0, 14, 0.15))
    o.add(caixa((0, 1.0, 0.04), (1.35, 0.95, 0.04)), 12, 13)
    o.add(caixa((0, 0.72, 0.065), (1.35, 0.4, 0.02)), 1, 0, (12, 1), listras(1, 30, 0.2))   # lagoa
    o.add(cil((0.35, 1.2, 0.06), 0.18, 0.02, 10, R=rot('x', np.pi / 2)), 10, 9, tipo='chapado')   # sol
    o.add(cil((-0.3, 0.7, 0.08), 0.22, 0.02, 9, R=rot('x', np.pi / 2)), 11, 3)
    o.add(esfera((-0.3, 0.83, 0.09), 0.11, 6, 3, (1.2, 0.8, 0.3)), 11, 3)   # sapinho no quadro
    for s in (-1, 1): o.add(esfera((-0.3 + s * 0.06, 0.92, 0.11), 0.035, 4, 2), 7, 7)
    o.add(caixa((0, 0.2, -0.25), (0.08, 0.9, 0.08), rot('x', 0.3)), *MAD)
    for x in (-0.55, 0.55): o.add(caixa((x, 0.2, 0.15), (0.08, 0.9, 0.08), rot('x', -0.2)), *MAD)   # cavalete
    return o
def rede():
    o = Obj()
    for x in (-1.5, 1.5):
        o.add(cil((x, 0, 0), 0.12, 1.7, 6), *MAD, VEIO, veio(1, 5)); o.add(esfera((x, 1.7, 0), 0.14, 5, 3), 11, 3)
    n = 10
    for k in range(n):
        x0, x1 = -1.3 + 2.6 * k / n, -1.3 + 2.6 * (k + 1) / n; y = lambda x: 1.0 - 0.45 * (1 - (x / 1.3) ** 2)
        xm = (x0 + x1) / 2; a = np.arctan2(y(x1) - y(x0), x1 - x0)
        o.add(caixa((xm, y(xm), 0), (x1 - x0 + 0.02, 0.06, 0.95), rot('z', a)), 8, 2, (10, 9), listras(2, 5, 0.18))
    o.add(caixa((-1.42, 1.3, 0), (0.25, 0.03, 0.03), rot('z', -0.9)), 15, 9); o.add(caixa((1.42, 1.3, 0), (0.25, 0.03, 0.03), rot('z', 0.9)), 15, 9)
    o.add(esfera((0.3, 0.66, 0), 0.25, 6, 3, (1, 0.6, 0.8)), 7, 6, (12, 13), listras(0, 6, 0.1))
    return o

MOVEIS = [
    ('CAMA DE VITÓRIA-RÉGIA', 80, cama), ('POLTRONA DE COGUMELO', 60, poltrona), ('MESA DE TOCO', 40, mesa), ('BANQUINHO DE TOCO', 20, banco),
    ('FOGÃO A LENHA', 150, fogao), ('ARMÁRIO DA COZINHA', 90, armario), ('ESTANTE DE LIVROS', 100, estante), ('LUMINÁRIA DE COGUMELO', 45, luminaria),
    ('TAPETE DE CROCHÊ', 35, tapete), ('VASO DE SAMAMBAIA', 25, samambaia), ('RELÓGIO DE PÊNDULO', 120, relogio), ('BAÚ DE CARTAS', 70, bau),
    ('GUARDA-ROUPA', 130, guardaroupa), ('BANHEIRA DE CONCHA', 110, banheira), ('VITROLA', 140, vitrola), ('SOFÁ DE MUSGO', 120, sofa),
    ('QUADRO DO BREJO', 50, quadro), ('REDE DE DORMIR', 75, rede),
]

# ═════════ COMIDAS (sempre num prato, tigela ou travessa) ═════════
def prato(o, r=1.0, y=0.0, cor=(7, 6), borda=(12, 1)):
    o.add(cil((0, y, 0), r * 0.7, 0.06, 16, r), *cor, borda, aneis(0, 0, 1 / (r * 0.12), 0.1)); return y + 0.06
def torta():
    o = Obj(); y = prato(o, 1.25)
    o.add(cil((0, y, 0), 1.0, 0.35, 16, 1.05), 15, 9, (9, 4), raios(0, 0, 22, 0.2))   # massa com bordinha marcada
    o.add(cil((0, y + 0.33, 0), 0.92, 0.04, 16), 2, 1, (14, 2), pintas(0.12, 0.05, 3))  # recheio de amora
    for k in range(-2, 3):
        o.add(caixa((k * 0.34, y + 0.4, 0), (0.12, 0.06, 1.75 - abs(k) * 0.28)), 15, 9)   # treliça
        o.add(caixa((0, y + 0.42, k * 0.34), (1.75 - abs(k) * 0.28, 0.06, 0.12)), 15, 9)
    o.add(caixa((0.7, y + 0.15, 0.55), (0.55, 0.3, 0.12), rot('y', -0.7)), 15, 9)   # fatia já servida? não: folhinha
    o.add(caixa((-0.2, y + 0.5, 0.2), (0.25, 0.03, 0.12), rot('y', 0.5)), 11, 3); o.add(esfera((0.0, y + 0.52, 0.15), 0.09, 5, 3), 2, 1)
    return o
def sopa():
    o = Obj()
    o.add(cil((0, 0, 0), 0.55, 0.06, 12), 12, 1)
    o.add(cil((0, 0.06, 0), 0.6, 0.65, 14, 1.0, tampa=False), 12, 1, (7, 6), pintas(0.18, 0.06, 9, 0.2))   # tigela azul de bolinhas
    o.add(cil((0, 0.06, 0), 0.6, 0.01, 14), 12, 1)
    o.add(cil((0, 0.58, 0), 0.95, 0.03, 14), 9, 4, (10, 9), pintas(0.14, 0.04, 4, 0.5))   # caldo dourado
    for (x, z) in [(-0.4, 0.2), (0.3, 0.35), (0.2, -0.4), (-0.25, -0.35)]: o.add(cil((x, 0.6, z), 0.13, 0.05, 8), 9, 8, (10, 9), raios(x, z, 6, 0.2))   # cenoura
    for (x, z) in [(0.0, 0.05), (0.45, -0.05), (-0.5, -0.1), (0.1, 0.5), (-0.1, -0.6)]: o.add(esfera((x, 0.63, z), 0.06, 5, 3), 11, 3)   # ervilha
    o.add(caixa((0.15, 0.66, -0.1), (0.2, 0.1, 0.12)), 4, 2, (9, 4), listras(0, 18, 0.2))   # pedacinho de besouro empanado (parece crouton)
    o.add(caixa((0.55, 0.85, 0.25), (0.08, 0.05, 1.2), rot('x', 0.6) @ rot('y', 0.6)), 6, 5)   # colher
    return o
def bolinho():
    o = Obj(); y = prato(o, 1.15)
    o.add(cil((0, y, 0), 0.95, 0.01, 12), 7, 6, (6, 7), raios(0, 0, 24, 0.25))   # paninho rendado
    for (x, z, r) in [(-0.38, -0.12, 0.33), (0.3, -0.25, 0.33), (0.0, 0.32, 0.33), (0.15, 0.1, 0.3)]:
        o.add(esfera((x, y + r * 0.85 + (0.25 if (x, z) == (0.15, 0.1) else 0), z), r, 8, 5), 9, 4, (10, 9), pintas(0.07, 0.025, 11, 0.4))   # crosta crocante
    o.add(cil((0.75, y, 0.6), 0.22, 0.18, 10), 7, 6); o.add(cil((0.75, y + 0.15, 0.6), 0.2, 0.03, 10), 8, 2)   # molhinho
    o.add(caixa((-0.55, y + 0.15, 0.6), (0.25, 0.04, 0.12), rot('y', 0.4)), 11, 3)
    return o
def assado():
    o = Obj()
    o.add(cil((0, 0, 0), 1.1, 0.12, 16, 1.25) * np.array([1.35, 1, 1]), 7, 6, (12, 1), aneis(0, 0, 3, 0.08))   # travessa oval
    o.add(esfera((0, 0.15, 0), 0.62, 12, 4, (1.25, 0.75, 0.85), meia=True), 4, 2, (9, 4), listras(0, 4.5, 0.1))   # assado dourado com marcas
    for (x, z) in [(-1.1, 0.25), (-0.95, -0.35), (1.05, 0.3), (1.15, -0.25), (0.6, 0.65), (-0.5, 0.7)]: o.add(esfera((x, 0.25, z), 0.2, 6, 3, (1, 0.8, 1)), 10, 9, (15, 10), pintas(0.06, 0.02, 3))
    for k in range(3): o.add(caixa((0.05 * k, 0.65, -0.05 + 0.08 * k), (0.25, 0.03, 0.08), rot('y', k * 0.9)), 11, 3)   # raminho de alecrim
    for (x, z) in [(0.85, -0.65), (-0.85, -0.7)]: o.add(esfera((x, 0.22, z), 0.13, 6, 3), 8, 2)   # tomatinho
    return o
def panqueca():
    o = Obj(); y = prato(o, 1.1)
    for k in range(4): o.add(cil((0, y + k * 0.17, 0), 0.75 - k * 0.02, 0.15, 14, 0.75 - k * 0.02), 15, 9, (9, 4), aneis(0, 0, 3, 0.15) if k == 3 else listras(1, 14, 0.3))
    yt = y + 4 * 0.17
    o.add(cil((0, yt - 0.01, 0), 0.65, 0.03, 14), 9, 4, tipo='normal')   # melado por cima
    for k in range(5): a = k * 1.256 + 0.3; o.add(caixa((np.cos(a) * 0.68, yt - 0.18, np.sin(a) * 0.68), (0.1, 0.32, 0.1)), 9, 4)   # escorrendo
    o.add(caixa((0, yt + 0.08, 0), (0.28, 0.16, 0.28), rot('y', 0.4)), 10, 9)   # manteiga
    for (x, z) in [(0.4, 0.15), (-0.3, -0.35)]: o.add(esfera((x, yt + 0.05, z), 0.08, 5, 3), 2, 1)
    return o
def espetinho():
    o = Obj()
    o.add(cil((0, 0, 0), 1.0, 0.05, 4, 1.0, R=rot('y', 0.785)) * np.array([1.25, 1, 0.75]), *MAD_CLARA, VEIO, veio(0, 8))   # tábua
    for j, dz in enumerate((-0.3, 0.3)):
        R = rot('z', np.pi / 2) @ rot('x', 0.1 * j)
        o.add(cil((-1.2, 0.3, dz), 0.025, 2.4, 5, R=R), 15, 9)
        for k, cor in enumerate([(4, 2), (11, 3), (4, 2), (8, 2), (4, 2), (10, 9)]):
            x = -0.9 + k * 0.36; o.add(caixa((x, 0.34, dz), (0.3, 0.32, 0.32), rot('x', 0.3 * k)), *cor, *(((9, 4), listras(0, 18, 0.2)) if cor == (4, 2) else ()))
    return o
def bolo():
    o = Obj(); y = prato(o, 1.2, cor=(14, 2), borda=(7, 15))
    o.add(cil((0, y, 0), 0.85, 0.8, 16), 8, 2, (0, 0), pintas(0.22, 0.08, 7, 0.3))   # bolo de joaninha: vermelho de pintas pretas
    o.add(cil((0, y + 0.8, 0), 0.86, 0.12, 16), 7, 6)
    for k in range(10): a = k * 0.628; o.add(caixa((np.cos(a) * 0.82, y + 0.72, np.sin(a) * 0.82), (0.12, 0.25 if k % 2 else 0.16, 0.12)), 7, 6)   # cobertura escorrendo
    o.add(caixa((0, y + 0.93, 0), (0.04, 0.03, 1.6)), 0, 0)   # risquinho da joaninha
    o.add(esfera((0, y + 1.05, 0.15), 0.14, 6, 3), 8, 2); o.add(caixa((0.03, y + 1.22, 0.15), (0.03, 0.15, 0.03), rot('z', 0.3)), 3, 1)   # cereja
    for (x, z) in [(-0.4, 0.35), (0.45, -0.3), (0.35, 0.45), (-0.45, -0.4)]: o.add(esfera((x, y + 0.95, z), 0.08, 5, 3), 0, 0)
    return o
def pudim():
    o = Obj(); y = prato(o, 1.15)
    o.add(cil((0, y, 0), 0.8, 0.6, 16, 0.6), 10, 9, (15, 10), listras(1, 12, 0.25))
    o.add(cil((0, y + 0.6, 0), 0.6, 0.06, 16), 9, 4)   # calda de caramelo
    for k in range(8): a = k * 0.785; o.add(caixa((np.cos(a) * 0.68, y + 0.38, np.sin(a) * 0.68), (0.1, 0.4 - 0.15 * (k % 2), 0.1), rot('y', -a)), 9, 4)
    o.add(cil((0, y + 0.66, 0), 0.24, 0.05, 10), 4, 2, (9, 4), aneis(0, 0, 9, 0.2))
    o.add(cil((0, y, 0), 1.0, 0.02, 16), 9, 4)   # poça de calda no prato
    return o
def pastel():
    o = Obj(); y = prato(o, 1.15)
    R = rot('y', 0.35)
    o.add(cil((0.05, y, -0.3), 0.85, 0.3, 14, 0.72, R=R, a0=0, arco=np.pi), 10, 9, (15, 10), pintas(0.09, 0.03, 13, 0.35))   # meia-lua dourada com bolhinhas
    for k in range(12):
        t = np.pi * k / 11; o.add(caixa(np.array((0.05, y + 0.08, -0.3)) + R @ np.array([np.cos(t) * 0.88, 0, np.sin(t) * 0.88]), (0.12, 0.12, 0.16), R @ rot('y', -t)), 9, 4, (4, 2), listras(1, 30, 0.2))   # bordinha de garfo
    o.add(caixa(np.array((0.05, y + 0.12, -0.3)) + R @ np.array([0, 0, -0.01]), (1.85, 0.2, 0.06), R), 9, 4)
    o.add(caixa((-0.45, y + 0.06, 0.65), (0.35, 0.05, 0.12), rot('y', 0.2)), 11, 3); o.add(esfera((0.55, y + 0.1, 0.6), 0.14, 6, 3), 8, 2)
    return o
def biscoitos():
    o = Obj(); y = prato(o, 1.2, cor=(7, 6), borda=(14, 2))
    for (x, z, h) in [(-0.45, 0.25, 0), (0.15, 0.4, 0), (0.0, -0.1, 0.12), (0.5, -0.25, 0), (-0.35, -0.45, 0)]:
        o.add(cil((x, y + h, z), 0.3, 0.1, 10), 15, 9, (4, 2), pintas(0.08, 0.03, 5, 0.4))
    o.add(cil((0.85, 0, 0.55), 0.3, 0.55, 10, 0.32), 7, 6, (14, 2), listras(1, 8, 0.12))   # xícara de chá de capim
    o.add(cil((0.85, 0.5, 0.55), 0.28, 0.03, 10), 11, 3); o.add(anel((1.17, 0.3, 0.55), 0.12, 0.05, 8, R=rot('x', np.pi / 2)), 7, 6)
    return o
def sanduiche():
    o = Obj(); y = prato(o, 1.2)
    o.add(caixa((0, y + 0.1, 0), (1.3, 0.2, 0.95)), 15, 9, (9, 4), pintas(0.12, 0.03, 4, 0.5))
    o.add(caixa((0, y + 0.24, 0), (1.42, 0.07, 1.05), rot('y', 0.05)), 11, 3, (3, 1), listras(0, 10, 0.25))   # alface
    o.add(caixa((0, y + 0.32, 0), (1.25, 0.1, 0.9)), 4, 2, (9, 4), listras(0, 6, 0.15))   # recheio de mariposa grelhada
    o.add(caixa((0, y + 0.4, 0), (1.3, 0.06, 1.0), rot('y', -0.05)), 10, 9)   # queijo
    o.add(esfera((0, y + 0.45, 0), 0.72, 12, 4, (1, 0.35, 0.72), meia=True), 15, 9, (9, 4), pintas(0.12, 0.03, 8, 0.5))
    for (x, z) in [(-0.25, 0.05), (0.15, -0.2), (0.3, 0.2)]: o.add(esfera((x, y + 0.7, z), 0.04, 3, 2), 7, 6)   # gergelim
    o.add(cil((0, y + 0.45, 0), 0.02, 0.6, 4), 15, 9); o.add(caixa((0.08, y + 1.0, 0), (0.18, 0.12, 0.02)), 8, 2, (7, 15), xadrez(0.04))   # palito com bandeirinha
    return o

COMIDAS = [
    ('TORTA DE AMORA COM MOSCA', 'TORTA', torta), ('SOPA DE BESOURO COM LEGUMES', 'SOPA', sopa), ('BOLINHO DE MARIPOSA', 'FRITO', bolinho),
    ('ASSADO DE BESOURO E BATATINHAS', 'ASSADO', assado), ('PANQUECAS DE MOSCA COM MELADO', 'DOCE', panqueca), ('ESPETINHO DE LIBÉLULA', 'ASSADO', espetinho),
    ('BOLO DE JOANINHA', 'DOCE', bolo), ('PUDIM DE MOSCA', 'DOCE', pudim), ('PASTEL DE MARIPOSA', 'FRITO', pastel),
    ('BISCOITO DE MOSCA E CHÁ', 'LANCHE', biscoitos), ('SANDUÍCHE DE MARIPOSA', 'LANCHE', sanduiche),
]
INGR = {'TORTA DE AMORA COM MOSCA': '3 MOSCAS + AMORA', 'SOPA DE BESOURO COM LEGUMES': '2 BESOUROS + CENOURA', 'BOLINHO DE MARIPOSA': '2 MARIPOSAS',
    'ASSADO DE BESOURO E BATATINHAS': '3 BESOUROS + BATATA', 'PANQUECAS DE MOSCA COM MELADO': '2 MOSCAS + MELADO', 'ESPETINHO DE LIBÉLULA': '2 LIBÉLULAS',
    'BOLO DE JOANINHA': '2 JOANINHAS + AMORA', 'PUDIM DE MOSCA': '2 MOSCAS + MEL', 'PASTEL DE MARIPOSA': '1 MARIPOSA',
    'BISCOITO DE MOSCA E CHÁ': '1 MOSCA + CAPIM', 'SANDUÍCHE DE MARIPOSA': '1 MARIPOSA + ALFACE'}

# ── fonte 3×5 do jogo (ui.js), com acentos ──
G = dict(A='010101111101101', B='110101110101110', C='011100100100011', D='110101101101110', E='111100110100111', F='111100110100100',
  G='011100101101011', H='101101111101101', I='111010010010111', J='001001001101010', K='101101110101101', L='100100100100111',
  M='101111111101101', N='110101101101101', O='010101101101010', P='110101110100100', Q='010101101110011', R='110101110101101',
  S='011100010001110', T='111010010010010', U='101101101101111', V='101101101101010', W='101101111111101', X='101101010101101',
  Y='101101010010010', Z='111001010100111')
G.update({'0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111',
  '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111', ' ': '0' * 15, '.': '000000000000010',
  ',': '000000000010100', '!': '010010010000010', ':': '000010000010000', '-': '000000111000000', '+': '000010111010000', '/': '001001010100100'})
AC = {'Á': ('A', 'ag'), 'Â': ('A', 'ci'), 'Ã': ('A', 'ti'), 'É': ('E', 'ag'), 'Ê': ('E', 'ci'), 'Í': ('I', 'ag'), 'Ó': ('O', 'ag'), 'Ô': ('O', 'ci'), 'Õ': ('O', 'ti'), 'Ú': ('U', 'ag'), 'Ç': ('C', 'ce')}
def texto(img, s, x, y, cor):
    a = np.asarray(img).copy() if False else None
    px = img.load(); c = rgb(cor)
    def p(i, j):
        if 0 <= i < img.width and 0 <= j < img.height: px[i, j] = c
    for ch in s:
        base, ac = AC.get(ch, (ch, None)); gl = G.get(base, G['-'])
        for i in range(15):
            if gl[i] == '1': p(x + i % 3, y + i // 3)
        if ac == 'ag': p(x + 2, y - 2)
        if ac == 'ci': p(x + 1, y - 2); p(x, y - 1); p(x + 2, y - 1)
        if ac == 'ti': p(x, y - 1); p(x + 1, y - 2); p(x + 2, y - 1)
        if ac == 'ce': p(x + 1, y + 5)
        x += 4
def largura(s): return len(s) * 4 - 1
def quebrar(s, maxc):
    linhas, l = [], ''
    for w in s.split():
        if len(l) + len(w) + (1 if l else 0) > maxc: linhas.append(l); l = w
        else: l = f'{l} {w}' if l else w
    return linhas + [l]

# ── folha: ladrilhos de 128 px (picoCAD), rótulo na fonte do jogo, ampliada ×3 no fim ──
def ladrilho(fn, rotY, elev):
    tris, cores = fn().pronto(); o = fn()
    img, _, _ = render(tris, cores, tam=128, rotY=rotY, elev=elev, fov=26, alvo=0.8, base=0.12, attr=tris, pixels=o.px)
    return img
def secao(titulo, itens, rotulo, rotY, elev, cols=6):
    T, LAB = 128, 24
    rows = (len(itens) + cols - 1) // cols
    W, H = cols * (T + 4) + 4, 14 + rows * (T + LAB + 4)
    im = Image.new('RGB', (W, H), rgb(1)); texto(im, titulo, 6, 5, 10)
    for i, it in enumerate(itens):
        r, c = divmod(i, cols); x0, y0 = 4 + c * (T + 4), 14 + r * (T + LAB + 4)
        tile = ladrilho(it[2], rotY, elev)
        cor = np.zeros((T, T, 3), np.uint8)
        for k in range(16): cor[tile == k] = rgb(k)
        cor[tile < 0] = rgb(1)
        # cartão do item: fundo um tom acima, para o objeto descolar da folha
        fundo = np.array(rgb(1), np.uint8); cor[tile < 0] = fundo
        im.paste(Image.fromarray(cor), (x0, y0))
        for k, l in enumerate(quebrar(it[0], 31)[:2]): texto(im, l, x0 + 2, y0 + T + 3 + k * 7, 7)
        texto(im, rotulo(it), x0 + 2, y0 + T + 17, 10 if 'MOEDA' in rotulo(it) else 14)
        print(it[0], 'ok')
    return im

if __name__ == '__main__':
    a = secao('MÓVEIS DA CASA DO SAPO  -  PREÇO EM MOEDAS DAS ENTREGAS', MOVEIS, lambda it: f'{it[1]} MOEDAS', 0.65, 0.42)
    b = secao('COZINHA: OS INSETOS DA LÍNGUA VIRAM COMIDA DE VERDADE', COMIDAS, lambda it: f'{it[1]}: {INGR[it[0]]}', 0.6, 0.62)
    folha = Image.new('RGB', (max(a.width, b.width), a.height + b.height + 4), rgb(0))
    folha.paste(a, (0, 0)); folha.paste(b, (0, a.height + 4))
    folha = folha.resize((folha.width * 3, folha.height * 3), Image.NEAREST)
    saida = os.path.join(AQUI, 'folha-casa.png'); folha.save(saida); print(saida, folha.size)
