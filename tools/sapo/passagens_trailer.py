# As passagens do trailer, em pixel do jogo: a tela inteira, 5 quadros a 12 por segundo, sem esmaecer, sem zoom, sem desfoque e sem deslizar liso. Chamado por montar-trailer.mjs.
#   carta: o envelope fecha, o carimbo do correio bate e ele abre na cena nova. folha: a vitória-régia passa com o sapo pulando nela. xadrez: blocos grandes, da esquerda para a direita.
#   Nos quadros 1 e 2 a tela está tapada: é ali que a cena troca, na batida da música.   python3 passagens_trailer.py <largura> <altura> <saída>
import math, os, sys
from PIL import Image
P = [tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (255,) for h in '000000 1d2b53 7e2553 008751 ab5236 5f574f c2c3c7 fff1e8 ff004d ffa300 ffec27 00e436 29adff 83769c ff77a8 ffccaa'.split()]
NADA = (0, 0, 0, 0)
CARIMBO = '''
......0000......
.....044440.....
.....049440.....
.....044420.....
......0440......
......0420......
.....044420.....
...0044444200...
..044444444420..
..044444444420..
.00000000000000.
.05555555555550.
.01111111111110.
.00000000000000.
'''.split()
SAPINHO = ['..88......88..', '.8..8....8..8.', '.8.88888888.8.', '.88........88.', '8............8', '8..8......8..8', '8...888888...8', '.8..........8.', '..8888888888..']
def gruda(px, W, H, mapa, x0, y0, e):
    for j, l in enumerate(mapa):
        for i, c in enumerate(l):
            if c == '.': continue
            for a in range(e):
                for b in range(e):
                    x, y = x0 + i * e + a, y0 + j * e + b
                    if 0 <= x < W and 0 <= y < H: px[x, y] = P[int(c, 16)]
def marca(px, W, H, cx, cy, e, so=None):
    """a marca do correio: dois anéis tortos de tinta vermelha, o sapo no meio e três ondas do lado"""
    r = 13 * e
    for y in range(max(0, cy - r), min(H, cy + r + 1)):
        for x in range(max(0, cx - r), min(W, cx + 30 * e)):
            a, b = (x - cx) // e, (y - cy) // e; d = math.hypot(a, b); falha = (a * 7 + b * 13) % 11 == 0
            onda = a > 13 and b % 6 == (1 if a // 4 % 2 else 2) and abs(b) < 9
            if (11.5 <= d < 13 or 9.5 <= d < 10.3 or onda) and not falha and (so is None or so(x, y)): px[x, y] = P[8]
    if so is None or so(cx, cy): gruda(px, W, H, SAPINHO, cx - 7 * e, cy - 4 * e, e)
def envelope(W, H, f):
    """f: quanto cada aba entra na tela (1 = fechado)"""
    i = Image.new('RGBA', (W, H), NADA); px = i.load(); g = 2 if W < 400 else 3; B = 4 * g
    topo, pe, lado = .6 * H * f, .56 * H * f, .56 * W * f
    def aba(x, y):
        # de cima para baixo: a tampa, a de baixo e as dos lados. Devolve (aba, distância até a beirada dela)
        u = 1 - abs(x + .5 - W / 2) / (W / 2); v = 1 - abs(y + .5 - H / 2) / (H / 2); a = topo * min(1, u * 1.02 + .02) - y
        if a >= 0: return 0, a
        b = pe * min(1, u * 1.02 + .02) - (H - 1 - y)
        if b >= 0: return 1, b
        c = lado * min(1, v * 1.02 + .02) - min(x, W - 1 - x)
        return (2 if x < W / 2 else 3, c) if c >= 0 else (None, 0)
    for y in range(H):
        for x in range(W):
            q, d = aba(x, y)
            if q is None:
                # a sombra das abas, em xadrez de blocos
                if aba(x, y - B)[0] is not None and (x // B + y // B) % 2: px[x, y] = P[0]
                continue
            xz = (x // g + y // g) % 2
            px[x, y] = P[0] if d < g else P[7] if d < 2 * g else P[(7, 15, 15, 15)[q]] if q != 1 or not xz else P[7]
            if q == 3 and xz and d >= 2 * g: px[x, y] = P[9 if (x // g) % 4 == 0 and (y // g) % 4 == 0 else 15]
            m = min(x, y, W - 1 - x, H - 1 - y)   # a tarja do correio aéreo
            if m < B: px[x, y] = P[(8, 7, 12, 7)[((x + y) // B) % 4]]
            elif m < B + g: px[x, y] = P[0]
    return i, aba
def carta(W, H):
    e = 2 if W < 400 else 4; cx, cy = W // 2, int(H * .5); Q = []
    Q.append(envelope(W, H, .55)[0])
    a, _ = envelope(W, H, 1.0); gruda(a.load(), W, H, CARIMBO, cx - 8 * 2 * e, cy - 21 * e, 2 * e); Q.append(a)
    b, _ = envelope(W, H, 1.0); marca(b.load(), W, H, cx, cy, e); gruda(b.load(), W, H, CARIMBO, cx - 8 * 2 * e, cy - 52 * e, 2 * e); Q.append(b)
    c, aba = envelope(W, H, .62); Q.append(c); Q.append(envelope(W, H, .22)[0])
    return Q
def folha(W, H, sapo):
    R = math.hypot(W, H) * .56; g = 2 if W < 400 else 3; B = 4 * g; Q = []; luz = (-.6, .8)
    for k, cx in enumerate((W * .55 - R, W * .46, W * .54, W * .45 + R, W * .84 + R)):
        i = Image.new('RGBA', (W, H), NADA); px = i.load(); cy = H * .5; gira = .5 + k * .22
        for y in range(H):
            for x in range(W):
                X, Y = (x // g + .5) * g, (y // g + .5) * g; dx, dy = X - cx, Y - cy; d = math.hypot(dx, dy); t = math.atan2(dy, dx) - gira
                if d > R:
                    if d < R + 2 * B and (x // B + y // B) % 2: px[x, y] = P[12]
                    elif d < R + B / 2: px[x, y] = P[7]
                    continue
                s = t / (2 * math.pi) * 14; n = math.floor(s); u = s - n; m = (n + .5) / 14 * 2 * math.pi + gira; l = math.cos(m) * luz[0] - math.sin(m) * luz[1]; xz = (x // g + y // g) % 2
                c = 3 if l > .2 else (3 if xz else 1) if l > -.35 else 1   # escura, para o sapo saltar dela
                arco = min(u, 1 - u) * d * 2 * math.pi / 14
                if arco < g * .8 and d > R * .08: c = 11                       # as nervuras
                elif d > R * .45 and abs(u - .5) * d * 2 * math.pi / 14 < g * .6: c = 3 if c == 1 else 11
                if d > R - B: c = 2
                elif d > R - 1.6 * B: c = 14 if l > -.3 else 2                                 # a borda virada para cima, rosa por fora
                px[x, y] = P[c]
        for a, b in ((.3, .35), (2.1, .6), (3.6, .45), (4.9, .7)):                                # gotas
            gx, gy = int(cx + math.cos(a + gira) * R * b), int(cy + math.sin(a + gira) * R * b); gruda(px, W, H, ['.cc.', 'c7cc', 'cccc', '.cc.'], gx, gy, g)
        # o sapo agacha, salta, voa e pousa do outro lado
        q, sx, alto = ((0, .2, 0), (2, .34, .04), (4, .5, .15), (6, .7, .2), (9, .86, .04))[k]; s = sapo(q)
        x0, y0 = int(W * sx - s.width / 2), int(H * .56 - s.height * .8 - alto * H)
        if k and k < 4 and alto:                                                                  # a sombra dele na folha
            for y in range(int(H * .56), int(H * .56) + 3 * g):
                for x in range(x0 + s.width // 4, x0 + s.width * 3 // 4):
                    if 0 <= x < W and px[x, y][3] and (x // g + y // g) % 2: px[x, y] = P[0]
        i.alpha_composite(s, (max(0, x0), y0), (max(0, -x0), 0)); Q.append(i)
    return Q
CARTINHA = '''
77777777777777
7f7777777777f7
77f77777777f77
777f777777f777
7777f7887f7777
77777888877777
77777788777777
77777777777777
ffffffffffffff
'''.split()
def xadrez(W, H):
    """blocos de 80 pontos, com uma cartinha em metade deles: entra metade, tapa a tela, e saem na mesma ordem"""
    L = 80; Q = []
    for k in range(5):
        i = Image.new('RGBA', (W, H), NADA); px = i.load()
        for y in range(H):
            for x in range(W):
                a, b = x * 2 // L, y * 2 // L; impar = (a + b) % 2
                tem = k in (1, 2) or (k == 0 and not impar and a * L < W) or (k == 3 and impar) or (k == 4 and impar and a * L >= W)
                if tem:
                    u, v = x * 2 % L // 2, y * 2 % L // 2; c = 1 if impar else 3
                    px[x, y] = P[0 if max(u, v) > L // 2 - 3 else 13 if impar and min(u, v) < 2 else 11 if min(u, v) < 2 else c]
        for a in range(W * 2 // L + 1):
            for b in range(H * 2 // L + 1):
                x, y = a * L // 2 + 5, b * L // 2 + 10
                if (a + b) % 2 == 0 and x < W and y < H and px[x, y][3]: gruda(px, W, H, CARTINHA, x, y, 2)
        Q.append(i)
    return Q
if __name__ == '__main__':
    W, H, sai = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]; tira = Image.open(f'{os.path.dirname(os.path.abspath(__file__))}/../../site/img/sapo-cortina.webp').convert('RGBA')   # o pulo, gravado do modelo por gravar-sapinho-site.mjs
    pulo = lambda q: tira.crop((q * 120, 0, q * 120 + 120, 92))
    for nome, Q in (('carta', carta(W // 2, H // 2)), ('folha', folha(W // 2, H // 2, pulo)), ('xadrez', xadrez(W // 2, H // 2))):
        for k, i in enumerate(Q): i.resize((W, H), 0).save(f'{sai}/{nome}{k}.png')
