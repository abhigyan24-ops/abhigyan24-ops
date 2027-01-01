import math,io,urllib.request,concurrent.futures as F,numpy as np
from PIL import Image
Z=12; la,lo=32.33,77.13; n=2**Z
cx=(lo+180)/360*n; cy=(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n; x0,y0=round(cx)-4,round(cy)-4
def g(t):
    i,j=t; d=urllib.request.urlopen(urllib.request.Request(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x0+i}/{y0+j}.png',headers={'User-Agent':'terrain-render'}),timeout=30).read()
    a=np.asarray(Image.open(io.BytesIO(d)).convert('RGB')).astype(np.float32); return i,j,a[...,0]*256+a[...,1]+a[...,2]/256-32768
H=np.zeros((2048,2048),np.float32)
with F.ThreadPoolExecutor(12) as x:
    for i,j,a in x.map(g,[(i,j) for i in range(8) for j in range(8)]): H[j*256:j*256+256,i*256:i*256+256]=a
np.save('dem/H.npy',H); m=40075016.7/n/256*math.cos(math.radians(la)); print('m per px',m,'x0',x0,y0,H.min(),H.max())
