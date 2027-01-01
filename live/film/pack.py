# one chunk for every 24 frames, so the server can start the film at any of its 12 key frames by changing a few numbers
import struct,sys
GOP=24
def boxes(b,a,z):
    while a<z: n,t=struct.unpack('>I4s',b[a:a+8]); yield t,b[a+8:a+n]; a+=n
def box(t,d): return struct.pack('>I4s',len(d)+8,t)+d
def pack(src,dst):
    b=open(src,'rb').read(); top=dict(boxes(b,0,len(b))); sizes=[]
    def find(d,*path):
        for t in path: d=dict(boxes(d,0,len(d)))[t]
        return d
    st=find(top[b'moov'],b'trak',b'mdia',b'minf',b'stbl'); z=dict(boxes(st,0,len(st)))[b'stsz']; N=struct.unpack('>I',z[8:12])[0]; sizes=struct.unpack(f'>{N}I',z[12:12+4*N]); K=N//GOP
    ss=dict(boxes(st,0,len(st)))[b'stss']; assert list(struct.unpack(f'>{K}I',ss[8:]))==[i*GOP+1 for i in range(K)]
    def build(off):
        def moov(d):
            o=b''
            for t,x in boxes(d,0,len(d)):
                if t in(b'trak',b'mdia',b'minf',b'stbl'): x=moov(x)
                if t==b'stsc': x=struct.pack('>IIIII',0,1,1,GOP,1)
                if t==b'stco': x=struct.pack('>II',0,K)+b''.join(struct.pack('>I',off+sum(sizes[:i*GOP])) for i in range(K))
                o+=box(t,x)
            return o
        m=top[b'meta']; o=m[:4]
        for t,x in boxes(m,4,len(m)):
            if t==b'iloc': x=x[:-8]+struct.pack('>II',off,sizes[0])
            o+=box(t,x)
        return box(b'ftyp',top[b'ftyp'])+box(b'meta',o)+box(b'moov',moov(top[b'moov']))
    h=build(0); data=top[b'mdat']; assert sum(sizes)==len(data),(sum(sizes),len(data)); h=build(len(h)+8); open(dst,'wb').write(h+box(b'mdat',data))
if __name__=='__main__': pack(*sys.argv[1:])
