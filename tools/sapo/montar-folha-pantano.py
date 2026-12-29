# junta as fotos de folha-pantano.mjs numa folha só: python3 montar-folha-pantano.py <prefixo das fotos> <saida.png>
import sys
from PIL import Image, ImageDraw, ImageFont
pre, sai = sys.argv[1:3]
ft = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', n)
FICHAS = [('maestro', 'MAESTRO BOI', 'o baixo · rege tudo, até a conversa'), ('cururu', 'TIO CURURU', 'o tenor · só canta com frio'), ('rita', 'RITA RÃ', 'a soprano · dona do Spa da Lama'), ('pim', 'PIM', 'tímida · anota tudo no caderninho'), ('girinos', 'OS TRIGÊMEOS GIRINO', 'são dois · o terceiro sumiu'), ('ladislau', 'LADISLAU', 'cuida dos troncos · só anda de lado'), ('jaca', 'SEU JACA', 'gigante e gentil · parece um tronco')]
G, P, H = 384, 192, 384 + 64; L = 1080; topo = 520 + 70
im = Image.new('RGB', (L, topo + H * len(FICHAS)), (194, 195, 199)); d = ImageDraw.Draw(im)
foto = lambda n, k: Image.open(f'{pre}{n}.png').convert('RGB').resize((k, k), 0)
d.rectangle([0, 0, L, 70], fill=(29, 43, 83)); d.text((24, 16), 'MORADORES DO PÂNTANO', font=ft(34), fill=(255, 241, 232)); im.paste(Image.open(f'{pre}turma-.png').convert('RGB').resize((1080, 520), 0), (0, 70))
for i, (n, nome, sub) in enumerate(FICHAS):
    y = topo + i * H; d.rectangle([0, y, L, y + 64], fill=(126, 37, 83) if i % 2 == 0 else (29, 43, 83)); d.text((24, y + 6), nome, font=ft(28), fill=(255, 236, 39)); d.text((24, y + 38), sub, font=ft(18), fill=(255, 241, 232)); y += 64
    im.paste(foto(f'{n}-rosto', G), (0, y)); im.paste(foto(f'{n}-tq', G).crop((36, 0, 348, G)), (G, y)); x = G + 312
    for k, v in enumerate(['cara', 'dorme', 'lado', 'cima' if n == 'jaca' else 'costas']): im.paste(foto(f'{n}-{v}', P), (x + P * (k % 2), y + P * (k // 2)))
im.save(sai)
