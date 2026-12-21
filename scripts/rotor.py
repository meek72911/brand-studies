"""Procedural vented brake rotor with machined grooves and red caliper."""
import numpy as np
from PIL import Image,ImageDraw,ImageFont
s=1300
y,x=(np.indices((s,s),dtype=np.float32)-s/2)/600
r=np.hypot(x,y); a=np.arctan2(y,x)
random=np.random.default_rng(8)
grain=random.normal(0,6,r.shape)
im=np.zeros((s,s,4),np.uint8)
def paint(mask,l,metal=(1,.99,.96)):
 for i,k in enumerate(metal): im[:,:,i][mask]=np.clip((l*k+grain)[mask],0,255)
 im[:,:,3][mask]=255
def ring(radius,l):
 paint(r<radius,l)
light=np.cos(a*2+2)*49+np.cos(a*4+3)*22+np.sin(a*8)*12
ring(1,34)
ring(.996,170+light)
ring(.99,70)
ring(.98,166+light+np.sin(r*900)*8+random.normal(0,7,1600)[(r*800).astype(int)])
ring(.59,80+light)
ring(.57,37+light*.25)
ring(.535,135+light)
ring(.522,50+light*.6)
ring(.49,53+light*.36+np.sin(r*1200)*3)
ring(.25,170+light)
ring(.244,15)
im[r<.218]=0
def bolts(n,d,rad,t,style):
 theta=(a+t+np.pi/n)%(2*np.pi/n)-np.pi/n
 u=r*np.cos(theta)-d;v=r*np.sin(theta)
 h=np.hypot(u,v)
 paint(h<rad,155+np.sin(np.arctan2(v,u)+.8)*85)
 paint(h<rad*.84,12)
 if style:
  paint(h<rad*.68,160-80*v/rad)
  paint(h<rad*.49,65+light)
  paint(h<rad*.31,17)
for i in range(5):bolts(26,.64+.073*i,.016,.031*i,False)
bolts(5,.366,.079,.17,True)
bolts(5,.415,.029,.17+np.pi/5,False)
out=Image.fromarray(im)
# Two-piece caliper
c=Image.new('RGBA',out.size)
d=ImageDraw.Draw(c)
for shift,color in [(22,'#180e0e'),(12,'#8b1706'),(0,'#f43e16')]:
 points=[(1030,274),(1190,310),(1284,510),(1284,790),(1190,990),(1030,1026),(947,931),(1005,748),(1005,552),(947,369)]
 d.polygon([(x+shift,y+shift) for x,y in points],color)
 d.line(points[:4],fill='#ffad72',width=5)
for y0 in (408,892):
 d.rounded_rectangle((974,y0-72,1190,y0+72),45,fill='#bd270f')
 d.rounded_rectangle((974,y0-74,1185,y0+57),45,fill='#ff5021')
 for x0 in (1030,1125):
  for size,col in [(32,'#8b1f10'),(24,'#e8dbca'),(19,'#666259'),(12,'#292826')]:
   d.ellipse((x0-size,y0-size,x0+size,y0+size),col)
d.rounded_rectangle((1080,493,1250,807),40,fill='#c72b0c')
label=Image.new('RGBA',(340,130))
ImageDraw.Draw(label).text((18,2),'PITFORM',font=ImageFont.truetype('src/garage/BarlowCondensed_700Bold_Italic.ttf',93),fill='#fff8df')
c.alpha_composite(label.transpose(Image.Transpose.ROTATE_90),(1100,472))
arr=np.array(c)
for k in range(3):arr[:,:,k]=np.clip(arr[:,:,k]+grain*1.2-y*23,0,255)
out.alpha_composite(Image.fromarray(arr))
out.save('src/garage/rotor.webp',quality=85)
