# Puts the bar under every frame, with the clock and the dot at the hour of that frame. They are part of the picture, so they can never run ahead of the light.
import sys,json,subprocess,numpy as np; from PIL import Image
S,size=sys.argv[1:3]; W,HH,N=1200,640,288
#         crop, width, bar, left, line from, line to, line height (the same numbers as bar() in ../lib/film.js)
X,w,B,L,a,b,y=dict(wide=(0,1200,84,32,400,1168,34),phone=(340,700,136,34,34,666,88))[size]
png=lambda n:np.asarray(Image.open(f'out/{n}.png').convert('RGB'))
H=json.load(open(f'out/{S}.json')); base=png(f'bar-{size}-{S}'); clocks=png(f'clock-{size}'); assert base.shape==(B,w,3) and clocks.shape[0]==48*B
src=subprocess.Popen(['ffmpeg','-loglevel','error','-i',f'out/{S}.mkv','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
dst=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{HH+B}','-r','15','-i','-','-c:v','ffv1',f'out/{S}-{size}.mkv'],stdin=subprocess.PIPE)
yy,xx=np.mgrid[0:B,0:w]
for h in H:
    f=np.frombuffer(src.stdout.read(W*HH*3),np.uint8).reshape(HH,W,3)[:,X:X+w]; i=round(h*2)%48; bar=base.copy()
    bar[:,L:L+clocks.shape[1]]=np.maximum(bar[:,L:L+clocks.shape[1]],clocks[i*B:(i+1)*B]) if size=='wide' else np.where(np.arange(B)[:,None,None]<y-16,clocks[i*B:(i+1)*B],bar[:,L:L+clocks.shape[1]])
    m=np.clip(9.5-np.hypot(xx+.5-(a+(b-a)*h/24),yy+.5-y),0,1)[...,None]; bar=(bar*(1-m)+255*m).round().astype(np.uint8)
    dst.stdin.write(np.vstack([f,bar]).tobytes())
dst.stdin.close(); dst.wait(); src.wait(); assert dst.returncode==0
