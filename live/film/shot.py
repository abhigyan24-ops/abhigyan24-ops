from land import *
EYE=at(1075,1130,650); LOOK=(760*M,3420,860*M); F=1.62
SEASON=dict(winter=((2027,1,10),2750,1.),spring=((2027,4,10),3350,.8),summer=((2027,7,10),4650,1.25),autumn=((2026,10,20),3850,1.))
def rise(day):
    for i in range(1440):
        if sun(when(i/60,day))[1]>-.014: return i/60
def shot(hour,w,h,ss=1,season='winter',**k):
    day,snow,m=SEASON[season]; R=rise(day); g=lambda c,w:math.exp(-((((hour-c+12)%24)-12)/w)**2)
    return frame(EYE,LOOK,F,hour%24,(hour%24)/24,w,h,ss,day=day,snow=snow,mist=m*(.06+.9*g(R+.5,1.7)+.3*g(24.6-R,1.3)+.3*g(1,4)),**k)
