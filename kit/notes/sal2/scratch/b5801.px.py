# px.py: B5801 (3): by a sum, no draw: where the smoke's foot (the measure's tip) and the ember's outer ring fall in the seat's still.
# The seat's camera by files: eye = stillInputs head [0, seat.eyeHeightM 1.2, tableDiameterM/2 + 0.3 = 0.9] (src/core/world.ts 1034);
# aim = FITTED.V1 yaw 0, pitch -10.1 degrees (src/scenes/room/fit.ts 93; src/scenes/room/layout.ts aim()); upright field 70 degrees
# (config formats.seatFovDegrees); three.js PerspectiveCamera, y up (the sum of src/world/bench/men.mjs project()).
import math
eye=(0,1.2,0.9); pitch=math.radians(-10.1); fov=70
f=(0,math.sin(pitch),-math.cos(pitch))
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def unit(a):
    l=math.sqrt(dot(a,a)); return tuple(x/l for x in a)
r=unit(cross(f,(0,1,0))); u=cross(r,f); t=math.tan(math.radians(fov)/2)
def proj(p,w,h):
    d=sub(p,eye); z=dot(d,f)
    return ((dot(d,r)/(z*t*(w/h))+1)/2*w,(1-dot(d,u)/(z*t))/2*h,h/(2*z*t),z)
tip=(0.155807,1.132308,-0.544687); ring=(0.147432,1.113863,-0.499076); width=0.008
for name,(w,h) in {'1280x960 (the strip)':(1280,960),'2720x1530 (formats.seatStill)':(2720,1530),'1920x1080':(1920,1080)}.items():
    a=proj(tip,w,h); b=proj(ring,w,h)
    dx=a[0]-b[0]; dy=a[1]-b[1]
    print(f'{name}: foot at px ({a[0]:.1f}, {a[1]:.1f}), {a[3]*1000:.0f} mm ahead, {a[2]/1000:.3f} px a mm; ring at px ({b[0]:.1f}, {b[1]:.1f}), {b[3]*1000:.0f} mm ahead, {b[2]/1000:.3f} px a mm;'
          f' foot minus ring: {dx:+.1f} px across (right +), {dy:+.1f} px down (down +), {math.hypot(dx,dy):.1f} px; the thread 8 mm wide at its foot is {width*a[2]:.1f} px; the cigar 153.2 mm long would be up to {0.1532*b[2]:.0f} px')
d=sub(tip,ring); print('foot minus ring in the room, mm: %.2f right, %.2f up, %.2f toward Sal (away from the seat); %.2f mm in all; along the line of sight %.2f mm, across it %.2f mm'%(d[0]*1000,d[1]*1000,-d[2]*1000,math.sqrt(dot(d,d))*1000,dot(d,unit(sub(ring,eye)))*1000,math.sqrt(dot(d,d)-dot(d,unit(sub(ring,eye)))**2)*1000))
m=proj((-0.0012,1.2708,-0.599),1280,960); print('a check of the sum: places.json mount falls at px (%.1f, %.1f) at 1280x960; the strip of 3:40 AM logged the mount at about (639, 321)'%(m[0],m[1]))
import math as _m
print('seen from the seat: the foot stands %.2f degrees from the ring (%.2f mm across the line of sight at %.0f mm); this does not change with the picture\'s size'%(_m.degrees(_m.atan2(21.53,1393+0)),21.53,_m.sqrt(sum((a-b)**2 for a,b in zip(ring,eye)))*1000))
