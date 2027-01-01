# Esculpe o corpo do sapo carteiro e grava no sapo-carteiro.glb, no MESMO esqueleto e com as MESMAS animações.
#   python3 tools/sapo/esculpir_sapo.py <glb de partida> <glb de saída> <manchas.json>
# A forma é esculpida na pose sentada (metros do jogo): massas de músculo fundidas e, em volta delas, anéis da ponta do focinho até
# o traseiro. Cada anel tem o mesmo desenho: barriga, risca do flanco, dorso. Por isso a troca de cor cai sempre na dobra, sem serrilhar.
# Os pesos da pele vêm do corpo de partida (o sapo da Quaternius, CC0), pelo lugar mais próximo, e a malha volta à pose de ligação.
import sys, os, json, struct, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pico import GLB
ENTRA, SAI, MANCHAS = sys.argv[1:4]
E = 0.3; G = GLB(ENTRA); pose = G.amostra('FrogArmature|Frog_Idle', 0); J = G.j
v3 = lambda *a: np.array(a, float)

# ── a forma: massas (centro, raios, inclinação em x) fundidas com raio k ──
CORPO = [
    (v3(0, 0.170, -0.315), v3(0.150, 0.094, 0.122), 0.45),   # anca
    (v3(0, 0.215, -0.170), v3(0.158, 0.118, 0.190), 0.42),   # barriga
    (v3(0, 0.262, 0.030), v3(0.178, 0.142, 0.185), 0.30),    # caixa do peito
    (v3(0, 0.235, 0.120), v3(0.150, 0.118, 0.130), 0.0),     # peito erguido
    (v3(0.118, 0.300, 0.120), v3(0.080, 0.078, 0.100), 0.2), # ombro
    (v3(0.108, 0.170, -0.290), v3(0.086, 0.074, 0.105), 0.4),# quadril
    (v3(0, 0.285, -0.130), v3(0.070, 0.082, 0.130), 0.50),   # lombo (a corcova do sapo sentado)
]
CABECA = [
    (v3(0, 0.330, 0.240), v3(0.172, 0.100, 0.175), 0.0),    # crânio
    (v3(0, 0.318, 0.375), v3(0.142, 0.072, 0.120), 0.10),    # focinho largo e curto
    (v3(0, 0.288, 0.330), v3(0.158, 0.058, 0.150), 0.0),     # mandíbula
    (v3(0.118, 0.372, 0.290), v3(0.066, 0.066, 0.078), 0.0), # a órbita
    (v3(0.120, 0.300, 0.235), v3(0.064, 0.066, 0.080), 0.0), # bochecha, atrás da boca
]
def elip(P, c, r, a):
    q = P - c; ca, sa = np.cos(a), np.sin(a); y = q[..., 1] * ca - q[..., 2] * sa; z = q[..., 1] * sa + q[..., 2] * ca
    x = q[..., 0] / r[0]; y = y / r[1]; z = z / r[2]; k0 = np.sqrt(x*x + y*y + z*z) + 1e-9; k1 = np.sqrt((x/r[0])**2 + (y/r[1])**2 + (z/r[2])**2) + 1e-9
    return k0 * (k0 - 1) / k1
def funde(a, b, k): h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def forma(P):
    Q = P.copy(); Q[..., 0] = np.abs(Q[..., 0]); d = None
    for L, k in ((CORPO, 0.05), (CABECA, 0.032)):
        g = None
        for c, r, a in L: e = elip(Q, c, r, a); g = e if g is None else funde(g, e, k)
        d = g if d is None else funde(d, g, 0.045)
    return d
def raio(c, D, fora=0.34):
    t = np.linspace(fora, 0.002, 90)[:, None]; d = forma(c + t[:, None, :] * D[None]) ; m = d < 0; i = np.where(m.any(0), m.argmax(0), len(t) - 1)
    a, b = t[i, 0], t[np.maximum(i - 1, 0), 0]
    for _ in range(18): h = (a + b) / 2; dentro = forma(c + h[:, None] * D) < 0; a = np.where(dentro, h, a); b = np.where(dentro, b, h)
    return c + a[:, None] * D

# ── os anéis: centro e o quanto o anel tomba para a ponta (graus) ──
ANEIS = [(v3(0, 0.185, -0.315), -74), (v3(0, 0.185, -0.315), -50), (v3(0, 0.187, -0.310), -27)]
ANEIS += [(v3(0, y, z), t) for y, z, t in ((0.195, -0.285, -12), (0.212, -0.215, -14), (0.228, -0.145, -14), (0.244, -0.075, -12), (0.258, -0.005, -10), (0.272, 0.060, -6), (0.285, 0.115, 0), (0.297, 0.160, 4))]
NC = len(ANEIS)
ANEIS += [(v3(0, y, z), t) for y, z, t in ((0.306, 0.195, 4), (0.310, 0.225, 2), (0.312, 0.255, 0), (0.312, 0.285, 0), (0.312, 0.315, 0), (0.311, 0.345, 4), (0.309, 0.365, 16), (0.307, 0.380, 32), (0.306, 0.385, 50), (0.305, 0.385, 70))]
NB, ND = 5, 8   # quadros de cada lado: barriga e dorso (o risco da boca e do flanco fica entre eles)
def linha(z):   # altura da troca de cor: risca da boca na cabeça (com o canto subindo), dobra do flanco no corpo
    return np.interp(z, [-0.42, -0.30, -0.15, 0.0, 0.11, 0.17, 0.215, 0.26, 0.33, 0.42, 0.52], [0.115, 0.118, 0.165, 0.205, 0.232, 0.262, 0.290, 0.281, 0.272, 0.277, 0.283])
def anel(c, tomba):
    a = np.radians(tomba); T = v3(0, -0.17 if c[2] > 0.34 else 0, 1); T /= np.linalg.norm(T)
    def dirs(f): R = np.stack([np.sin(f), -np.cos(f), 0 * f], 1); return R * np.cos(a) + T * np.sin(a)   # f: 0 embaixo, pi em cima
    f = np.linspace(0.02, np.pi - 0.02, 160); P = raio(c, dirs(f)); alvo = P[:, 1] - linha(P[:, 2]); i = int(np.argmax(alvo > 0)) or 60; f0 = np.clip(f[i], 0.5, 2.2)
    return np.concatenate([np.linspace(0, f0 - 0.05, NB + 1), np.linspace(f0 + 0.03, np.pi, ND + 1)]), dirs, f0
verts, faces = [], {'Green': [], 'Yellow': [], 'Linha': []}
L = []
for k, (c, t) in enumerate(ANEIS):
    f, dirs, f0 = anel(c, t); m = np.concatenate([-f[1:-1][::-1], f]); P = raio(c, dirs(m)); L.append(P)   # de baixo-esquerda… a volta inteira
n1 = NB + 1 + ND + 1; M = len(L[0]); meio = n1 - 2   # índice do ponto de baixo (f = 0)
for P in L: verts.append(P)
V = np.concatenate(verts)
def tipo(j):   # do quadro entre j e j+1: quão longe de baixo
    k = abs(j + 0.5 - meio); return 'Yellow' if k < NB else ('meio' if k < NB + 1 else 'Green')
for r in range(len(L) - 1):
    for j in range(M):
        a, b = r * M + j, r * M + (j + 1) % M; c, d = a + M, b + M; jj = j if j < M - 1 else M - 1
        t = tipo(j) if j < M - 1 and r > 1 else 'Green'
        if t == 'meio': t = 'Linha' if r >= NC + 1 else 'Green'
        for q in ((a, b, d), (a, d, c)): faces[t].append(q)
for r, k in ((0, 0), (len(L) - 1, 1)):   # tampas
    C = len(V); V = np.vstack([V, raio(ANEIS[r][0], v3(0, -0.17, 1)[None] / np.hypot(1, 0.17) if k else v3(0, 0, -1)[None])[0]]); mxx = r * M
    for j in range(M):
        a, b = mxx + j, mxx + (j + 1) % M; t = tipo(j) if j < M - 1 else 'Green'; t = {'meio': 'Linha' if k else 'Green'}.get(t, t); faces[t if k else 'Green'].append((a, b, C) if k else (b, a, C))

# ── pele da cabeça: risco da boca afundado, lábio de cima avançando um pouco ──
def soltas(nome): return [V[list(f)] for f in faces[nome]]
T = {n: soltas(n) for n in faces}

# ── olhos: globo grande saltado, pálpebra de cima e de baixo, pupila deitada para a frente e brilho ──
def globo(c, r, eixo, t0, t1, nl, na, achata=1.0, sobe=None):
    z = eixo / np.linalg.norm(eixo); x = np.cross(v3(0, 1, 0), z); x /= np.linalg.norm(x); y = np.cross(z, x); out = []
    def p(t, a): return c + r * (np.sin(t) * (np.cos(a) * x + np.sin(a) * y) + np.cos(t) * z * achata)
    for i in range(nl):
        u, w = t0 + (t1 - t0) * i / nl, t0 + (t1 - t0) * (i + 1) / nl
        for j in range(na):
            a, b = 2 * np.pi * j / na, 2 * np.pi * (j + 1) / na; A, B, C, D = p(u, a), p(w, a), p(w, b), p(u, b)
            if u > 1e-6: out.append([A, B, C]); out.append([A, C, D])
            else: out.append([A, B, C])
    return out, (x, y, z)
T['Red'], T['Black'], T['Brilho'] = [], [], []
for s in (1, -1):
    c = v3(0.127 * s, 0.396, 0.305); R = 0.061; eixo = v3(0.70 * s, 0.07, 0.71)
    g, (ex, ey, ez) = globo(c, R, eixo, 0, 1.75, 5, 12); T['Red'] += g
    # pálpebra: casca um pouco maior que o globo, cobrindo de trás até a linha de cima (olhar firme, caindo para a frente)
    corta = v3(-0.12 * s, 0.95, -0.28); corta /= np.linalg.norm(corta); g, _ = globo(c, R * 1.12, corta, 0, 1.20, 4, 12); T['Green'] += g
    baixo = v3(0.05 * s, -0.9, -0.1); g, _ = globo(c, R * 1.09, baixo / np.linalg.norm(baixo), 0, 0.95, 2, 12); T['Green'] += g
    # pupila: fenda em pé, com a curva do globo
    def na_bola(u, v, k): t = np.hypot(u, v); d = (u * ex + v * ey) / (t + 1e-9); return c + R * k * (np.sin(t) * d + np.cos(t) * ez)
    N = 8; B = [(0.25 * np.cos(a), 0.50 * np.sin(a)) for a in np.linspace(0, 2 * np.pi, N, endpoint=False)]
    for i in range(N):
        a, b = B[i], B[(i + 1) % N]; m0, m1 = [(0.55 * q[0], 0.55 * q[1]) for q in (a, b)]
        T['Black'] += [[na_bola(0, 0, 1.03), na_bola(*m0, 1.03), na_bola(*m1, 1.03)], [na_bola(*m0, 1.03), na_bola(*a, 1.03), na_bola(*b, 1.03)], [na_bola(*m0, 1.03), na_bola(*b, 1.03), na_bola(*m1, 1.03)]]
    q = [(-0.02, 0.10), (0.17, 0.10), (0.17, 0.33), (-0.02, 0.33)]; q = [na_bola(u + 0.06, w, 1.055) for u, w in q]; T['Brilho'] += [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]

# ── cinta de carteiro: bandoleira do ombro esquerdo ao quadril direito e a barrigueira que segura a bolsa ──
def corta_corpo(o, n, larg, folga, gros, N=24):
    """fita com espessura em volta do corpo, no plano que passa por o com normal n"""
    n = n / np.linalg.norm(n); u = np.cross(n, v3(0, 0, 1)); u /= np.linalg.norm(u); w = np.cross(n, u); a = np.linspace(0, 2 * np.pi, N, endpoint=False); D = np.cos(a)[:, None] * u + np.sin(a)[:, None] * w
    lados = [raio(o + n * k * larg / 2, D) + D * folga for k in (-1, 1)]; fora = [p + D * gros for p in lados]; out = []
    for i in range(N):
        j = (i + 1) % N
        for A, B in ((fora[0], fora[1]), (lados[0], fora[0]), (fora[1], lados[1])): out += [[A[i], B[j], B[i]], [A[i], A[j], B[j]]]
    return out
T['Alca'] = corta_corpo(v3(0, 0.25, 0.062), v3(0.55, 0.16, -0.80), 0.046, 0.004, 0.012)
T['Alca'] += corta_corpo(v3(0, 0.225, -0.185), v3(0, 0.34, 1.0), 0.040, 0.003, 0.011, 20)

# fivela de latão no peito, onde a bandoleira cruza a barriga: um quadro vazado com a ponta da correia
T['Fivela'] = []
def tijolo(c, ex, ey, ez, a, b, d):
    K = [c + ex * x * a / 2 + ey * y * b / 2 + ez * z * d / 2 for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
    for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)): T['Fivela'].extend([[K[q[0]], K[q[1]], K[q[2]]], [K[q[0]], K[q[2]], K[q[3]]]])
fd = v3(0.02, -0.62, 0.78); fd /= np.linalg.norm(fd); nb = v3(0.55, 0.16, -0.80); nb /= np.linalg.norm(nb); o = v3(0, 0.25, 0.062)
fd -= nb * (fd @ nb); fd /= np.linalg.norm(fd); fx = np.cross(nb, fd); fc = raio(o, fd[None])[0] + fd * 0.019
for k in (-1, 1): tijolo(fc + nb * k * 0.029, fx, nb, fd, 0.056, 0.011, 0.014); tijolo(fc + fx * k * 0.023, fx, nb, fd, 0.011, 0.062, 0.014)
tijolo(fc + fd * 0.004, fx, nb, fd, 0.046, 0.008, 0.008)

# ── pesos: do corpo de partida, na pose sentada ──
tris0, mats0 = G.malha(pose=pose); nm = [m['name'] for m in J['materials']]; Jn = [J['nodes'][n]['name'] for n in J['skins'][0]['joints']]
W = G.mundos(G.locais(pose)); IB = G.acc(J['skins'][0]['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); Mo = np.array([W[n] @ IB[k] for k, n in enumerate(J['skins'][0]['joints'])])
p0 = [p for p in J['meshes'][0]['primitives'] if nm[p['material']] in ('Green', 'Yellow')]
Xs, Ws = [], []
import re; PERNA = re.compile(r'^(Front(UpLeg|LowLeg|Foot)|Back(Leg|UpLeg|LowLeg|Foot))')
for p in p0:
    X = G.acc(p['attributes']['POSITION']).astype(float); jo = G.acc(p['attributes']['JOINTS_0']).astype(int); we = G.acc(p['attributes']['WEIGHTS_0']).astype(float)
    X = np.einsum('vij,vj->vi', np.einsum('vk,vkij->vij', we, Mo[jo]), np.c_[X, np.ones(len(X))])[:, :3] * E; D = np.zeros((len(X), len(Jn)))
    for k in range(4): np.add.at(D, (np.arange(len(X)), jo[:, k]), we[:, k])
    ok = ~np.array([bool(PERNA.match(Jn[i])) for i in D.argmax(1)]); Xs.append(X[ok]); Ws.append(D[ok])
Xs = np.concatenate(Xs); Ws = np.concatenate(Ws); Ws[:, [i for i, n in enumerate(Jn) if PERNA.match(n)]] = 0; Ws /= Ws.sum(1)[:, None]
iCab = Jn.index('Head')
def pesos(P):
    d = ((P[:, None] - Xs[None]) ** 2).sum(2); k = np.argsort(d, 1)[:, :14]; w = np.exp(-np.take_along_axis(d, k, 1) / (2 * 0.032 ** 2)) + 1e-9; w /= w.sum(1)[:, None]; R = np.einsum('vk,vkj->vj', w, Ws[k])
    top = np.argsort(-R, 1)[:, :4]; v = np.take_along_axis(R, top, 1); return top, v / v.sum(1)[:, None]
def ligar(P, top, v):   # da pose sentada (metros) à pose de ligação
    M = np.einsum('vk,vkij->vij', v, Mo[top]); return np.einsum('vij,vj->vi', np.linalg.inv(M), np.c_[P / E, np.ones(len(P))])[:, :3]
saida = {}
for n, lst in T.items():
    P = np.array(lst, float).reshape(-1, 3); u, inv = np.unique(np.round(P, 6), axis=0, return_inverse=True); I = inv.reshape(-1, 3); I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]
    if n in ('Red', 'Black', 'Brilho'): top = np.zeros((len(u), 4), int); top[:, 0] = iCab; v = np.zeros((len(u), 4)); v[:, 0] = 1
    else: top, v = pesos(u)
    saida[n] = (ligar(u, top, v), top, v, I, u)
# a pálpebra vai junto com o olho: rígida na cabeça
P, top, v, I, u = saida['Green']; perto = np.minimum(*[np.linalg.norm(u - v3(0.127 * s, 0.396, 0.305), axis=1) for s in (1, -1)]) < 0.0705
t2, v2 = top.copy(), v.copy(); t2[perto] = [iCab, 0, 0, 0]; v2[perto] = [1, 0, 0, 0]; saida['Green'] = (ligar(u, t2, v2), t2, v2, I, u)

# ── chapéus de dentro do glb: os mesmos, só levados até o alto da cabeça nova ──
topo = raio(v3(0, 0.31, 0.235), v3(0, 1, 0)[None])[0][1]; SOBE = topo - 0.418
for p in J['meshes'][0]['primitives']:
    n = nm[p['material']]
    if n not in ('Coroa', 'Gema', 'GemaAzul', 'Quepe', 'Aba', 'Distintivo', 'Petala', 'Miolo'): continue
    X = G.acc(p['attributes']['POSITION']).astype(float); X = np.einsum('vij,vj->vi', np.einsum('vk,vkij->vij', G.acc(p['attributes']['WEIGHTS_0']).astype(float), Mo[G.acc(p['attributes']['JOINTS_0']).astype(int)]), np.c_[X, np.ones(len(X))])[:, :3] * E
    X[:, 1] += SOBE
    if n in ('Quepe', 'Aba', 'Distintivo'): X = (X - v3(0, 0.425, 0.225)) * 1.25; ca, sa = np.cos(-0.05), np.sin(-0.05); X = np.stack([X[:, 0], X[:, 1] * ca + X[:, 2] * sa, X[:, 2] * ca - X[:, 1] * sa], 1) + v3(0, 0.411, 0.240)
    top = np.tile([iCab, 0, 0, 0], (len(X), 1)); v = np.tile([1., 0, 0, 0], (len(X), 1)); saida[n] = (ligar(X, top, v), top, v, np.arange(len(X)).reshape(-1, 3), X)

# ── manchas: esferas na pose de ligação (o shader corta a pele com elas). Acompanham o volume: máscara do olho, dorso, lombo e quadril ──
def na_pele(x, z, lado=None):   # sobre o dorso, em (x, z); com lado, na lateral, à altura dada
    if lado is None: P = raio(v3(x, 0.20, z), v3(0, 1, 0)[None])[0]
    else: P = raio(v3(0, lado, z), v3(np.sign(x), 0, 0)[None])[0]
    t, v = pesos(P[None]); return ligar(P[None], t, v)[0]
esc = float(1 / np.linalg.norm(ligar(v3(0, .3, 0)[None], *pesos(v3(0, .3, 0)[None])) - ligar(v3(0, .31, 0)[None], *pesos(v3(0, .3, 0)[None]))) * 0.01 / E)
ms = []
for s, d in ((1, 0), (-1, 0.018)):
    for x, z, r in ((0.055, -0.33, 0.030), (0.100, -0.235, 0.036), (0.040, -0.175, 0.030), (0.112, -0.115, 0.034), (0.050, -0.045, 0.036), (0.125, 0.015, 0.028), (0.070, 0.085, 0.030), (0.022, 0.150, 0.017), (0.085, 0.175, 0.019)): ms.append([*na_pele(s * (x + d * .5), z + d), r / E / esc])
    for z, y, r in ((0.480, 0.332, 0.008), (0.205, 0.338, 0.019), (-0.02, 0.262, 0.019), (-0.10, 0.235, 0.022)): ms.append([*na_pele(s, z, y), r / E / esc])
# a lateral azul: do sovaco à virilha, logo acima da barriga (linha quebrada na pose de ligação, a mesma dos dois lados)
fl = [na_pele(1, z, y) for z, y in ((0.07, 0.238), (-0.01, 0.220), (-0.09, 0.202), (-0.17, 0.176), (-0.25, 0.150))]; fl = [[float('%.7g' % abs(c)) if i == 0 else float('%.7g' % c) for i, c in enumerate(p)] for p in fl]
json.dump({'escala': esc, 'flanco': {'r': float('%.7g' % (0.024 / E / esc)), 'pontos': fl}, 'manchas': [[float('%.7g' % c) for c in m] for m in ms]}, open(MANCHAS, 'w'))

# ── grava: cenas, ossos e animações como estavam; malhas novas ──
j = json.loads(json.dumps(J)); usa = set()
for a in j['animations']:
    for q in a['samplers']: usa |= {q['input'], q['output']}
usa.add(j['skins'][0]['inverseBindMatrices']); B = bytearray(); bv, ac, troca = [], [], {}
def bloco(b, alvo=None):
    while len(B) % 4: B.append(0)
    o = len(B); B.extend(b); v = {'buffer': 0, 'byteOffset': o, 'byteLength': len(b)}; bv.append({**v, 'target': alvo} if alvo else v); return len(bv) - 1
for i in sorted(usa):
    a = {k: x for k, x in j['accessors'][i].items() if k not in ('bufferView', 'byteOffset')}; a['bufferView'] = bloco(G.acc(i).tobytes()); troca[i] = len(ac); ac.append(a)
for a in j['animations']:
    for q in a['samplers']: q['input'] = troca[q['input']]; q['output'] = troca[q['output']]
j['skins'][0]['inverseBindMatrices'] = troca[j['skins'][0]['inverseBindMatrices']]
def acc(arr, ct, tp, alvo, mm=False):
    a = {'bufferView': bloco(arr.tobytes(), alvo), 'componentType': ct, 'count': len(arr), 'type': tp}
    if mm: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
    ac.append(a); return len(ac) - 1
prims, mats, conta = [], [], {}
for n, (P, top, v, I, u) in saida.items():
    conta[n] = len(I); mats.append({'name': n}); N = np.zeros_like(u); f = np.cross(u[I[:, 1]] - u[I[:, 0]], u[I[:, 2]] - u[I[:, 0]])
    for k in range(3): np.add.at(N, I[:, k], f)
    N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
    prims.append({'attributes': {'POSITION': acc(P.astype(np.float32), 5126, 'VEC3', 34962, True), 'NORMAL': acc(N.astype(np.float32), 5126, 'VEC3', 34962), 'JOINTS_0': acc(top.astype(np.uint8), 5121, 'VEC4', 34962), 'WEIGHTS_0': acc(v.astype(np.float32), 5126, 'VEC4', 34962)}, 'indices': acc(I.reshape(-1).astype(np.uint16)[:, None], 5123, 'SCALAR', 34963), 'material': len(mats) - 1})
j['meshes'][0]['primitives'] = prims; j['materials'] = mats; j['accessors'] = ac; j['bufferViews'] = bv
while len(B) % 4: B.append(0)
j['buffers'] = [{'byteLength': len(B)}]; js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
open(SAI, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(B)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(B), b'BIN\x00') + bytes(B))
print('triângulos', sum(conta.values()), conta, '| bytes', 28 + len(js) + len(B), '| topo da cabeça', round(topo, 3), '| manchas', len(ms), 'escala', round(esc, 2))
