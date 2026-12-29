#!/usr/bin/env python3
"""Banco de vozes do Correio do Brejo: recorta gravações CC0 (sapo/CREDITOS.md) e monta sapo/assets/vozes.mp3 + vozes.json.
   python3 montar-vozes.py <pasta com as gravações, uma subpasta x-<nome da página> cada> <pasta de saída>
Cada morador tem de 4 a 7 sons próprios; o jogo escolhe um por palavra e desenha a entonação da frase (sapo/js/som.js)."""
import sys, glob, json, subprocess
import numpy as np
SR = 22050; DE, SAI = sys.argv[1:3]
def ler(nome):
    f = [g for g in glob.glob(f'{DE}/x-*/**/{nome}', recursive=True) if '/._' not in g][0]
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, '<f4').astype(float)
def tom(x, k): n = int(len(x) / k); return np.interp(np.arange(n) * k, np.arange(len(x)), x)
def banda(x, lo, hi):   # corta fora da faixa que o alto-falante do celular toca, com rampa suave
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1; return np.fft.irfft(X / np.sqrt(1 + (lo / f) ** 6) / np.sqrt(1 + (f / hi) ** 6), len(x))
def realce(x, f0, g):   # presença: levanta os médios
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1; return np.fft.irfft(X * (1 + (g - 1) * np.exp(-np.log2(f / f0) ** 2 / 0.8)), len(x))
def ativo(x, piso=0.06):   # tira o silêncio das pontas
    e = np.sqrt(np.convolve(x * x, np.ones(220) / 220, 'same')); i = np.where(e > e.max() * piso)[0]; return x[max(0, i[0] - 60):i[-1] + 200]
def limpa(x, k=1.5):   # tira o chiado de fundo pelo trecho mais quieto (subtração espectral)
    n = 512; h = 128; w = np.hanning(n); x = np.pad(x, n); F = np.array([np.fft.rfft(x[i:i + n] * w) for i in range(0, len(x) - n, h)]); A = np.abs(F); vivos = A[A.sum(1) > 1e-3]
    r = np.percentile(vivos, 12, axis=0); G = np.clip(1 - k * r / (A + 1e-9), 0.05, 1); y = np.zeros(len(x)); [y.__setitem__(slice(i * h, i * h + n), y[i * h:i * h + n] + np.fft.irfft(F[i] * G[i]) * w) for i in range(len(F))]; return y[n:-n] / 1.5
def pontas(x, a=0.008, b=0.05): x = x.copy(); na, nb = int(a * SR), min(int(b * SR), len(x) // 2); x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb) ** 1.5; return x
def eco(x, t=0.09, g=0.45, n=5): y = np.concatenate([x, np.zeros(int(SR * t * n))]); [y.__setitem__(slice(int(SR * t * k * 1.13 ** k), None), y[int(SR * t * k * 1.13 ** k):] + np.concatenate([x, np.zeros(len(y))])[:len(y) - int(SR * t * k * 1.13 ** k)] * g ** k) for k in range(1, n) if int(SR * t * k * 1.13 ** k) < len(y)]; return y
def bate(x, hz, f): t = np.arange(len(x)) / SR; return x * (1 - f * (0.5 + 0.5 * np.sin(2 * np.pi * hz * t)))
def T(nome, k=1.0, a=0, b=9, lo=180, hi=6500, chiado=1.3, max_=0.6):
    x = ler(nome)[int(a * SR):int(b * SR)]; x = limpa(x, chiado) if chiado else x; x = ativo(banda(tom(x, k), lo, hi)); return pontas(x[:int(max_ * SR)])
def soma(a, b, g): n = max(len(a), len(b)); return np.pad(a / np.abs(a).max(), (0, n - len(a))) + g * np.pad(b / np.abs(b).max(), (0, n - len(b)))
def golpes(nome, n, dur, k=1.0, **o):   # separa os n golpes mais fortes de uma gravação comprida
    x = limpa(ler(nome), 1.3); e = np.convolve(x * x, np.ones(900) / 900, 'same'); r = []
    for _ in range(n): i = int(np.argmax(e)); a = max(0, i - int(dur * 0.4 * SR)); r.append(a); e[max(0, a - int(dur * .3 * SR)):a + int(dur * 1.2 * SR)] = 0
    return [pontas(ativo(banda(tom(x[a:a + int(dur * SR)], k), o.get('lo', 180), o.get('hi', 6500)), 0.08)) for a in sorted(r)]
# ── a voz desenhada: harmônicos com o brilho da boca do bicho (a mesma ideia da garganta dos sapos em som.js), por cima da gravação dele ──
rs = np.random.default_rng(7)
def curva(pts, n): return np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(pts)), pts)
def boca(tons, dur, formas, sopro=0.0, treme=(0, 0), ataque=0.012, solta=0.05, harm=14):
    """tons: altura da voz ao longo do som (Hz) · formas: [(Hz do começo, Hz do fim, largura, força)] · sopro: ar junto · treme: (Hz, fundo)"""
    n = int(dur * SR); f = curva(tons, n); ph = 2 * np.pi * np.cumsum(f) / SR; u = np.linspace(0, 1, n); y = np.zeros(n)
    for h in range(1, harm + 1):
        fh = f * h; y += np.sin(ph * h) * (0.1 / h + sum(g * np.exp(-((fh - (a + (b - a) * u)) / w) ** 2 / 2) for a, b, w, g in formas)) * (fh < 9000)
    if sopro: y += sopro * banda(rs.standard_normal(n), 700, 3800) * np.abs(y).max() * 1.2
    if treme[0]: y *= 1 - treme[1] * (0.5 + 0.5 * np.sin(2 * np.pi * treme[0] * np.arange(n) / SR))
    return pontas(y, ataque, solta)
def junto(*l):   # (som, quando, força): cola sons no tempo
    n = max(int(q * SR) + len(x) for x, q, _ in l); y = np.zeros(n); [y.__setitem__(slice(int(q * SR), int(q * SR) + len(x)), y[int(q * SR):int(q * SR) + len(x)] + x / np.abs(x).max() * g) for x, q, g in l]; return y
# tatu: focinho no chão. Fungada de verdade (ouriço, o parente de focinho que mais funga) e um "nhuf" de nariz tapado
FUNGA = golpes('ex1.mp3', 5, .13, 1.12, lo=900, hi=5200); CAVA = golpes('dig_underground_1.mp3', 4, .15, 1.25, lo=260, hi=4800)
nhuf = lambda a, b, d: boca([a, b], d, [(420, 340, 130, 1), (1250, 1050, 170, .5), (2500, 2300, 260, .16)], sopro=.1, treme=(34, .35))
# tartaruga: velhinha de pescoço comprido. Suspiro que sai do casco e voz rachada, bem devagar
rach = lambda a, b, d: junto((T('breath.ogg', 1.25, chiado=0, lo=600, hi=4200, max_=.3), 0, .16), (boca([a * .94, a, b], d, [(620, 520, 150, 1), (1500, 1250, 200, .6), (2700, 2500, 300, .14)], sopro=.05, treme=(23, .6), ataque=.05, solta=.12), .05, 1))
# coruja: o pio redondo, quase uma flauta, e o trinado da corujinha-do-mato (gravação de pássaro da noite, uma oitava abaixo)
pio = lambda tons, d, v=0: boca(tons, d, [(tons[0], tons[0], 120, 1), (tons[0] * 2, tons[0] * 2, 90, .1)], sopro=.05, treme=(v, .25), ataque=.04, solta=.09, harm=3)
TRI = T('birdNight.wav', .47, a=0, b=.4, chiado=0, lo=300, hi=1500, max_=.62)
# lesma: gosma de verdade embaixo de uma voz molhada, com a boca que abre e fecha ("bluô") e uma bolha no fim
blu = lambda a, b, d, s: junto((T(s, .95, max_=.32), 0, .3), (boca([a, a * 1.12, b], d, [(420, 950, 170, 1), (900, 1900, 240, .45)], ataque=.03, solta=.1), .02, 1), (boca([420, 980], .05, [(700, 900, 300, 1)], harm=2), d * .86, .4))
# vaga-lume: zunido de asinha e um "tlim" de luz. mariposa: asa grande de pó batendo macia em volta de uma voz de avó
zum = lambda a, b, d: junto((boca([a, b], d, [(900, 1300, 260, 1), (2600, 3000, 420, .5)], treme=(62, .55), ataque=.01, solta=.04), 0, 1), (boca([b * 5.2, b * 6], .07, [(b * 5.6, b * 5.6, 400, 1)], harm=1, solta=.06), d * .55, .32))
asa = lambda a, b, d: junto((bate(banda(rs.standard_normal(int((d + .1) * SR)), 350, 2200), 21, .95), 0, .3), (boca([a, a * 1.06, b], d, [(560, 640, 160, 1), (1350, 1500, 220, .4)], sopro=.1, treme=(7, .3), ataque=.05, solta=.12), .03, 1))
R = lambda a, b, g: realce(soma(a, b, g), 700, 5)
E = {
  # sapo-boi velho: coaxos reais, graves e redondos, com um pigarro no meio
  'CHEFE DO CORREIO': [realce(T('croak_01_0.mp3', .62, max_=.42), 750, 1.8), realce(T('croak_03.mp3', .58, max_=.36), 750, 1.8), realce(T('croak_04.mp3', .6, max_=.44), 850, 1.8), realce(T('croak_02.mp3', .55, max_=.3), 700, 1.8), realce(T('grunt_05.ogg', .8, max_=.35), 900, 1.6), realce(T('ribbit_02.mp3', .6, b=.5, max_=.45), 800, 1.8)],
  'SEU TATU': [junto((FUNGA[k], 0, .5), (nhuf(a, b, d), .035, 1)) for k, (a, b, d) in enumerate(((205, 180, .12), (225, 250, .11), (190, 165, .16), (240, 200, .1), (210, 215, .14)))],   # "nhuf, nhuf"
  '+SEU TATU': [junto((CAVA[0], 0, .8), (CAVA[1], .13, .9), (CAVA[2], .26, .8), (FUNGA[1], .46, .6), (FUNGA[3], .58, .7), (nhuf(215, 260, .16), .7, 1)), junto((FUNGA[0], 0, .6), (FUNGA[2], .12, .7), (FUNGA[4], .24, .6), (nhuf(240, 195, .18), .37, 1))],   # cava, funga e fala
  'DONA TARTARUGA': [rach(182, 160, .34), rach(170, 192, .3), rach(196, 158, .42), rach(165, 150, .3)],   # voz rachadinha, sem pressa
  '+DONA TARTARUGA': [junto((T('breath.ogg', 1.0, chiado=0, lo=500, hi=4200, max_=.55), 0, .45), (rach(176, 150, .55), .42, 1))],   # o suspiro de quem pôs a cabeça para fora do casco
  'DONA CORUJA': [pio([455, 480, 440], .15), pio([430, 455, 425], .2), pio([475, 500, 470], .12), pio([440, 470, 405], .34, 7)],   # hu · huu
  '+DONA CORUJA': [junto((pio([440, 465, 440], .13), 0, .8), (pio([440, 465, 440], .13), .21, .85), (pio([450, 490, 400], .52, 6), .43, 1)), junto((TRI, 0, .9), (pio([470, 450, 400], .3), .6, 1))],   # hu, hu... huuuu · trinado da corujinha
  'OS GRILOS': [T('cricket2.wav', k, a=x, b=y, chiado=0, lo=900, hi=7000) for k, x, y in ((1.12, .15, .34), (1.3, .4, .56), (1.0, .15, .34), (1.22, .15, .34), (.94, .4, .56))],   # cri de asa, cada um numa altura
  '+OS GRILOS': [junto((T('cricket2.wav', 1.12, a=.15, b=.34, chiado=0, lo=900, hi=7000), 0, .8), (T('cricket2.wav', 1.12, a=.15, b=.34, chiado=0, lo=900, hi=7000), .2, .9), (T('cricket2.wav', 1.24, a=.4, b=.56, chiado=0, lo=900, hi=7000), .4, 1))],   # cri, cri, cri
  'DONA LESMA': [blu(225, 190, .3, 'slime_02.ogg'), blu(205, 240, .26, 'slime_07.ogg'), blu(240, 185, .36, 'slime_08.ogg'), blu(200, 180, .28, 'slime_03.ogg')],   # bluô
  '+DONA LESMA': [junto((T('slime_08.ogg', .9, max_=.5), 0, .55), (blu(215, 185, .5, 'slime_02.ogg'), .3, 1))],
  'DEUS SAPO': [eco(realce(soma(T('croak_03.mp3', .42, max_=.6), T('croak_01_0.mp3', .63, max_=.6), .5), 600, 2.2)), eco(realce(soma(T('croak_01_0.mp3', .4, max_=.6), T('croak_04.mp3', .6, max_=.6), .5), 600, 2.2)), eco(realce(soma(T('croak_04.mp3', .4, max_=.7), T('croak_03.mp3', .6, max_=.6), .4), 600, 2.2))],   # coro de coaxos numa caverna
  'A NUVEM VELHA': [eco(R(T('howl.ogg', .62, chiado=0, max_=.7), T('breath.ogg', .7, chiado=0, max_=.6), .5)), eco(R(T('howl.ogg', .5, chiado=0, max_=.8), T('breath_02.ogg', .6, chiado=0, max_=.5), .5)), eco(R(T('ooh.ogg', .9, chiado=0, max_=.6), T('breath.ogg', .55, chiado=0, max_=.6), .6))],   # vento que fala
  'LUMINHO': [zum(270, 300, .11), zum(300, 270, .13), zum(255, 320, .15), zum(315, 330, .09), zum(280, 250, .12)],   # bzz-tlim
  'VOVÓ MARIPOSA': [asa(265, 235, .26), asa(245, 275, .22), asa(285, 230, .32), asa(250, 235, .24)],   # frufru de asa
  'DONA ARANHA': [T('bug_02.ogg', 1.0, b=.2, chiado=0, lo=500, max_=.2), T('bug_01.ogg', 1.1, chiado=0, lo=500, max_=.16), T('bug_08.ogg', .8, chiado=0, lo=400, max_=.24), T('bug_04.ogg', .9, chiado=0, lo=400, max_=.26), T('bug_02.ogg', .8, a=.1, b=.5, chiado=0, lo=500, max_=.34)],   # estalinhos de agulha
  'SEU PREGUIÇA': [realce(T('ooh.ogg', .62, chiado=0, max_=.7), 600, 3), T('snore_02.ogg', .95, max_=.7), realce(T('cat_mewpurr.wav', .5, b=.7, max_=.8), 700, 2), T('snore.ogg', .7, max_=.55)],   # bocejo e ronco
  '_gruda': [T('slime_07.ogg', 1.5, max_=.16), T('slime_08.ogg', 1.7, a=.25, max_=.15)], '_solta': [T('pop.ogg', .9, chiado=0, max_=.14), T('pop.ogg', 1.1, chiado=0, max_=.12)],
}
fita, idx, pos = [np.zeros(int(.1 * SR))], {}, int(.1 * SR)
for quem, l in E.items():
    idx[quem] = []
    for x in l:
        e = np.sort(np.abs(x))[-max(40, len(x) // 12):].mean(); x = np.tanh(x / e * .62) * .8   # todos com a mesma força
        idx[quem].append([round(pos / SR, 4), round(len(x) / SR, 4)]); fita += [x, np.zeros(int(.08 * SR))]; pos += len(x) + int(.08 * SR)
y = np.concatenate(fita); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '56k', f'{SAI}/vozes.mp3'], input=y.astype('<f4').tobytes(), check=True)
json.dump(idx, open(f'{SAI}/vozes.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(f'{len(y) / SR:.1f} s', {k: [round(q[1], 2) for q in v] for k, v in idx.items()})
