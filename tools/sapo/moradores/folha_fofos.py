# Segunda folha dos moradores: mais detalhe de textura (faixas, escamas, penas, placas do casco, pintinhas) pintado
# por pixel no estilo picoCAD, olhos grandes e brilhantes, e um acessório para cada morador.
import numpy as np
exec(open('/home/claude/moradores/folha_moradores.py').read().split("NOMES = [")[0])

def esfera(c, r, nu=8, nv=5, esc=(1, 1, 1)):
    t = []
    for i in range(nv):
        a0, a1 = np.pi * i / nv - np.pi / 2, np.pi * (i + 1) / nv - np.pi / 2
        for j in range(nu):
            b0, b1 = 2 * np.pi * j / nu, 2 * np.pi * (j + 1) / nu
            p = lambda a, b: np.array(c) + r * np.array(esc) * np.array([np.cos(a) * np.cos(b), np.sin(a), np.cos(a) * np.sin(b)])
            t += [[p(a0, b0), p(a1, b0), p(a1, b1)], [p(a0, b0), p(a1, b1), p(a0, b1)]]
    return np.array(t)
def caixa(c, s, R=np.eye(3)):
    v = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]) * np.array(s) / 2
    v = v @ R.T + np.array(c)
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return np.array([[v[a], v[b], v[cc]] for a, b, cc, d in f] + [[v[a], v[cc], v[d]] for a, b, cc, d in f])
def rot(ax, ang):
    c, s = np.cos(ang), np.sin(ang)
    return {'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), 'y': np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]), 'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])}[ax]
def anel(c, r, esp, normal='z', n=10):
    t = []
    for k in range(n):
        a = 2 * np.pi * (k + 0.5) / n; R = rot('z', a + np.pi / 2)
        if normal == 'x': R = rot('y', np.pi / 2) @ R
        p = np.array([np.cos(a) * r, np.sin(a) * r, 0])
        if normal == 'x': p = rot('y', np.pi / 2) @ p
        t.append(caixa(np.array(c) + p, (2 * np.pi * r / n * 1.05, esp, esp), R))
    return np.concatenate(t)
def raio(o, d, tris):  # primeiro toque de um raio na malha
    e1, e2 = tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0]; p = np.cross(d, e2); det = (e1 * p).sum(1)
    ok = np.abs(det) > 1e-12; inv = np.where(ok, 1 / np.where(ok, det, 1), 0); s = o - tris[:, 0]
    u = (s * p).sum(1) * inv; q = np.cross(s, e1); v = (q * d).sum(1) * inv; t = (e2 * q).sum(1) * inv
    m = ok & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0)
    return o + d * t[m].min() if m.any() else None

def frac(x): return x - np.floor(x)
def faixas(v, freq, larg): return np.abs(frac(v * freq) - 0.5) / larg
def pintas(P, passo, raio_, semente=0):
    g = np.floor(P / passo); h = frac(np.sin((g * np.array([12.9898, 78.233, 37.719])).sum(-1) + semente) * 43758.5453)
    cen = (g + 0.25 + 0.5 * h[..., None]) * passo
    return np.linalg.norm(P - cen, axis=-1) / raio_ * np.where(h > 0.45, 1, 9)
def placas(P, sem, larg):  # bordas entre células (casco)
    d = np.linalg.norm(P[..., None, :] - sem, axis=-1); d.sort(-1); return (d[..., 1] - d[..., 0]) / larg

E = 3; T = 128 * E
def montar(arq):
    tris, cores, tam = carregar(f'/home/claude/moradores-base/{arq}.glb', arq); cores = [list(c) for c in cores]
    L = tam.max(); H = tam[1]; c = tris.mean(1); extra = []; brilhos = []
    def add(t, luz, som):
        extra.append((t, [luz, som, 'normal']))
    def olho(aprox, dirc, r, iris=None, frente=np.array([0, 0, 1.0])):
        dirc = np.array(dirc, float); dirc /= np.linalg.norm(dirc)
        h = raio(np.array(aprox) + dirc * L, -dirc, tris)
        h = np.array(aprox) if h is None else h
        cen = h - dirc * r * 0.25
        add(esfera(cen, r), 7, 6)
        fw = dirc * 0.5 + frente * 0.5; fw /= np.linalg.norm(fw)
        if iris is not None: add(esfera(cen + fw * r * 0.55, r * 0.62), iris, iris)
        add(esfera(cen + fw * r * 0.72, r * 0.42), 0, 0)
        brilhos.append((cen + fw * r * 1.02 + np.array([0, r * 0.35, 0]), 7))
    campo = None
    if arq == 'tatu':
        for s in (1, -1): olho((s * 0.46, 1.78, 4.1), (s * 0.7, 0.25, 0.7), 0.3)
        # faixas do casco e escamas; barriga sem marca
        for k in range(len(tris)):
            if cores[k][0] in (4, 9) and c[k, 1] > 0.42 * H: cores[k].append((2, 2))
        campo = lambda P: np.minimum(faixas(P[..., 2], 9 / L * 0.9, 0.07), pintas(P, L * 0.035, L * 0.009))
        tip = raio(np.array([0, 1.25, L]), np.array([0, 0, -1.0]), tris)
        for s in (1, -1):
            for k, ang in enumerate((-0.25, 0, 0.25)):
                R = rot('y', s * (0.55 + ang * 0.6)) @ rot('z', ang * s)
                add(caixa(tip + np.array([s * 0.35, 0.05 - k * 0.04, -0.15]), (0.95, 0.07, 0.07), R), 7, 6)
        # chapéu de palha
        topo = raio(np.array([0, L, 3.9]), np.array([0, -1.0, 0]), tris)
        add(esfera(topo + np.array([0, 0.12, 0]), 0.95, 10, 2, (1, 0.12, 1)), 10, 9)
        add(esfera(topo + np.array([0, 0.35, 0]), 0.5, 8, 4, (1, 0.7, 1)), 10, 9)
        add(caixa(topo + np.array([0, 0.25, 0]), (1.02, 0.14, 1.02)), 8, 2)
    elif arq == 'tartaruga':
        for s in (1, -1): olho((s * 2.9, 16.0, 24.6), (s * 0.8, 0.25, 0.55), 2.2)
        rng_ = np.random.default_rng(3); sem = np.c_[rng_.uniform(-14, 14, 26), rng_.uniform(6, 20, 26), rng_.uniform(-22, 18, 26)]
        for k in range(len(tris)):
            if cores[k][0] == 3 and c[k, 1] > 5: cores[k].append((11, 3))
            elif cores[k][0] == 11: cores[k].append((10, 9))
        def campo(P):
            casco = placas(P, sem, L * 0.012)
            return np.where(P[..., 1] > 5.5, casco, pintas(P, L * 0.04, L * 0.011, 2))
        topo = raio(np.array([0, 40, 22.5]), np.array([0, -1.0, 0]), tris)
        for k in range(5):
            a = 2 * np.pi * k / 5; add(esfera(topo + np.array([np.cos(a) * 1.8, 1.0, np.sin(a) * 1.8]), 1.3, 6, 3, (1, 0.45, 1)), 14, 2)
        add(esfera(topo + np.array([0, 1.4, 0]), 0.95, 6, 3), 10, 9)
    elif arq == 'coruja':
        for s in (1, -1): olho((s * 0.56, 5.28, 1.95), (s * 0.25, 0.05, 1), 0.46, iris=10)
        for k in range(len(tris)):
            if cores[k][0] == 15: cores[k].append((4, 2))
            elif cores[k][0] in (4, 9): cores[k].append((15, 9) if c[k, 2] < 0 else (9, 4))
        def campo(P):
            peito = faixas(P[..., 1] * 1.0 + np.abs(P[..., 0]) * 0.8, 1 / (L * 0.06), 0.09)
            return np.where(P[..., 2] > 0.6, np.maximum(peito, (P[..., 1] > 4.7) * 9), pintas(P, L * 0.05, L * 0.012, 5))
        for s in (1, -1):
            h = raio(np.array([s * 0.56, 5.28, L]), np.array([0, 0, -1.0]), tris)
            add(anel(h + np.array([0, 0, 0.5]), 0.6, 0.13), 0, 0)
        add(caixa(np.array([0, 5.36, (h[2] + 0.5)]), (0.52, 0.12, 0.12)), 0, 0)
    elif arq == 'grilo':
        for s in (1, -1): olho((s * 0.45, 1.5, 1.8), (s * 1, 0.35, 0.45), 0.21)
        for k in range(len(tris)):
            if cores[k][0] == 11: cores[k].append((3, 3))
        campo = lambda P: np.where(P[..., 2] < 1.0, faixas(P[..., 2], 1 / (L * 0.07), 0.09), pintas(P, L * 0.05, L * 0.012, 7))
        # violininho seguro na frente
        R = rot('x', -0.9) @ rot('z', 0.35); o = np.array([0.75, 1.1, 2.3])
        add(caixa(o, (0.55, 0.8, 0.14), R), 9, 4); add(caixa(o + R @ np.array([0, -0.18, 0]), (0.66, 0.4, 0.14), R), 9, 4)
        add(caixa(o + R @ np.array([0, 0.55, 0.02]), (0.08, 0.6, 0.06), R), 0, 0)
        add(caixa(o + R @ np.array([0, 0.9, 0]), (0.12, 0.14, 0.1), R), 4, 2)
        add(caixa(o + np.array([-0.45, 0.05, -0.1]), (0.7, 0.04, 0.04), rot('z', -0.5)), 15, 9)
    elif arq == 'lesma':
        pre = [k for k, cc in enumerate(cores) if cc[0] == 0]
        for s in (1, -1):
            sel = [k for k in pre if c[k, 2] * s >= 0]; cen = c[sel].mean(0)
            add(esfera(cen + np.array([0.2, 0.2, 0]), 0.9), 7, 6); add(esfera(cen + np.array([0.75, 0.25, 0]), 0.5), 0, 0)
            brilhos.append((cen + np.array([1.12, 0.6, 0.1]), 7))
        for k in range(len(tris)):
            if cores[k][0] == 15: cores[k].append((14, 2))
            elif cores[k][0] == 9: cores[k].append((15, 9))
        campo = lambda P: np.where(P[..., 1] < 3.2, pintas(P, L * 0.04, L * 0.01, 9), faixas(np.arctan2(P[..., 1] - 6, P[..., 0] + 1.5), 7 / np.pi, 0.06))
        # lenço no pescoço
        pesc = np.array([5.6, 1.4, 0])
        add(anel(pesc, 1.95, 0.5, 'x', 12), 12, 1)
        for sz in (1, -1): add(caixa(pesc + np.array([0.1, 2.0, sz * 0.5]), (0.35, 0.5, 0.7), rot('x', sz * 0.5)), 12, 1)
    tt = np.concatenate([tris] + [e[0] for e in extra])
    cc = cores + sum([[e[1]] * len(e[0]) for e in extra], [])
    return tt, cc, campo, brilhos

if __name__ == '__main__':
    NOMES = [('tatu', 'SEU TATU'), ('tartaruga', 'DONA TARTARUGA'), ('coruja', 'DONA CORUJA'), ('grilo', 'OS GRILOS'), ('lesma', 'DONA LESMA')]
    VISTAS = [('frente', 0.0, 0.15), ('3/4', 0.75, 0.25), ('lado', 1.5708, 0.12), ('costas', 3.1416, 0.2)]
    GIRO = {'lesma': -1.5708}
    folha = Image.new('RGB', (T * 4 + 20, (T + 30) * len(NOMES) + 10), rgb(1)); d = ImageDraw.Draw(folha)
    for r, (arq, nome) in enumerate(NOMES):
        tris, cores, campo, brilhos = montar(arq); y0 = r * (T + 30) + 10; d.text((10, y0), nome, fill=rgb(7))
        for k, (rot_, ry, el) in enumerate(VISTAS):
            img, _, _ = render(tris, cores, tam=128, rotY=ry + GIRO.get(arq, 0), elev=el, fov=26, attr=tris, campo=campo, pixels=brilhos)
            folha.paste(para_rgb(img, E, fundo=1), (10 + k * T, y0 + 16)); d.text((14 + k * T, y0 + 20), rot_, fill=rgb(6))
        print(arq, 'ok')
    folha.save('/home/claude/moradores/fofos_v3.png')
