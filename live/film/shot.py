from land import *
LOOK=(760*M,3470,860*M); F=1.62
# date, snow line, mist, cloud
SEASON=dict(winter=((2027,1,10),2750,1.,.50),spring=((2027,4,10),3350,.8,.58),summer=((2027,7,10),4650,1.25,.72),autumn=((2026,10,20),3850,1.,.42))
def eye(u): # a slow loop through the air, like a drone that never lands
    a=2*math.pi*u; x,y,z=at(1075,1130,650); return (x+230*math.sin(a),y+45*math.cos(a),z+150*math.sin(a+1.1))
def rise(day):
    for i in range(1440):
        if sun(when(i/60,day))[1]>-.014: return i/60
def shot(hour,w,h,ss=1,season='winter',u=None,**k):
    day,snow,m,cover=SEASON[season]; R=rise(day); g=lambda c,w:math.exp(-((((hour-c+12)%24)-12)/w)**2); u=(hour%24)/24 if u is None else u
    return frame(eye(u),LOOK,F,hour%24,u,w,h,ss,day=day,snow=snow,cover=k.pop('cover',cover),mist=m*(.06+.9*g(R+.5,1.7)+.3*g(24.6-R,1.3)+.3*g(1,4)),**k)
