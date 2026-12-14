"""Run with Python 3, pyreadr and pandas. Output is input.js for index.html."""
from pathlib import Path
import pyreadr, json, urllib.request
def read(k):
    f=Path(k+'.rda')
    if not f.exists():
        urllib.request.urlretrieve('https://raw.githubusercontent.com/PPgp/wpp2024/main/data/'+f.name,f)
    d=pyreadr.read_r(str(f))[k]
    d=d[d.country_code==156].astype({c:int for c in ["year","age"] if c in d})
    return d[d.year>=2019].copy()
pop={}
for k in ['popAge1dt','popprojAge1dt']:
    for year,d in read(k).groupby('year'):
        pop[year]=(d.sort_values('age')[['popM','popF']].to_numpy()*1000).round().astype(int)
mx={y:d.sort_values('age')[['mxM','mxF']].to_numpy() for y,d in read('mx1dt').groupby('year')}
data={'annual':[]}
for y in range(2020,2101):
    n=(pop[y-1]+pop[y])/2
    assert n.shape==mx[y].shape==(101,2)
    if y in [2020,2024,2094,2100]: print(y,n.sum())
    data['annual'].append([n.flatten().tolist(),mx[y].flatten().tolist()])
for k,v in [('percentASFR1dt','pasfr'),('sexRatio1dt','srb'),('tfrproj1dt','tfr')]:
    d=read(k); d=d[d.year==2100]
    data[v]=d.set_index('age')[v].to_dict() if v=='pasfr' else float(d[v].iloc[0])
print(sum(data['pasfr'].values()))
Path('input.js').write_text('const WPP='+json.dumps(data,separators=(',',':'))+';\n')
