const fs=require('node:fs'),assert=require('node:assert/strict');
const run=simulate();
for(let s=0;s<2;s++)assert(Math.abs(totalBy(fit,sex,s)/totalBy(adults,sex,s)-targets[s])<1e-10);
const half=simulate({coverage:.5}),zero=simulate({coverage:0});
for(let t=0;t<107;t++)for(let k=0;k<4;k++)for(let j=0;j<42;j++){
  const b=run[0][t].cells[j], c=run[k][t].cells[j];
  assert(c.every(v=>v>=0&&isFinite(v)));
  assert(c[2]<=b[2]&&c[2]<=c[0]&&Math.abs(c[0]-b[0]-c[1])<.00001);
  assert.deepEqual(zero[k][t].cells[j],b);
  if(t<7)assert.deepEqual(b,c);
  c.forEach((v,i)=>assert(Math.abs((v+b[i])/2-half[k][t].cells[j][i])<.00001));
}
for(const y of [2024,2050,2094,2100,2126])console.log(y,run.map(k=>k[y-2020].total.map(Math.round)));
console.log('80+ excluded',simulate({limit:true}).map(k=>Math.round(k[80].total[1])));
console.log('Deng',simulate({original:true}).map(k=>Math.round(k[80].total[1])));
fs.writeFileSync('results.json',JSON.stringify({years,bands,cases,rates,seed,stroke,formerRR,pooled,targets,base,run,WPP}));
