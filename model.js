// Pairs are always male, female. Input ages run from 0 to the open group 100+.
const years=Array.from({length:107},(_,i)=>2020+i), quit=[0,30,45,60];
const bands=Array.from({length:21},(_,i)=>i===20?'100+':i*5+'–'+(i*5+4));
const cases=['Current rates','Quit at 30','Quit at 45','Quit at 60'];
const raw=[[.181,.018],[.317,.027],[.353,.016],[.349,.028],[.262,.023]];
const targets=[.439,.018], pooled=[.146,.253,.272,.264,.25,.192];
const stroke=[[139.1,92.7],[528.5,339.9],[908.6,738],[1486.9,1219.7],[2216.6,1998]];
const mortality=[1.33,1.51], strokeRR=[1.28,1.25], formerRR=[2.8,1.03,1.47,1.74];
const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)), sum=x=>x.reduce((a,b)=>a+b,0);
const base=WPP.annual.slice(), ages=arr(202,i=>Math.floor(i/2));
for(let t=81;t<years.length;t++){
  const [n,m]=base[t-1],next=Array(202).fill(0);
  for(let i=0;i<n.length;i++){
    const j=i>=200?i:i+2;
    next[j]+=n[i]*Math.exp(-(m[i]+m[j])/2);
  }
  let births=0;
  for(const [age,pct] of Object.entries(WPP.pasfr)){
    const i=2*age+1;
    births+=(n[i]+next[i])/2*WPP.tfr*pct/100;
  }
  for(let s=0;s<2;s++)next[s]=births*(s?1:WPP.srb)/(1+WPP.srb)*Math.exp(-m[s]/2);
  base.push([next,m]);
}
// Rake smoker counts by single year of age and sex to the 2024 survey margins.
const group=a=>Math.min(5,Math.floor(a/10)-1-(a>=20?1:0));
const seed=ages.map((a,i)=>a<15?0:raw[a<=30?0:a<=40?1:a<=50?2:a<60?3:4][i%2]);
const adults=base[4][0].map((n,i)=>ages[i]>=15?n:0);
const totalBy=(x,fn,j)=>sum(x.map((v,i)=>fn(i)===j?v:0));
const sex=i=>i%2, ag=i=>group(ages[i]);
const totals=targets.map((v,s)=>v*totalBy(adults,sex,s));
const ageGoals=pooled.map((v,k)=>v*totalBy(adults,ag,k));
const adjusted=ageGoals.map(v=>v*sum(totals)/sum(ageGoals));
let fit=seed.map((p,i)=>p*adults[i]);
for(let k=0;k<30;k++){
  for(const [goal,fn] of [[adjusted,ag],[totals,sex]]){
    const factor=goal.map((v,j)=>v/totalBy(fit,fn,j));
    fit=fit.map((v,i)=>adults[i]?v*factor[fn(i)]:0);
  }
}
const rates=fit.map((v,i)=>adults[i]?v/adults[i]:0);
function simulate({coverage=1,original=false,limit=false,start=2027}={}){
  const p=original?seed:rates;
  return quit.map((q,k)=>{
    let extra=Array(202).fill(0),open=[0,0];
    return years.map((y,t)=>{
      const [n,m]=base[t],next=Array(202).fill(0),openIn=[0,0],allIn=[0,0];
      // population, additional survivors, current smokers, excess mortality,
      // excess incident strokes, current-smoker excess mortality, current-smoker excess strokes
      const cells=arr(42,()=>Array(7).fill(0));
      ages.forEach((a,i)=>{
        const s=i%2,d=a-q, j=a===100?i:i+2;
        const fraction=!k?0:a===100?open[s]:d>=0&&y-d>=start?coverage:0;
        const affected=n[i]*p[i]*fraction, current=n[i]*p[i]-affected;
        const gain=extra[i], after=affected+gain;
        const rr=a<40||(limit&&a>=80)?1:mortality[s];
        const rest=m[i]/(1+p[i]*(rr-1)), excess=rest*(rr-1);
        const reduced=1-Math.min(1,Math.max(0,d/5))*(1-(formerRR[k]-1)/(formerRR[0]-1));
        const h=rest+excess*reduced;
        const st=a<40?0:stroke[Math.min(4,Math.floor((a-40)/10))][s]/100000;
        const sx=st*(strokeRR[s]-1)/(1+p[i]*(strokeRR[s]-1));
        const residual=Math.max(0,1-Math.max(0,d)/10);
        const v=[n[i]+gain,gain,current,excess*(current+after*reduced),sx*(current+after*residual),excess*current,sx*current];
        const cell=cells[Math.floor(a/5)*2+s];
        v.forEach((x,b)=>cell[b]+=x);
        next[j]+=gain*Math.exp(-h)+affected*(Math.exp(-h)-Math.exp(-rest*rr));
        if(a>=99){
          const weight=n[i]*Math.exp(-m[i]);
          allIn[s]+=weight; openIn[s]+=weight*fraction;
        }
      });
      open=openIn.map((v,s)=>v/allIn[s]);extra=next;
      return {cells,total:arr(7,b=>sum(cells.map(c=>c[b])))};
    });
  });
}
