"""Compress Luma Kiln masters. Data URLs keep canvas export functional under file://.
For the mug, fit colour transforms from corresponding pixels in the three vase renders.
"""
from pathlib import Path
import base64, io, json
import os
os.environ['OPENBLAS_NUM_THREADS']='1'
import numpy as np
from PIL import Image, ImageFilter

root = Path(__file__).resolve().parent.parent
def compress(im):
    buf = io.BytesIO()
    im.save(buf, format='WEBP', quality=80, method=5)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()

def read(path):
    return Image.open(path).convert('RGB').filter(ImageFilter.GaussianBlur(.78))

def mug_photos(source):
    # Calibrate a smooth quadratic palette change on green material, leaving
    # the wall, clay foot and table in their original warm tones.
    jade = read(source/'cup-jade.png')
    images = {'jade':jade}
    reference=np.array(read(source/'arc-jade.png'),np.float32)[::5,::5,:]/255.
    red,green,blue=reference.transpose(2,0,1)
    mask=(green-red>.04)&(green>blue)
    def features(r,g,b):
        return (r,g,b,r*r,g*g,b*b,r*g,g*b,r*b)
    samples=np.stack(features(red[mask],green[mask],blue[mask]),axis=1)
    actual=np.asarray(jade,np.float32)/255.
    r,g,b=actual.transpose(2,0,1)
    alpha=np.clip((g-r+.012)*21,0,1)[:,:,None]
    for glaze in ('milk','rust'):
        target=np.array(read(source/f'arc-{glaze}.png'),np.float32)[::5,::5,:]/255.
        values=target[mask]
        weights=np.linalg.solve(samples.T@samples+np.eye(9)*.35,samples.T@values)
        pigment=np.zeros_like(actual)
        for channel in range(3):
            for part,factor in zip(features(r,g,b),weights[:,channel]):
                pigment[:,:,channel]+=part*factor
        revised=actual*(1-alpha)+pigment*alpha
        images[glaze]=Image.fromarray(np.clip(revised*255,0,255).astype('uint8'))
    return images

def pack(form, source):
    images=mug_photos(source) if form=='cup' else {g:read(source/f'arc-{g}.png') for g in ('jade','milk','rust')}
    photos = {g:compress(im) for g,im in images.items()}
    js = f'window.{form}Photos = {json.dumps(photos, indent=2)};\n'
    (root/'src'/'clay'/f'{form}.js').write_text(js)

if __name__ == '__main__':
    for form in ('arc','cup'):
        pack(form, root/'build-art')
