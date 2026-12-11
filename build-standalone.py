from pathlib import Path
from base64 import b64encode
import json
import re
d=Path(__file__).resolve().parent / 'dist'
def script(js):
 assert '</script' not in js.lower()
 return '<script>\n'+js+'\n</script>'
art={str(p.relative_to(d)):'data:image/webp;base64,'+b64encode(p.read_bytes()).decode() for p in sorted(d.rglob('*.webp'))}
assert len(art)==64,len(art) # 44 cards + 19 items + one stadium
audio={str(p.relative_to(d)):'data:audio/mpeg;base64,'+b64encode(p.read_bytes()).decode() for p in sorted((d/'audio').glob('*.mp3'))}
assert len(audio)==5,len(audio)
assets=script('const inlineCardArt = '+json.dumps(art)+'; const inlineAudio = '+json.dumps(audio)+';')
html=(d/'index.html').read_text().replace(' src="stadium/diamond-club.webp"','')
css='\n'.join(line for line in '\n'.join((d/css).read_text() for css in ['style.css','diamond.css','broadcast.css','home.css']).split('\n') if not line.startswith('@import '))
links=r'(?:<link rel="stylesheet" href="(?:style|diamond|broadcast|home)\.css(?:\?[^"]+)?">){4}'
html,n=re.subn(links,lambda _: '<style>\n'+css+'\n</style>',html)
assert n==1
for name in ['card-tuning','content','engine','save','home','sound','tutorial','ui','field']:
 pattern=rf'<script src="{name}\.js(?:\?[^"]+)?"></script>'
 html,n=re.subn(pattern,lambda _: script((d/f'{name}.js').read_text()),html)
 assert n==1,name
html=html.replace('<script>',assets+'<script>',1)
(d.parent / 'OUTMAKER_v0.20.html').write_text(html, encoding='utf-8')
