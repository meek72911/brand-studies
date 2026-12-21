from PIL import Image,ImageDraw,ImageFont
from gallery import projects
from pathlib import Path
def sheet(start):
 im=Image.new('RGB',(1500,2960),'#f4f3ed')
 d=ImageDraw.Draw(im)
 def label(x,y,t,size=32):
  d.text((x,y),t,font=ImageFont.truetype('src/records/SpaceGrotesk_700Bold.ttf',size),fill='#1d211e')
 label(50,35,'Sarthak Khedkar   /   Brand studies',54)
 label(1130,60,'1440 + 390 px     0'+str(1+start//5),24)
 for i,(route,name,kind,desc) in enumerate(projects[start:start+5]):
  top=147+i*560
  label(50,top+10,f'{start+i+1:02d}',26)
  label(50,top+54,name,39)
  label(50,top+116,kind,24)
  for w,x in [(1440,390),(390,1210)]:
   path=Path(f'proof/{route}{w}.png' if route!='garage' else f'proof/pit{w}-home.png')
   if not path.exists():continue
   image=Image.open(path).convert('RGB')
   image.thumbnail((800,500),Image.Resampling.LANCZOS)
   im.paste(image,(x,top))
 im.save(f'proof/Overview-{1+start//5}.jpg',quality=93)
 im.resize((810,1598)).save(f'proof/small-{start}.jpg',quality=86)
sheet(0);sheet(5)
