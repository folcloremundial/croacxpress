import sys
from PIL import Image
pre,sai=sys.argv[1:3]; N=['alva','lala','zum','nina','bento','eco']; V=['rosto','tq','frente','lado','costas']
W=Image.new('RGB',(5*288,6*288))
for j,n in enumerate(N):
    for i,v in enumerate(V): W.paste(Image.open(f'{pre}{n}-{v}.png').convert('RGB').resize((288,288),0),(i*288,j*288))
W.save(sai)
