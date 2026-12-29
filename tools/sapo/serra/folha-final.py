# Folha do modelo final: python3 folha-final.py <prefixo das fotos> <saida.png> <cena de cada um, na ordem>
import sys
from PIL import Image, ImageDraw, ImageFont
pre, sai, cenas = sys.argv[1], sys.argv[2], sys.argv[3:]
ft = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', n)
AZ, VI, AM, BR, CZ = (29,43,83), (126,37,83), (255,236,39), (255,241,232), (194,195,199)
N = [('alva','DONA ALVA','3.032 / 1.097 / 522'),('lala','LALÁ','3.029 / 1.099 / 560'),('zum','CAPITÃO ZUM','2.889 / 1.070 / 518'),('nina','NINA','3.655 / 1.258 / 425'),('bento','SEU BENTO','3.180 / 1.302 / 630'),('eco','O ECO','1.496 / 1.096 / 480')]
L, H, T = 1080, 44 + 270, 96; im = Image.new('RGB', (L, T + H * 6), CZ); d = ImageDraw.Draw(im)
d.rectangle([0, 0, L, T], fill=AZ); d.text((20, 10), 'MORADORES DA SERRA · MODELO FINAL', font=ft(30), fill=BR); d.text((20, 58), 'na Serra · rosto · perto, meio e longe (triângulos de cada versão)', font=ft(18), fill=AM)
for i, (n, nome, tri) in enumerate(N):
    y = T + i * H; d.rectangle([0, y, L, y + 44], fill=VI if i % 2 else AZ); d.text((20, y + 6), nome, font=ft(26), fill=AM); d.text((L - 20 - d.textlength(tri, font=ft(20)), y + 10), tri, font=ft(20), fill=BR); y += 44
    c = Image.open(cenas[i]).convert('RGB').resize((640, 296), 0).crop((130, 13, 510, 283)); im.paste(c, (0, y)); im.paste(Image.open(f'{pre}{n}-rosto.png').convert('RGB').resize((270, 270), 0), (380, y))
    for k, (v, t) in enumerate([('tq', 200), ('tq1', 130), ('tq2', 90)]): im.paste(Image.open(f'{pre}{n}-{v}.png').convert('RGB').resize((t, t), 0), ([652, 852, 984][k], y + 262 - t))
im.save(sai)
