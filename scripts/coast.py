"""Draw a screen-printed coastal panorama. Run from repository root."""
import random as r, math as m
from PIL import Image,ImageDraw,ImageColor
import numpy as np
W,H=1920,1200
r.seed(14)
im=Image.new('RGB',(W,H))
d=ImageDraw.Draw(im)
def poly(c,*p):d.polygon(p,fill=c)
def line(c,w,*p):d.line(p,c,w)
def disk(x,y,R,c):d.ellipse((x-R,y-R,x+R,y+R),c)
def grad(y0,y1,a,b):
    for y in range(y0,y1):
        col=tuple(int(i+(j-i)*(y-y0)/(y1-y0)) for i,j in zip(ImageColor.getrgb(a),ImageColor.getrgb(b)))
        line(col,1,(0,y),(W,y))
grad(0,650,'#579f9a','#ffdea3')
disk(1290,406,126,'#fff3cb')
for _ in range(12):
    x,y=r.randrange(460,W),r.randrange(210,550)
    for i in range(15):
        a,b=x+r.randrange(150),y+r.randrange(15)
        line('#f6d8a0',r.randint(1,4),(a,b),(a+r.randint(5,140),b))
for i in range(2):
    col=['#7fa49a','#497e78'][i]
    poly(col,(0,630),*[(x,590+i*43-40*m.cos(x/135+i*2)-42*m.sin(x/313)-r.random()*7) for x in range(0,W+10,10)],(W,700),(0,700))
grad(626,H,'#69b8aa','#0c5360')
for i in range(2300):
    x,y=r.uniform(0,W),r.uniform(626,H)
    c=r.choice(['#8bc9b4','#2f8a84','#156d71','#a6d9bf'])
    if abs(x-1290)<r.uniform(0,55+(y-626)*.32):c='#ffedb1'
    line(c,r.randint(1,4),(x,y),(x+r.uniform(4,86),y))
for x,y,s in [(1100,317,1),(1160,276,.7),(1060,245,.55),(1430,488,.55)]:
    poly('#1c4843',(x,y),(x+18*s,y+3*s),(x+30*s,y+12*s),(x+50*s,y),(x+66*s,y-2*s),(x+30*s,y+19*s))
def palm(x,y,s,c,bend):
    tx=x+bend*s
    ty=y-340*s
    for i in range(99):
        t=i/100
        disk(x+bend*s*t*t,y-340*s*t,(10-5*t)*s,c)
    for a in range(11):
        a=(a*2.4)%6.28
        dx,dy=m.cos(a)*r.uniform(135,218)*s,m.sin(a)*116*s
        last=tx,ty
        for j in range(40):
            t=j/40
            u,v=tx+t*dx,ty+t*dy+99*s*t*t
            line(c,max(1,int(s*4)),last,(u,v))
            w=(m.sin(t*m.pi)**.6)*s*r.uniform(20,68)
            poly(c,last,(u,v),(u+dx*.1,v+w),(u+dx*.06,v+w*.3))
            last=u,v
poly('#194a46',(1920,397),(1710,479),(1540,574),(1445,641),(1420,657),(1920,703))
for i in range(85):
    x=r.uniform(1480,1920);y=610-(x-1480)*.47
    disk(x,y,r.uniform(12,39),r.choice(['#246257','#24574b','#34745b']))
for x in [1600,1720,1810,1660,1900]:palm(x,650-(x-1480)*.47,r.uniform(.38,.72),'#184740',-86)
for x,y,s in [(1642,528,1.2),(1532,591,.91),(1740,556,1.33)]:
    def block(a,b,w,h,c):d.rectangle((x+a*s,y+b*s,x+(a+w)*s,y+(b+h)*s),c)
    block(0,0,90,60,'#ffdda1');block(60,0,30,60,'#c57a48')
    poly('#ce5733',(x-8*s,y),(x+22*s,y-28*s),(x+75*s,y-28*s),(x+102*s,y))
    for a in (8,27,46,70):block(a,10,9,19,'#263e39')
for i in range(35):
    x=r.uniform(1530,1920);disk(x,650+r.randrange(-10,10),r.uniform(9,31),'#123f3c')
# Coastal lateen sails
for x,y,s in [(1140,828,1),(1380,714,.38),(970,691,.24)]:
    line('#332c26',max(1,int(4*s)),(x,y),(x,y-196*s))
    poly('#fff0c4',(x-5*s,y-190*s),(x-5*s,y-23*s),(x-111*s,y-36*s))
    poly('#d8532b',(x+6*s,y-157*s),(x+6*s,y-23*s),(x+66*s,y-42*s))
    poly('#183933',(x-116*s,y-18*s),(x+91*s,y-18*s),(x+65*s,y),(x-86*s,y))
    for i in range(24):
        a,b=x+r.uniform(-96,49)*s,y+i*3*s
        line('#edb778' if i%3 else '#0b4142',2,(a,b),(a+r.uniform(6,40)*s,b))
for x,y,s,b in [(558,1070,2.28,116),(360,1050,1.58,-60),(2002,926,2.34,-79)]:
    palm(x,y,s,'#0c3835',b)
poly("#0b3433",(0,700),(620,1040),(1130,1140),(1690,1000),(1920,880),(1920,1200),(0,1200))
for i in range(380):
    x=r.uniform(0,1920);y=1150-520*(abs(x-1110)/1120)**1.65
    disk(x,y+r.uniform(-35,120),r.uniform(12,86),r.choice(['#0b3835','#133f38','#0b3433']))
for i in range(180):
    x=r.choice([r.uniform(0,720),r.uniform(1390,2000)])
    y=1220-330*(abs(x-1110)/1120)**1.65+r.uniform(-60,140)
    dx,dy=r.uniform(-140,140),r.uniform(-215,-63)
    c=r.choice(['#0e312e','#215646','#31705a','#092d2e'])
    poly(c,(x,y),(x+dx*.6-26,y+dy*.6),(x+dx,y+dy),(x+dx*.6+26,y+dy*.6))
    line('#183d37',2,(x,y),(x+dx*.9,y+dy*.9))
arr=np.asarray(im).astype(float)
grain=np.random.default_rng(62).normal(0,8,(H,W,1))
Image.fromarray(np.clip(arr+grain,0,255).astype('uint8')).save('src/hotel/coast.webp',quality=76)
