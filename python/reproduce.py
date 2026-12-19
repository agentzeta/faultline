from run import run
from pathlib import Path
for scale in ['smoke','demo']:
    s=run(scale,answer=Path('../evidence/playground')/(scale+'.json'))['score']
    print('quotes',s['quotes_matched'],s['quotes_checked'])
    print([(r['id'],r['reason']) for r in s['details'] if not r['ok']])
    assert s['exact']=={'smoke':4,'demo':17}[scale]
