# where water gathers: fill the pits, then follow every drop downhill
import numpy as np, heapq
from numba import njit
from scipy import ndimage as N
H=np.load('dem/H.npy').astype(np.float64)
@njit
def run(H):
    h,w=H.shape; F=H.copy(); done=np.zeros((h,w),np.uint8); to=np.full((h,w),-1,np.int64); q=[(0.0,0)]; q.pop()
    for i in range(h):
        for j in range(w):
            if i==0 or j==0 or i==h-1 or j==w-1: heapq.heappush(q,(F[i,j],i*w+j)); done[i,j]=1
    order=np.empty(h*w,np.int64); k=0
    while q:
        z,c=heapq.heappop(q); order[k]=c; k+=1; i,j=c//w,c%w
        for di in (-1,0,1):
            for dj in (-1,0,1):
                a,b=i+di,j+dj
                if 0<=a<h and 0<=b<w and not done[a,b]: done[a,b]=1; F[a,b]=max(F[a,b],z+1e-3); to[a,b]=c; heapq.heappush(q,(F[a,b],a*w+b))
    A=np.ones(h*w)
    for c in order[::-1]:
        t=to[c//w,c%w]
        if t>=0: A[t]+=A[c]
    return A.reshape(h,w)
A=run(H)*32.3**2/1e6
print('km2 max',A.max(),[int((A>k).sum()) for k in (10,40,100)])
for name,lim in (('big',60),('small',9)):
    d=N.distance_transform_edt(A<lim)*32.3; np.save(f'dem/{name}.npy',N.gaussian_filter(np.minimum(d,2000),1.3).astype(np.float32))
np.save('dem/A.npy',A.astype(np.float32))
