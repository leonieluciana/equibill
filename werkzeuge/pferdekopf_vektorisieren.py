# Wandelt die selbst erstellte Pferdekopf-Silhouette in einen SVG-Pfad um (Chat-Knopf, 34er Sprechblase).
# Aufruf: python3 werkzeuge/pferdekopf_vektorisieren.py silhouette.png   (braucht Pillow).
# Ergebnis: werkzeuge/pferdekopf-pfad.txt; der Pfad steht in allen Seiten im Chat-Knopf (class chat__icon-horse).
import sys
from PIL import Image
import math
src=sys.argv[1]
im=Image.open(src).convert('L')
bb=im.point(lambda v:255 if v<128 else 0).getbbox()
im=im.crop(bb)
W=220; H=round(im.height*W/im.width)
im=im.resize((W,H),Image.LANCZOS).point(lambda v:255 if v<128 else 0)
px=im.load()
black=lambda x,y:0<=x<W and 0<=y<H and px[x,y]==255
edges={}
def add(a,b): edges.setdefault(a,[]).append(b)
for y in range(H):
  for x in range(W):
    if black(x,y):
      if not black(x,y-1): add((x,y),(x+1,y))
      if not black(x+1,y): add((x+1,y),(x+1,y+1))
      if not black(x,y+1): add((x+1,y+1),(x,y+1))
      if not black(x-1,y): add((x,y+1),(x,y))
loops=[]
while edges:
  s=next(iter(edges)); loop=[s]; cur=s
  while True:
    nxt=edges[cur].pop()
    if not edges[cur]: del edges[cur]
    if nxt==s: break
    loop.append(nxt); cur=nxt
    if cur not in edges: break
  loops.append(loop)
loop=max(loops,key=len)
print(len(loops),'Schleifen, grösste',len(loop),'Punkte',W,H)
def rdp(p,e):
  if len(p)<3: return p
  (x1,y1),(x2,y2)=p[0],p[-1]; dx,dy=x2-x1,y2-y1; n=math.hypot(dx,dy) or 1
  m,i=0,0
  for k in range(1,len(p)-1):
    d=abs(dy*p[k][0]-dx*p[k][1]+x2*y1-y2*x1)/n
    if d>m:m,i=d,k
  if m>e: return rdp(p[:i+1],e)[:-1]+rdp(p[i:],e)
  return [p[0],p[-1]]
i0=min(range(len(loop)),key=lambda i:(loop[i][0],loop[i][1]))
lp=loop[i0:]+loop[:i0]+[loop[i0]]
far=max(range(len(lp)),key=lambda k:(lp[k][0]-lp[0][0])**2+(lp[k][1]-lp[0][1])**2)
simp=rdp(lp[:far+1],1.0)[:-1]+rdp(lp[far:],1.0)[:-1]
print(len(simp),'Punkte nach Vereinfachung')
h=17.0; sc=h/H; w=W*sc; ox=16-w/2+0.3; oy=4.6
pts=[(ox+x*sc,oy+y*sc) for x,y in simp]
d='M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'z'
open('werkzeuge/pferdekopf-pfad.txt','w').write(d)
print(len(d),'Zeichen; Breite',round(w,1))
