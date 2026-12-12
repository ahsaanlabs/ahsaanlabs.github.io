"""Assemble a lab page: python build.py cnn   ->  ../dl/cnn.html"""
import sys, pathlib
here = pathlib.Path(__file__).parent
def rd(n): return (here / n).read_text(encoding='utf-8')
def build(name):
    t = rd(f'{name}.template.html')
    t = t.replace('/*KATEX_CSS*/', rd('katex.css.part') + '\n</style>')
    t = t.replace('/*COMMON_CSS*/', rd('common.css'))
    t = t.replace('/*KATEX_JS*/', rd('katex.js.part'))
    t = t.replace('/*COMMON_JS*/', rd('brand.js') + chr(10) + rd('common.js'))
    t = t.replace('/*PANEL_JS*/', rd('panel.js'))
    import re
    t = re.sub(r'/\*INCLUDE:([\w.]+)\*/', lambda mo: rd(mo.group(1)), t)
    if '/*DEFAULTS_JS*/' in t: t = t.replace('/*DEFAULTS_JS*/', rd(f'{name}_defaults.js'))
    import os
    if os.environ.get('ATLAS_ONLY') or os.environ.get('PUBLIC'): t = t.replace('<a href="agentic.html">Agentic AI</a>', '')
    only = os.environ.get('ATLAS_ONLY')  # e.g. "76-96": publish only these concept ids
    if name == 'atlas' and only:
        a, b = map(int, only.split('-'))
        t = t.replace('/*PUBLIC_FILTER*/', "(function(){const ok=i=>i>=%d&&i<=%d;for(const k of Object.keys(DIAGRAMS))if(!ok(+k))delete DIAGRAMS[k];for(const s of SECTIONS)s.ids=s.ids.filter(ok);for(let i=SECTIONS.length-1;i>=0;i--)if(!SECTIONS[i].ids.length)SECTIONS.splice(i,1);})();" % (a, b))
        t = t.replace('96 concepts in 9 modules', '%d concepts: RAG and multi-agent teams' % (b - a + 1)).replace('VISUAL LEARNING SERIES · 9 MODULES', 'VISUAL LEARNING SERIES · PART 1')
        t = re.sub(r'<a href="agentic.html">[^<]*</a>', '', t)
    else:
        t = t.replace('/*PUBLIC_FILTER*/', '')
    out = here.parent / ('tests' if name=='atlas_gallery' else 'dl') / ({'nn': 'neural-network', 'atlas': 'ashmind'}.get(name, name) + '.html')  # rnn -> rnn.html
    out.write_text(t, encoding='utf-8'); print(out, len(t))
for n in sys.argv[1:]: build(n)
