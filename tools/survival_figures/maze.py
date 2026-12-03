"""One of the letter mazes, 7 x 7 cells, four regions; hand-transcribed as SVG
from the report's raster map (regions, walls, doorways, birth cell S)."""
import sys
C, O = 60, 20
reg = ["BBWWWWW", "BBBGWWW", "BBBGWWW", "BBBGGWW", "NNBGGGG", "NNNNNGG", "NNNNNGG"]
col = {"B": "#b9c8ec", "G": "#b5dcc0", "N": "#d8c9b8", "W": "#ececef"}
walls = [("v",1,0,1),("v",2,1,3),("h",1,2,3),("h",2,1,2),("h",3,0,1),("v",3,1,4),("h",1,4,5),("v",4,1,3),
         ("v",5,1,2),("h",2,5,6),("v",6,0,1),("h",3,4,5),("v",5,3,4),("h",4,3,4),("h",4,5,7),("h",4,0,2),
         ("v",2,4,5),("h",5,2,3),("h",5,3,5),("v",3,5,6),("v",1,5,6),("h",6,1,2),("v",5,5,6),("h",6,5,6),
         ("v",6,5,6),("v",4,6,7)]
doors = [("v",2,0,1),("h",1,3,4),("v",3,4,5),("v",5,6,7)]
def seg(k, a, b, c):
    return (O+a*C, O+b*C, O+a*C, O+c*C) if k == "v" else (O+b*C, O+a*C, O+c*C, O+a*C)
N = 2*O + 7*C
out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {N} {N}" width="{N}" height="{N}" font-family="Helvetica, Arial, sans-serif">']
for r, row in enumerate(reg):
    for c, ch in enumerate(row):
        out.append(f'<rect x="{O+c*C}" y="{O+r*C}" width="{C}" height="{C}" fill="{col[ch]}"/>')
for w in walls:
    x1, y1, x2, y2 = seg(*w)
    out.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#1d1d22" stroke-width="5" stroke-linecap="square"/>')
for d in doors:
    x1, y1, x2, y2 = seg(*d)
    out.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#d62828" stroke-width="3.5" stroke-dasharray="7 5"/>')
out.append(f'<rect x="{O}" y="{O}" width="{7*C}" height="{7*C}" fill="none" stroke="#1d1d22" stroke-width="7"/>')
for t, (x, y), fc in [("1",(1.5,3.6),"#3b5fc4"), ("2",(4.5,4.5),"#2e8b4e"), ("3",(2.5,6.5),"#8a6142"), ("4",(6.4,1.5),"#9a9aa2")]:
    out.append(f'<text x="{O+x*C}" y="{O+y*C}" font-size="26" font-weight="bold" fill="{fc}" text-anchor="middle" dominant-baseline="central">{t}</text>')
out.append(f'<circle cx="{O+3.5*C}" cy="{O+3.5*C}" r="12" fill="none" stroke="#d62828" stroke-width="2.5"/>'
           f'<text x="{O+3.5*C}" y="{O+3.5*C}" font-size="14" font-weight="bold" fill="#d62828" text-anchor="middle" dominant-baseline="central">S</text>')
out.append("</svg>")
open(sys.argv[1], "w").write("\n".join(out))
