# Exporta os moradores aprovados (folha fofos_v3) para o jogo: posições no espaço do modelo (o padrão de textura é
# calculado no shader com as mesmas fórmulas da folha) + cores PICO-8 por vértice (luz, sombra, marca luz, marca sombra).
import json, numpy as np
exec(open('/home/claude/moradores/folha_fofos.py').read().split("if __name__")[0])
ALVO = {'tatu': ('z', 1.3), 'tartaruga': ('z', 1.7), 'coruja': ('y', 1.4), 'grilo': ('z', 0.7), 'lesma': ('x', 1.3)}
GIROS = {'lesma': -np.pi / 2}
idx, pos, att = {}, [], []; n0 = 0
for arq, (eixo, alvo) in ALVO.items():
    tris, cores, campo, brilhos = montar(arq)
    ext = tris.reshape(-1, 3).max(0) - tris.reshape(-1, 3).min(0); e = alvo / ext['xyz'.index(eixo)]
    for k, c in enumerate(cores):
        ml, ms = c[3] if len(c) > 3 else (255, 255)
        att += [[c[0], c[1], ml, ms]] * 3
    pos.append(tris.reshape(-1, 3).astype(np.float32)); n = len(tris) * 3
    idx[arq] = {'off': n0, 'n': n, 'esc': float(e), 'giro': float(GIROS.get(arq, 0)), 'L': float(ext.max()), 'H': float(ext[1]),
                'brilhos': [[float(x) for x in b[0]] for b in brilhos]}
    n0 += n; print(arq, n // 3, 'tri', 'escala', round(e, 4))
P = np.concatenate(pos); A = np.array(att, np.uint8)
open('/home/claude/readme/sapo/assets/moradores.bin', 'wb').write(P.tobytes() + A.tobytes())
idx['_'] = {'vertices': int(len(P)), 'bytesPos': int(P.nbytes)}
json.dump(idx, open('/home/claude/readme/sapo/assets/moradores.json', 'w'))
print('bytes', P.nbytes + A.nbytes)
