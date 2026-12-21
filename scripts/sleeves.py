"""Six original record sleeves in a small-run print aesthetic."""
from PIL import Image,ImageDraw,ImageFont
import numpy as np, math as m
rng=np.random.default_rng(27)
for i,(bg,fg,hi) in enumerate([('#ff4d19','#1d1c19','#ffdbb0'),('#1739bc','#f1f397','#cbddff'),('#ed91c4','#67155e','#f5ff5a'),('#201c22','#8df1c1','#fffedf'),('#e1ccad','#6d310c','#e84d14'),('#bdff36','#142218','#3b4afe')]):
 im=Image.new('RGB',(800,800),bg);d=ImageDraw.Draw(im)
 def title(x,y,t,size,c=fg,anchor='lt'):
  d.text((x,y),t,font=ImageFont.truetype('src/records/SpaceGrotesk_700Bold.ttf',size),fill=c,anchor=anchor)
 if i==0:
  for j in range(27):
   x=397+147*m.sin(j/4);y=202+j*19
   d.ellipse((x-236,y-123,x+236,y+123),fg,outline=bg,width=4)
  title(23,27,'ECHO CUT',144)
  title(30,750,'BINA ROY     /     PF. 01',25)
 elif i==1:
  for j in range(38):
   t=j*.14
   d.polygon([(400+(380-j*6)*m.cos(t+k*2.094),365+(380-j*6)*m.sin(t+k*2.094)) for k in range(3)],fg if j%2 else bg)
  title(22,666,'Distant Keys',120,hi)
  title(28,22,'SLOW COLOUR',34)
 elif i==2:
  for j in range(12):
   for k in range(12):
    if (j+k)%2:d.rectangle((j*67,k*67,j*67+67,k*67+67),fg)
  d.ellipse((32,32,768,768),hi)
  title(400,300,'Soft',224,fg,'mm');title(400,489,'Exit',224,fg,'mm')
  title(400,659,'M I N T   T A P E S',29,fg,'mm')
 elif i==3:
  for j in range(80):
   d.line([(x,305+j*6-170*m.sin(x/52+j*.035)**2*m.exp(-((x-407)/253)**2)) for x in range(0,800,3)],fg,3)
  title(24,22,'Fieldwork',106,hi);title(765,46,'DUSK',38,hi,'rt')
 elif i==4:
  for j in range(17):
   d.arc((-300+j*43,160,350+j*43,753),90,270,fg if j%2 else hi,30)
  title(22,20,'HALF LIFE',134);title(765,739,'MOON BUS',36,fg,'rt')
 else:
  for j in range(9):
   x,y=140+260*(j%3),140+260*(j//3)
   d.ellipse((x-122,y-122,x+122,y+122),hi)
   d.ellipse((x-43,y-43,x+43,y+43),bg)
  d.rectangle((0,300,800,500),fg)
  title(400,400,'PUSH / PULL',119,bg,'mm')
 arr=np.asarray(im).astype(float)+rng.normal(0,12,(800,800,1))
 Image.fromarray(np.clip(arr,0,255).astype('uint8')).save(f'src/records/lp{i}.webp',quality=62)
