import sys
from PIL import Image
pre, sai, N, V = sys.argv[1], sys.argv[2], sys.argv[3].split(','), sys.argv[4].split(',')
k = int(sys.argv[5]) if len(sys.argv) > 5 else 240; W = Image.new('RGB', (len(V) * k, len(N) * k), (194, 195, 199))
for j, n in enumerate(N):
    for i, v in enumerate(V):
        try: W.paste(Image.open(f'{pre}{n}-{v}.png').convert('RGB').resize((k, k), 0), (i * k, j * k))
        except FileNotFoundError: pass
W.save(sai)
