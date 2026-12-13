"""WCAG contrast check for the design tokens (dev helper)."""
import math
def hx(h): h=h.lstrip('#'); return [int(h[i:i+2],16)/255 for i in (0,2,4)]
def lin(c): return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
def unlin(c): return 12.92*c if c<=0.0031308 else 1.055*c**(1/2.4)-0.055
def L(rgb): r,g,b=map(lin,rgb); return 0.2126*r+0.7152*g+0.0722*b
def cr(a,b): a,b=L(a),L(b); return (max(a,b)+0.05)/(min(a,b)+0.05)
def over(fg,a,bg): return [f*a+b*(1-a) for f,b in zip(fg,bg)]
def oklab(rgb):
    r,g,b=map(lin,rgb)
    l=0.4122214708*r+0.5363325363*g+0.0514459929*b; m=0.2119034982*r+0.6806995451*g+0.1073969566*b; s=0.0883024619*r+0.2817188376*g+0.6299787005*b
    l,m,s=[x**(1/3) for x in (l,m,s)]
    return [0.2104542553*l+0.7936177850*m-0.0040720468*s, 1.9779984951*l-2.4285922050*m+0.4505937099*s, 0.0259040371*l+0.7827717662*m-0.8086757660*s]
def fromok(c):
    L_,a,b=c; l=L_+0.3963377774*a+0.2158037573*b; m=L_-0.1055613458*a-0.0638541728*b; s=L_-0.0894841775*a-1.2914855480*b
    l,m,s=l**3,m**3,s**3
    r=4.0767416621*l-3.3077115913*m+0.2309699292*s; g=-1.2684380046*l+2.6097574011*m-0.3413193965*s; bb=-0.0041960771*l-0.7034186147*m+1.7076147010*s
    return [min(1,max(0,unlin(x))) for x in (r,g,bb)]
def mix(a,p,b): A,B=oklab(a),oklab(b); return fromok([x*p+y*(1-p) for x,y in zip(A,B)])
W=[1,1,1]; K=[0,0,0]
themes={'dark':dict(bg=hx('#1E1C2B'),lab=W,labs=[.92,.64,.40]),'light':dict(bg=hx('#FBF9F4'),lab=K,labs=[.86,.62,.38])}
ok=lambda v,t=4.5:('PASS' if v>=t else 'FAIL')
for t,d in themes.items():
    for n,a in zip(['label','label-2','label-3'],d['labs']):
        v=cr(over(d['lab'],a,d['bg']),d['bg']); print(f"{t:5} {n:8} on window  {v:5.2f} {ok(v) if n!='label-3' else '(placeholder/disabled only)'}")
acc={'gold':('#D4A548','#1B1A35'),'blue':('#0A84FF','#FFFFFF'),'purple':('#A550E0','#FFFFFF'),'pink':('#F0407A','#FFFFFF'),'red':('#E5372C','#FFFFFF'),'orange':('#FF9F0A','#1B1A35'),'yellow':('#FFD60A','#1B1A35'),'green':('#2DBE55','#0E2414'),'graphite':('#8E8E93','#FFFFFF')}
print()
for k,(a,ink) in acc.items():
    A=hx(a); i=cr(hx(ink),A)
    td=cr(mix(A,.78,W),themes['dark']['bg']); tl=cr(mix(A,.58,K),themes['light']['bg'])
    print(f"{k:8} ink-on-fill {i:5.2f} {ok(i)} | text dark {td:5.2f} {ok(td)} | text light {tl:5.2f} {ok(tl)}")
