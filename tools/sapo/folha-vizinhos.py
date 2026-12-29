# junta as fotos de folha-vizinhos.mjs numa folha só: python3 folha-vizinhos.py <prefixo das fotos> <saida.png>
import sys
from PIL import Image, ImageDraw, ImageFont
pre, sai = sys.argv[1:3]
ft = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', n)
AZ, VI, AM, BR, CZ = (29,43,83), (126,37,83), (255,236,39), (255,241,232), (194,195,199)
F = [('nena','DONA NENA','capivara · entrada do Bosque',['Procura a xícara: está na cabeça dela','Bule de ágata e xale de tricô']),
 ('tonico','SEU TONICO','martim-pescador · beira do rio, no Bosque',['Sobrancelha franzida até dormindo','Vara, colete e um peixe só no balde']),
 ('zuzu','TIA ZUZU','quati · Cais da Neblina, no Pântano',['Tabuleiro com bolinho, geleia e ervas','Turbante, argolas e rabo listrado']),
 ('sapao','MESTRE SAPÃO','sapo-de-chifre · Lamaçal, no Pântano',['Três pedras equilibradas na cabeça','Enorme, de bigode e colar de contas']),
 ('pipoca','PIPOCA','patinho · Concha do Coral, no Pântano',['Topete de pipoca estourada','Lupa, concha e mochila do tamanho dele']),
 ('lara','CAPITÃ LARA','cabra-montês · Escadaria da Serra',['Capacete com lanterna e piqueta','Corda no ombro e mosquetões no cinto']),
 ('otto','TIO OTTO','peixe-boi · beira da água, na Serra',['Máscara na testa, snorkel e chumbos','Moeda antiga na bolsinha'])]
L, G, P, T = 1080, 330, 165, 70 + 460; H = 64 + G + 64
im = Image.new('RGB', (L, T + H * len(F)), CZ); d = ImageDraw.Draw(im); foto = lambda n, k: Image.open(f'{pre}{n}.png').convert('RGB').resize((k, k), 0)
d.rectangle([0, 0, L, 70], fill=AZ); d.text((24, 16), 'OS 7 NOVOS VIZINHOS', font=ft(34), fill=BR); s = 'PARA APROVAR'; d.text((L - 24 - d.textlength(s, font=ft(20)), 24), s, font=ft(20), fill=AM); im.paste(Image.open(f'{pre}turma-.png').convert('RGB').resize((1080, 460), 0), (0, 70))
for i, (n, nome, sub, notas) in enumerate(F):
    y = T + i * H; d.rectangle([0, y, L, y + 64], fill=AZ if i % 2 else VI); d.text((24, y + 5), nome, font=ft(28), fill=AM); d.text((24, y + 38), sub, font=ft(18), fill=BR); y += 64
    im.paste(foto(f'{n}-rosto', G), (0, y)); im.paste(foto(f'{n}-tq', G + 40), (G + 10, y)); x = L - 2 * P - 20
    for k, v in enumerate(['frente', 'lado', 'costas', 'tq']):
        q = foto(f'{n}-{v}', P)
        if k == 3: q = Image.composite(Image.new('RGB', q.size, CZ), Image.new('RGB', q.size, (0, 0, 0)), Image.eval(Image.merge('RGB', [c.point(lambda a, r=r: 255 if a == r else 0) for c, r in zip(q.split(), CZ)]).convert('L'), lambda a: 255 if a > 250 else 0))
        im.paste(q, (x + P * (k % 2), y + P * (k // 2)))
    for k, t in enumerate(notas): d.text((24, y + G + 6 + k * 25), '· ' + t, font=ft(18), fill=AZ)
im.save(sai)
