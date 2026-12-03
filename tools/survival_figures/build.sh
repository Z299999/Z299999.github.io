#!/bin/sh
# Rebuild the vector figures of research/survival/ from their TikZ and matplotlib
# sources. Usage: tools/survival_figures/build.sh <report-dir>
# <report-dir> is the private report folder (it has figures/ and data/); it is
# not in this repository. Needs pdflatex, pdftocairo and python3 + matplotlib.
set -e
SRC=$(cd "$1" && pwd); HERE=$(cd "$(dirname "$0")" && pwd)
OUT="$HERE/../../assets/img/research"; TMP=$(mktemp -d); cd "$TMP"
PRE='\documentclass[border=4pt]{standalone}
\usepackage[T1]{fontenc}\usepackage{lmodern}\renewcommand{\familydefault}{\sfdefault}
\usepackage{amsmath,amssymb}\usepackage{tikz}
\usetikzlibrary{arrows.meta, positioning, calc, patterns, decorations.pathmorphing, decorations.pathreplacing, fit, backgrounds}
\definecolor{head}{RGB}{40,40,140}\definecolor{body}{RGB}{235,104,52}
\tikzset{>=Latex, blk/.style={draw=black, rounded corners=2pt, align=center, inner sep=4pt, fill=white}, lab/.style={font=\scriptsize, align=center}, ax/.style={->, black!70, line width=0.5pt}}
\newcommand{\room}[1]{\draw[black!45, line width=0.8pt] (0.2,0) -- (2.75,0); \fill[black!12] (2.55,0) rectangle (2.75,2.1); \pic at (2.4,#1+0.16) {charger};}'
mk() { printf '%s\n%s\n\\begin{document}\n%s\n\\end{document}\n' "$PRE" "$2" "$3" > "$1.tex"
       pdflatex -interaction=nonstopmode -halt-on-error "$1.tex" >/dev/null
       pdftocairo -svg "$1.pdf" "$OUT/survival-$1.svg"; }
# the rising charger: crawl, kneel, stand (the slide's fourth room is left out)
mk charger "" "\\input{$HERE/charger_body.tex}"
mk controller "\\input{$SRC/figures/iofig.tex}" '\iofig'
mk memskill "\\input{$SRC/figures/thought.tex}" '\thoughtmemory'
mk globe "\\input{$SRC/figures/latnet.tex}" '\latnetglobeteaser'
python3 "$HERE/notes.py" "$SRC" notes.pdf && pdftocairo -svg notes.pdf "$OUT/survival-notes.svg"
pdftocairo -svg "$SRC/figures/fig_cutoff_teaser.pdf" "$OUT/survival-cutoff.svg"
pdftocairo -svg "$SRC/figures/fig_rhythm.pdf" "$OUT/survival-rhythm.svg"
python3 "$HERE/maze.py" "$OUT/survival-maze.svg"
echo "figures written to $OUT"
