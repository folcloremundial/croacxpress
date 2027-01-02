# A lua de prata da abertura do site, chamada por gravar-abertura-site.mjs. Ponto a ponto: relevo de verdade (crateras com parede, borda e raios) iluminado do alto à esquerda, e a passagem entre as cores em xadrez
import math
P = [tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) for h in '000000 1d2b53 7e2553 008751 ab5236 5f574f c2c3c7 fff1e8 ff004d ffa300 ffec27 00e436 29adff 83769c ff77a8 ffccaa'.split()]
B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
def bay(x, y): return (B[(x & 3) + (y & 3) * 4] + .5) / 16
def hs(a, b, s=0): v = math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return v - math.floor(v)
def rui(x, y, s=0):
    i, j = math.floor(x), math.floor(y); f, g = x - i, y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g)
    return (hs(i, j, s) * (1 - f) + hs(i + 1, j, s) * f) * (1 - g) + (hs(i, j + 1, s) * (1 - f) + hs(i + 1, j + 1, s) * f) * g
def fbm(x, y, s=0): return .55 * rui(x, y, s) + .3 * rui(x * 2.1, y * 2.1, s + 1) + .15 * rui(x * 4.3, y * 4.3, s + 2)
# crateras: x, y no disco (-1 a 1, y para cima), raio. As grandes à mão, as pequenas espalhadas
GR = [(-.34, .30, .21), (.33, .44, .125), (.42, -.12, .17), (-.08, -.46, .19), (-.60, -.18, .115), (.10, .10, .085), (.66, .22, .09), (-.16, .70, .09), (.30, -.62, .09), (-.46, -.56, .085), (.05, .44, .055), (-.66, .30, .06), (.70, -.38, .07)]
def pequenas():
    o = []; k = 0
    while len(o) < 46 and k < 900:
        k += 1; x, y, r = hs(k, 1) * 2 - 1, hs(k, 2) * 2 - 1, .02 + .032 * hs(k, 3) ** 2
        if x * x + y * y < .86 and all(math.hypot(x - a, y - b) > c * 1.15 + r for a, b, c in GR + o): o.append((x, y, r))
    return o
CR = GR + pequenas()
def altura(x, y):
    """relevo em unidades do raio; cada cratera é funda no meio, com borda alta que se desfaz para fora"""
    h = .035 * fbm(x * 5 + 3, y * 5 + 7, 5) + .012 * rui(x * 17, y * 17, 9)
    for a, b, r in CR:
        # perto da beirada do disco a cratera aparece achatada na direção do raio
        d0 = math.hypot(a, b); u = (a / d0, b / d0) if d0 > .01 else (1, 0); q = math.sqrt(max(.12, 1 - d0 * d0)); dx, dy = x - a, y - b; rr = (dx * u[0] + dy * u[1]) / q; tt = -dx * u[1] + dy * u[0]; d = math.hypot(rr, tt) / r
        if d < 1.7:
            fundo = .30 * r
            if d < .72: h -= fundo * .8
            elif d < 1: h += -fundo * .8 + fundo * 1.5 * (d - .72) / .28
            else: h += fundo * .7 * (1 - (d - 1) / .7) ** 2
            if r > .15 and d < .2: h += fundo * .7 * (1 - d / .2)   # o pico do meio das grandes
    return h
def lua(im, cx, cy, R):
    W, H = im.size; px = im.load(); luz = (-.5, .52, .72); s = math.sqrt(sum(c * c for c in luz)); luz = [c / s for c in luz]
    # halo em degraus: cada anel com uma cor e uma trama, do cheio ao ralo
    # (até onde vai, cor de cima, cor de baixo, quanto da de cima)
    A = [(1.045, 6, 13, .5), (1.12, 13, 1, .8), (1.24, 13, 1, .5), (1.4, 13, 1, .25), (1.62, 13, 1, .125), (1.95, 13, 1, .0625)]
    ram = [(.0, 1), (.2, 13), (.46, 6), (.74, 7)]
    e = 1.3 / R
    for y in range(H):
        for x in range(W):
            u, v = (x + .5 - cx) / R, (cy - y - .5) / R; d = math.hypot(u, v); b = bay(x, y)
            if d >= 1:
                for raio, c, f0, dens in A:
                    if d < raio: px[x, y] = P[c if b < dens else f0] + (255,) if b < dens or px[x, y][:3] not in (P[7], P[10], P[12]) else px[x, y]; break
                continue
            z = math.sqrt(1 - d * d); hx = (altura(u + e, v) - altura(u - e, v)) / (2 * e); hy = (altura(u, v + e) - altura(u, v - e)) / (2 * e)
            n = (u * .8 - hx * 1.25, v * .8 - hy * 1.25, z * .8 + .2); k = math.sqrt(sum(c * c for c in n)); l = sum(a * c for a, c in zip(n, luz)) / k
            # mares: as manchas escuras e largas. Raios claros saem da cratera de baixo
            m = fbm(u * 1.7 + 4.2, v * 1.7 + 1.3, 3); mar = max(0, min(1, (m - .5) / .07)); a, c = u + .08, v + .46; rr = math.hypot(a, c); raio = .1 if .2 < rr < .95 and math.sin(math.atan2(c, a) * 11 + 1) > .86 - .1 * hs(int(rr * 20), 4) else 0
            t = .16 + .82 * l - .17 * mar + raio + (fbm(u * 9, v * 9, 8) - .5) * .16
            if d > .965 and u * luz[0] + v * luz[1] > .2: t += .25   # fio de luz na beirada
            i = max((j for j, (q, _) in enumerate(ram) if t >= q), default=0)
            if i + 1 < len(ram):
                q0, q1 = ram[i][0], ram[i + 1][0]; f = (t - q0) / (q1 - q0); f = 0 if f < .42 else (f - .42) / .58 * .9; i += f > b
            px[x, y] = P[ram[i][1]] + (255,)
    # nuvens finas na frente: faixas com a barriga reta, mais ralas nas pontas
    N = [(.25, -.40, 1.3, .17, 1, 13), (-.75, -.68, .9, .14, 1, 13), (1.02, .2, .66, .11, 1, 13), (-1.1, .16, .5, .09, 1, 13)]
    for k, (nx, ny, nl, na, esc, cla) in enumerate(N):
        for y in range(H):
            for x in range(W):
                u, v = ((x + .5 - cx) / R - nx) / nl, ((cy - y - .5) / R - ny)
                if abs(u) >= 1: continue
                g = 1 - u * u; topo = na * g ** .7 * (.1 + 1.9 * max(0, fbm(u * nl * 6 + k * 9, k * 3.1, 6) - .18)); base = -na * .22 * g
                if not base < v < topo: continue
                f = (v - base) / (topo - base); b = bay(x, y)
                if g < .45 and b > g / .45: continue
                px[x, y] = P[cla if f > .74 or (f > .45 and b < .5) else esc] + (255,)
def trocar(im, lx, ly):
    """tira a lua e o halo lisos do jogo (as estrelas de longe ficam) e desenha esta no mesmo lugar. lx, ly: de -1 a 1, como em CENAS"""
    W, H = im.size; cx, cy, R = (lx + 1) / 2 * W, (1 - ly) / 2 * H, .1 / math.tan(math.radians(13.5)) * H / 2; p = im.load()
    for y in range(H):
        for x in range(W):
            d = math.hypot(x + .5 - cx, y + .5 - cy)
            if d < R * 3.5 and p[x, y][:3] != P[1] and not (p[x, y][:3] in (P[7], P[10], P[12]) and d > R * 1.3): p[x, y] = P[1] + (255,)
    lua(im, cx, cy, R); return im
