import sys
from PIL import Image
p=sys.argv[1]; ims=[Image.open(f'{p}_{v}.png').convert('RGB') for v in (sys.argv[2].split(',') if len(sys.argv)>2 else ['front','back','armpit','armback'])]
c=Image.new('RGB',(sum(i.width for i in ims),ims[0].height)); x=0
for i in ims: c.paste(i,(x,0)); x+=i.width
c.resize((c.width*2//3,c.height*2//3)).save(p+'.png')
