import sys,subprocess,json,time; from shot import *
S=sys.argv[1]; W,HH,G,N=1200,640,12,288
day=SEASON[S][0]; hs=np.arange(0,24,1/60); el=np.array([sun(when(h,day))[1] for h in hs])
den=.5+.6*(1/(1+np.exp(-(el+.12)/.03)))+1.0*np.exp(-((el-.02)/.14)**2); c=np.concatenate([[0],np.cumsum(den)]); c/=c[-1]
H=np.interp(np.arange(N)/N,c,np.append(hs,24)); json.dump([round(float(x),3) for x in H],open(f'out/{S}.json','w'))
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{HH}','-r','15','-i','-','-c:v','ffv1',f'out/{S}.mkv'],stdin=subprocess.PIPE)
t=time.time()
A,Z=(int(x) for x in (sys.argv[2:4] or (0,N)))
for i,h in list(enumerate(H))[A:Z]: p.stdin.write(shot(float(h),W,HH,6,S,i/N).tobytes())
p.stdin.close(); p.wait(); print(S,N,'frames',round(time.time()-t),'s')
