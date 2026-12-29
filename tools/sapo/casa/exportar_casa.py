# Exporta os móveis e as comidas da folha aprovada (folha_casa.py) para o jogo: sapo/assets/casa.bin + casa.json.
# Mesmo caminho dos moradores: posição e cores por vértice; a textura (veio, pintas, xadrez, anéis, raios) é
# recalculada no shader do jogo (js/casa.js) com as mesmas fórmulas da folha, na posição local de cada malha.
# Rodar: python3 tools/sapo/casa/exportar_casa.py
import os, sys, json, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import folha_casa as F

# cada padrão vira uma função que também carrega (tipo, parâmetros) para o shader
def marca(fn, tipo, *p):
    fn.spec = (tipo, [float(x) for x in p] + [0.0] * (4 - len(p))); return fn
_l, _p, _x, _a, _r = F.listras, F.pintas, F.xadrez, F.aneis, F.raios
F.listras = lambda eixo, freq, larg, onda=0.0: marca(_l(eixo, freq, larg, onda), 1 + 16 * int(eixo), freq, larg, onda)
F.pintas = lambda passo, raio_, sem=0, dens=0.45: marca(_p(passo, raio_, sem, dens), 2, passo, raio_, sem, dens)
F.xadrez = lambda p: marca(_x(p), 3, p)
F.aneis = lambda cx, cz, freq, larg: marca(_a(cx, cz, freq, larg), 4, cx, cz, freq, larg)
F.raios = lambda cx, cz, n, larg: marca(_r(cx, cz, n, larg), 5, cx, cz, n, larg)
F.veio = lambda eixo, freq=9, larg=0.07: F.listras(eixo, freq, larg, onda=0.04)

SOMBRA = {'normal': 0, 'claro': 1, 'chapado': 2}
FUNCAO = {'CAMA DE VITÓRIA-RÉGIA': 'cama', 'POLTRONA DE COGUMELO': 'sentar', 'BANQUINHO DE TOCO': 'sentar', 'SOFÁ DE MUSGO': 'sentar',
          'FOGÃO A LENHA': 'fogao', 'ARMÁRIO DA COZINHA': 'armario', 'ESTANTE DE LIVROS': 'estante', 'RELÓGIO DE PÊNDULO': 'relogio',
          'BAÚ DE CARTAS': 'bau', 'GUARDA-ROUPA': 'guardaroupa', 'BANHEIRA DE CONCHA': 'banheira', 'VITROLA': 'vitrola',
          'REDE DE DORMIR': 'cama', 'LUMINÁRIA DE COGUMELO': 'luz', 'TAPETE DE CROCHÊ': 'tapete'}

pos, cor, tipo, pad, itens = [], [], [], [], {'moveis': [], 'comidas': []}
N = 0
def exportar(lista, grupo, extra):
    global N
    for it in lista:
        nome, fn = it[0], it[2]
        o = fn(); tris, cores = o.pronto()
        # brilhos soltos (vaga-lumes da luminária) viram cubinhos acesos
        for p, c in o.px:
            b = F.caixa(p, (0.07, 0.07, 0.07)); tris = np.concatenate([tris, b]); cores = cores + [[c, c, 'chapado']] * len(b)
        tris = tris.astype(np.float32)
        lo, hi = tris.reshape(-1, 3).min(0), tris.reshape(-1, 3).max(0)
        n = len(tris) * 3
        for k, c in enumerate(cores):
            alt = c[3] if len(c) > 3 else (255, 255)
            sp = getattr(c[4], 'spec', None) if len(c) > 4 else None
            if len(c) > 4 and sp is None: raise SystemExit(f'padrão sem spec em {nome}')
            t, prm = sp if sp else (0, [0.0] * 4)
            for _ in range(3):
                cor.append((c[0], c[1], alt[0], alt[1])); tipo.append((t, SOMBRA[c[2]])); pad.append(prm)
        pos.append(tris.reshape(-1, 3))
        id_ = fn.__name__
        itens[grupo].append({'id': id_, 'nome': nome, 'off': N, 'n': n, 'min': [round(float(v), 3) for v in lo], 'max': [round(float(v), 3) for v in hi], **extra(it)})
        print(f'{grupo:8s} {id_:12s} {len(tris):5d} tri')
        N += n

exportar(F.MOVEIS, 'moveis', lambda it: {'preco': it[1], 'funcao': FUNCAO.get(it[0], 'enfeite')})
exportar(F.COMIDAS, 'comidas', lambda it: {'tipo': it[1], 'ingr': F.INGR[it[0]]})

P = np.concatenate(pos).astype(np.float32)
A = np.array(cor, np.uint8)
# tipo do padrão: bits 0-3 forma (1 listras, 2 pintas, 3 xadrez, 4 anéis, 5 raios), 4-5 eixo das listras; 6-7 sombra
T = np.array([t | (s << 6) for t, s in tipo], np.uint8)
D = np.array(pad, np.float32)
assert len(P) == len(A) == len(T) == len(D) == N
saida = os.path.join(AQUI, '..', '..', '..', 'sapo', 'assets')
with open(os.path.join(saida, 'casa.bin'), 'wb') as f:
    f.write(P.tobytes()); f.write(D.tobytes()); f.write(A.tobytes()); f.write(T.tobytes())
itens['_'] = {'vertices': N, 'pos': 0, 'pad': N * 12, 'cor': N * 28, 'tipo': N * 32}
with open(os.path.join(saida, 'casa.json'), 'w') as f: json.dump(itens, f, ensure_ascii=False, separators=(',', ':'))
print('vértices', N, 'bytes', N * 33)
