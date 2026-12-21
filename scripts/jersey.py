"""Generate original cut-and-sew mesh jersey mockups with print and shade passes."""
from PIL import Image,ImageDraw,ImageFont
import numpy as np
y,x=np.indices((1200,1200),dtype=np.float32)
rand=np.random.default_rng(5)
font='src/street/BebasNeue_400Regular.ttf'
def label(x,y,t,size,c):
 d.text((x,y),t,fill=c,anchor='mm',font=ImageFont.truetype(font,size))
def pair(p):
 return p+[(1200-a,b) for a,b in p[::-1]]
def line(p,w,col):
 for path in [p,[(1200-a,b) for a,b in p]]:d.line(path,col,w,joint='curve')
for style,(base,side,ink,accent) in enumerate([('#103cba','#091e55','#fffee8','#d6ff37'),('#ebe8df','#333434','#161617','#ed4212')]):
 for back in (0,1):
  im=Image.new('RGB',(1200,1200),base)
  d=ImageDraw.Draw(im)
  path=[(481,87),(410,112),(292,154),(227,206),(49,505),(44,518),(84,551),(199,626),(215,625),(263,533),(247,777),(255,847),(246,906),(242,1111),(410,1124),(566,1119)]
  mask=Image.new('L',im.size);ImageDraw.Draw(mask).polygon(pair(path),255)
  for i in range(0,1200,32):d.line((i,0,i,1200),side,2)
  for p in [path[1:10]+[(340,339),(390,181)],[(250,483),(317,664),(305,975),(370,1135),(208,1133)]]:
   for sidepath in [p,[(1200-a,b) for a,b in p]]:d.polygon(sidepath,side)
  line([(120,340),(302,468)],100,ink);line([(120,350),(300,479)],28,accent)
  line([(54,486),(239,606)],17,base)
  line([(49,505),(225,625)],10,ink)
  line([(400,119),(340,283),(317,421),(259,537)],12,ink)
  line([(384,115),(324,282),(300,419),(244,536)],6,accent)
  line([(263,529),(320,670),(312,972),(377,1135)],6,accent)
  line([(378,135),(258,191),(211,254)],10,ink)
  line([(244,1086),(420,1099),(600,1095)],3,side)
  line([(244,1096),(420,1109),(600,1105)],3,side)
  for radius,c in [(156,side),(149,ink),(140,accent),(134,side),(106,'#11131b')]:
   h=int(radius*(.64 if back else 1.03))
   d.ellipse((600-radius,67-h,600+radius,67+h),c)
  if back:
   label(600,305,'L A P F O R M',88,ink)
   label(600,652,'27',730,side);label(594,644,'27',730,ink)
   label(600,996,'CLUB   •   RACING',52,ink)
  else:
   label(420,342,'LF / 27',59,ink)
   for i in range(3):d.polygon([(718+i*31,310),(743+i*31,310),(716+i*31,367),(691+i*31,367)],accent)
   label(605,535,'LAPFORM',200,side);label(600,529,'LAPFORM',200,ink)
   label(600,643,'M O T O R   D I V I S I O N',43,ink)
   d.rectangle((718,978,900,1055),side)
   label(809,1012,'SERIES    /    027',32,'white')
  a=np.asarray(im).astype(float)
  u=np.abs(x-600)
  def fold(z,w):return np.exp(-(z/w)**2)
  shade=1+.085*np.cos(x*.016+y*.003)-.19*fold(u-315,80)
  for k in range(26):
   tx=rand.uniform(90,530);ty=rand.uniform(160,1140)
   if tx<210 and ty<700:continue
   v=u-tx+rand.uniform(-.5,.5)*(y-ty)+12*np.sin(y/65+k)
   shade+=fold(y-ty,rand.uniform(85,220))*(.18*fold(v-20,19)-.31*fold(v,21))
  shade-=fold(u-300,52)*fold(y-550,65)*.48
  shade+=rand.normal(0,.034,x.shape)-.19*((x%5==0)&(y%4<2))
  out=Image.fromarray(np.clip(a*shade[:,:,None],0,255).astype('uint8'))
  out.putalpha(mask)
  out.save(f'src/street/kit{style}{back}.webp',quality=80)
