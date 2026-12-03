# Notes first, code later: the 20 MB folder over its lives (redrawn without the run name).
import json, sys
from pathlib import Path
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
W=Path(sys.argv[1]); OUT=sys.argv[2]
src=open(W/"figures/make_fig_graph.py").read()
pre=src[src.index("BLUE"):src.index("def code_graph")]   # colours and rcParams as in the paper
exec(pre)
D=json.load(open(W/"data"/"workspace_graphs.json"))["snapshots"]
lives=sorted(int(k.split("_")[-1]) for k in D if k.startswith("run_005_"))
F=[D[f"run_005_{i:03d}"]["function_metrics"] for i in lives]; x=[i+1 for i in lives]
fig,(ax1,ax2)=plt.subplots(2,1,figsize=(3.2,3.0),sharex=True,gridspec_kw={"hspace":0.3})
ax1.plot(x,[f["note_lines"] for f in F],color=BLUE,lw=1.4); ax1.set_ylabel("note lines",fontsize=7)
calls=[f["calls"] for f in F]; funcs=[f["functions"] for f in F]
ax2.plot(x,calls,color=BLUE,lw=1.4); ax2.plot(x,funcs,color=BLUE,lw=1.0,ls=(0,(3,2)))
ax2.text(x[-1]+0.4,calls[-1],"calls",fontsize=7,color=INK,va="center")
ax2.text(x[-1]+0.4,funcs[-1]-6,"functions",fontsize=7,color=INK,va="center")
ax2.set_ylabel("code",fontsize=7); ax2.set_xlabel("life")
for a in (ax1,ax2):
    a.axvline(10,color=MUTED,lw=0.6,ls=(0,(1,2))); a.grid(axis="y",color=GRID,lw=0.5); a.set_axisbelow(True)
    for sp in ("top","right"): a.spines[sp].set_visible(False)
ax1.set_ylim(0,None); ax2.set_ylim(0,None)
ax1.text(10.4,ax1.get_ylim()[1]*0.92,"code kit\nappears",fontsize=6.5,color=MUTED,va="top")
ax2.set_xlim(0.5,26); ax2.set_xticks([1,5,10,15,20])
fig.savefig(OUT,bbox_inches="tight",pad_inches=0.04)
