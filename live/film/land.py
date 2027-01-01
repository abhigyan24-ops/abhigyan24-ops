import wgpu,numpy as np,math,time
from datetime import datetime,timedelta,timezone
AD=next(a for a in wgpu.gpu.enumerate_adapters_sync() if 'NVIDIA' in a.info['device'] and a.info['backend_type']=='Vulkan')
DEV=AD.request_device_sync(required_limits={'max-storage-buffer-binding-size':128<<20}); Q=DEV.queue; BU=wgpu.BufferUsage
H=np.load('dem/H.npy'); M=32.294
def buf(a): return DEV.create_buffer_with_data(data=np.ascontiguousarray(a,np.float32),usage=BU.STORAGE)
bH,bB,bS=buf(H),buf(np.load('dem/big.npy')),buf(np.load('dem/small.npy'))
PIPE=DEV.create_compute_pipeline(layout='auto',compute={'module':DEV.create_shader_module(code=open('land.wgsl').read()),'entry_point':'main'})
RAD=math.pi/180; LAT,LON=32.24,77.19
def body(d,ra,dec):
    phi=LAT*RAD; h=(280.16+360.9856235*d)*RAD+LON*RAD-ra
    up=math.sin(phi)*math.sin(dec)+math.cos(phi)*math.cos(dec)*math.cos(h); e=-math.cos(dec)*math.sin(h); n=math.cos(phi)*math.sin(dec)-math.sin(phi)*math.cos(dec)*math.cos(h)
    return (e,up,-n)
def sun(d):
    m=(357.5291+.98560028*d)*RAD; l=m+(1.9148*math.sin(m)+.02*math.sin(2*m))*RAD+282.9372*RAD; t=23.4397*RAD
    return body(d,math.atan2(math.sin(l)*math.cos(t),math.cos(l)),math.asin(math.sin(t)*math.sin(l)))
def when(hour,day=(2026,10,20)): # Indian time
    return (datetime(*day,tzinfo=timezone.utc)+timedelta(hours=hour-5.5)).timestamp()/86400-10957.5
def norm(v): v=np.array(v,float); return v/np.linalg.norm(v)
def frame(eye,look,focal,hour,phase,w,h,ss=1,mist=1.,moonup=1.,rows=40,**k):
    d=when(hour,k.get('day',(2026,10,20))); s=sun(d); f=norm(np.subtract(look,eye)); r=norm(np.cross(f,(0,1,0))); up=np.cross(r,f)
    mo=norm((math.sin((hour-12)*15*RAD-.5)*.8+.25,.62,.55)) if moonup else (0,-1,0)
    night=max(0,min(1,(-s[1]-.05)/.20)); expo=k.get('expo') or (.62*(1-night)+5.6*night**1.4)*(1+.55*math.exp(-((s[1]+.02)/.09)**2))
    out=DEV.create_buffer(size=w*h*16,usage=BU.STORAGE|BU.COPY_SRC)
    for y in range(0,h,rows):
        U=np.array([*eye,focal,*r,ss,*up,0,*f,0,*s,k.get('cover',.5)*(1-.55*night)*(1-.25*math.exp(-((s[1]-.3)/.2)**2)),*mo,0,w,h,y,min(rows,h-y),phase,mist,expo,-(280.16+360.9856235*d)%360*RAD,k.get('snow',3750),night**.7,0,night*moonup],np.float32)
        ub=DEV.create_buffer_with_data(data=U,usage=BU.UNIFORM)
        bg=DEV.create_bind_group(layout=PIPE.get_bind_group_layout(0),entries=[{'binding':i,'resource':{'buffer':b,'offset':0,'size':b.size}} for i,b in enumerate((ub,bH,bB,bS,out))])
        e=DEV.create_command_encoder(); p=e.begin_compute_pass(); p.set_pipeline(PIPE); p.set_bind_group(0,bg); p.dispatch_workgroups((w+7)//8,(rows+7)//8); p.end(); Q.submit([e.finish()]); Q.on_submitted_work_done_sync()
    a=np.frombuffer(Q.read_buffer(out),np.float32).reshape(h,w,4)[...,:3]; return (np.clip(a,0,1)*255+.5).astype(np.uint8)
def at(px,py,over): x,z=px*M,py*M; return (x,float(H[int(py),int(px)])+over,z)
