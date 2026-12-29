# junta as fotos de folha-cegonha.mjs numa folha só: python3 folha-cegonha.py <prefixo das fotos> <saida.png>
import sys
from PIL import Image, ImageDraw, ImageFont
pre, sai = sys.argv[1:3]
ft = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', n)
AZ, VI, AM, BR, CZ = (29,43,83), (126,37,83), (255,236,39), (255,241,232), (194,195,199)
L = 1080; im = Image.new('RGB', (L, 1970), CZ); d = ImageDraw.Draw(im); foto = lambda n, k: Image.open(f'{pre}{n}.png').convert('RGB').resize((k, k), 0)
d.rectangle([0, 0, L, 70], fill=AZ); d.text((24, 16), 'DONA CEGONHA', font=ft(34), fill=BR); s = 'PARA APROVAR'; d.text((L - 24 - d.textlength(s, font=ft(20)), 24), s, font=ft(20), fill=AM)
im.paste(Image.open(f'{pre}turma-.png').convert('RGB').resize((1080, 460), 0), (0, 70))
def faixa(y, t, sub, c): d.rectangle([0, y, L, y + 64], fill=c); d.text((24, y + 5), t, font=ft(28), fill=AM); d.text((24, y + 38), sub, font=ft(18), fill=BR)
faixa(530, 'GUARDIÃ DOS CÉUS', 'visual novo · Grande Ninho, ao lado do altar da Carta Real', VI)
im.paste(foto('nova-rosto', 540), (0, 594)); im.paste(foto('nova-tq', 540), (540, 594))
for k, n in enumerate(['frente', 'lado', 'costas', 'bolsa']): im.paste(foto('nova-' + n, 270), (270 * k, 1134))
for k, t in enumerate(['· Óculos de voo no alto da testa; os de ler, na frente dos olhos', '· Lenço de aviadora com broche de asas', '· Bolsa de couro com a coroa e uma carta aparecendo', '· Continua com o carimbo na asa']): d.text((24, 1412 + k * 26), t, font=ft(18), fill=AZ)
faixa(1526, 'COMO ELA ESTÁ NO JOGO HOJE', 'fica assim até a aprovação do visual novo', AZ)
im.paste(foto('hoje-tq', 380), (120, 1590)); im.paste(foto('hoje-frente', 380), (580, 1590)); im.save(sai)
