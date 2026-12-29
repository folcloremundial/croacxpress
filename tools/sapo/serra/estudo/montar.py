# Junta as fotos do esboço numa folha: python3 montar.py <prefixo> <saida.png>
import sys
from PIL import Image, ImageDraw, ImageFont, ImageOps
pre, sai = sys.argv[1:3]
ft = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', n)
AZ, VI, AM, BR, CZ = (29,43,83), (126,37,83), (255,236,39), (255,241,232), (194,195,199)
F = [('alva','DONA ALVA','garça-branca · cuida do posto do correio',['Pantufa no pé que está de folga','Óculos na ponta do bico','Quepe, bolsa e plumas nas costas'],[(255,241,232),(41,173,255),(255,163,0),(255,119,168)]),
 ('lala','LALÁ','lontra · campeã de tobogã',['Medalha antes de correr','Bandeira de chegada na largada','Rabo grosso e pés de nadar'],[(171,82,54),(255,204,170),(255,0,77),(255,236,39)]),
 ('zum','CAPITÃO ZUM','andorinhão · dono do Expresso',['Touca, óculos e lenço ao vento','Asa de foice e coleira branca','Pés miúdos: pousa na encomenda'],[(29,43,83),(95,87,79),(255,241,232),(255,236,39)]),
 ('nina','NINA','perereca-de-vidro · não sabe esconder nada',['Barriga clara: o coração aparece','A folha é pequena demais','Ele acelera quando ela mente'],[(0,228,54),(41,173,255),(255,0,77),(255,236,39)]),
 ('bento','SEU BENTO','morcego velhinho · mora na Gruta',['Vive de ponta-cabeça','Almofada amarrada na cabeça','Asa fechada como casaco'],[(171,82,54),(255,204,170),(131,118,156),(255,119,168)]),
 ('eco','O ECO','tímido · luz nos cristais, sem corpo',['Cara de sapo: a voz é o seu coaxo','Ondas de luz quando responde','Três humores, aqui ao lado'],[(41,173,255),(131,118,156),(255,241,232),(29,43,83)])]
G, P, L, topo = 384, 192, 1080, 70 + 540; H = 64 + G
im = Image.new('RGB', (L, topo + H * len(F)), CZ); d = ImageDraw.Draw(im)
ab = lambda n: Image.open(f'{pre}{n}.png').convert('RGB'); foto = lambda n, k: ab(n).resize((k, k), 0)
d.rectangle([0, 0, L, 70], fill=AZ); d.text((24, 16), 'MORADORES DA SERRA', font=ft(34), fill=BR); t = 'ESBOÇO PARA APROVAR'; d.text((L - 24 - d.textlength(t, font=ft(20)), 26), t, font=ft(20), fill=AM); im.paste(ab('turma-').resize((1080, 540), 0), (0, 70))
def silhueta(n):
    a = foto(n, P); ImageDraw.floodfill(a, (0, P - 1), (1, 2, 3)); q = a.load()
    for y in range(P):
        for x in range(P): q[x, y] = CZ if q[x, y] == (1, 2, 3) else (0, 0, 0)
    return a
for i, (n, nome, sub, notas, cores) in enumerate(F):
    y = topo + i * H; d.rectangle([0, y, L, y + 64], fill=VI if i % 2 == 0 else AZ); d.text((24, y + 5), nome, font=ft(28), fill=AM); d.text((24, y + 38), sub, font=ft(18), fill=BR)
    for k, c in enumerate(cores): d.rectangle([L - 24 - (len(cores) - k) * 38, y + 16, L - 24 - (len(cores) - k) * 38 + 30, y + 46], fill=c, outline=BR)
    y += 64; im.paste(foto(f'{n}-rosto', 288), (0, y)); im.paste(foto(f'{n}-tq', G).crop((20, 0, 364, G)), (326, y)); x = L - 2 * P - 90
    V = ['ecoCalado-tq', 'eco-tq', 'ecoTimido-tq', None] if n == 'eco' else [f'{n}-frente', f'{n}-lado', f'{n}-costas' if n != 'zum' else 'zumVoa-frente', None]
    x = L - 2 * P - 8
    for k, v in enumerate(V): im.paste(foto(v, P) if v else silhueta(f'{n}-tq'), (x + P * (k % 2), y + P * (k // 2)))
    if n == 'eco':
        for k, t in enumerate(['CALADO', 'RESPONDENDO', 'COM VERGONHA']): d.text((x + P * (k % 2) + (P - d.textlength(t, font=ft(14))) / 2, y + P * (k // 2) + 172), t, font=ft(14), fill=AZ)
    for k, t in enumerate(notas): d.text((20, y + 296 + k * 27), '· ' + t, font=ft(16), fill=AZ)
im.save(sai)
