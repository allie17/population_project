'use strict';
const $=id=>document.getElementById(id),html=(id,s)=>$(id).innerHTML=s;
const colors=['#55748a','#008373','#cc5d21','#8053ac'];
const measures=['Population','Extra alive','Smokers','Deaths','Strokes'];
const labels=['Total population','Additional people alive','Current smokers','Annual excess deaths','Annual excess first strokes'];
let metric=0,t=80,end=80,active=[0,1,2,3],run,timer;
const fmt=n=>Math.round(n).toLocaleString('en-US'),compact=n=>Math.abs(n)>=1e9?(n/1e9).toFixed(3)+'B':Math.abs(n)>=1e6?(n/1e6).toFixed(2)+'M':Math.abs(n)>=1e3?(n/1e3).toFixed(1)+'K':fmt(n);
const diff=n=>Math.abs(n)<.5?'0':(n>0?'+':'−')+compact(Math.abs(n));
const tick=n=>n>=1e6?+(n/1e6).toFixed(2)+'M':n>=1000?+(n/1000).toFixed(2)+'K':fmt(n);
const config=()=>({coverage:+$('coverage').value/100,original:$('source').selectedIndex===1,limit:$('limit').checked});
// Aggregate the original demographic series independently of every smoking input.
const UN=4, names=[...cases,'UN default'];
const unSeries=WPP.annual.map(([people])=>{
 const cells=arr(42,()=>[0]);
 people.forEach((n,i)=>cells[2*Math.floor(i/10)+i%2][0]+=n);
 return {cells,total:[sum(people)]};
});
function compute(){run=[...simulate(config()),unSeries];render()}
function withUN(){return metric===0&&t<unSeries.length&&$('un').checked}
function selectAll(on){
 active=on?[0,1,2,3]:[];
 cases.forEach((v,k)=>$('c'+k).checked=on);
}
$('un').onchange=render;


const dot=k=>k===UN?'<i class="dot unKey"></i>UN default': '<i class="dot" style="--c:'+colors[k]+'"></i>'+cases[k];
html('tabs',measures.map((v,i)=>'<button id="b'+i+'">'+v+'</button>').join(''));
measures.forEach((v,i)=>$('b'+i).onclick=()=>{metric=i;render()});
html('options',cases.map((v,k)=>'<label class="opt" id="card'+k+'" style="--c:'+colors[k]+'"><span class="row"><span><input type="checkbox" id="c'+k+'" checked>'+v+'</span><small id="tag'+k+'"></small></span><span class="row"><strong id="n'+k+'"></strong><span class="diff" id="d'+k+'"></span></span></label>').join(''));
cases.forEach((v,k)=>$('c'+k).onchange=()=>{
 active=arr(4,i=>i).filter(i=>$('c'+i).checked);
 if(!active.length&&!withUN()){$('c'+k).checked=true;active=[k]}render();
});
function render(){
 const available=metric===0&&t<unSeries.length;
 if(!active.length&&!withUN()){active=[0];$('c0').checked=true}
 const layers=withUN()?[UN,...active]:active;
 $('unCard').hidden=!available;
 $('unCard').classList.toggle('off',!withUN());
 $('solo').textContent=active.length?'Show only UN':'Show all';
 $('solo').onclick=()=>{stop();selectAll(!active.length);$('un').checked=true;render()};
 if(available){
  const n=unSeries[t].total[0];
  $('unTotal').textContent=compact(n);$('unTotal').title=fmt(n);
  $('unChange').textContent=t?diff(n-unSeries[t-1].total[0])+' vs '+(years[t]-1):'First year';
 }
 $('referenceNote').hidden=!available;
 $('referenceNote').textContent=active.length?'UN default and Current rates have identical population counts. The UN already accounts for deaths from all causes. The current-rates layer adds smoking estimates without subtracting those deaths again.':'The unadjusted UN population includes deaths from all causes. Select a quitting age to compare it with the modeled population.';

 $('tip').hidden=true;$('time').value=years[t];$('year').value=years[t];$('prev').disabled=t===0;$('next').disabled=t===end;
 $('coverageText').textContent=$('coverage').value+'%';
 $('status').textContent=years[t]+(t>80?' extension':t<4?' estimate':' projection');
 $('notice').hidden=t<=80&&t>=7;
 $('notice').textContent=t>80?'Illustrative extension beyond the UN projection. Fertility and mortality stay at 2100 levels, with no migration.':'The policies begin in 2027. All four scenarios have the same values for this year.';
 html('ticks',(end===80?[2020,2040,2060,2080,2100]:[2020,2047,2073,2100,2126]).map(y=>'<span>'+y+'</span>').join(''));
 measures.forEach((v,i)=>$('b'+i).setAttribute('aria-pressed',i===metric));
 html('measure',labels[metric]+' in '+years[t]+'. Toggle layers to compare.');
 cases.forEach((v,k)=>{
  const n=run[k][t].total[metric],delta=n-run[0][t].total[metric];
  $('card'+k).classList.toggle('on',active.includes(k));
  $('tag'+k).textContent=k?'':'Baseline';
  $('n'+k).textContent=compact(n);$('n'+k).title=fmt(n);
  $('d'+k).textContent=k&&metric!==1?diff(delta):'';
  $('d'+k).title='Difference from baseline in people: '+fmt(delta);
 });
 html('legend',layers.map(k=>'<span>'+dot(k)+'</span>').join(''));
 const val=(k,i)=>run[k][t].cells[i][metric];
 const top=Math.max(...layers.flatMap(k=>run[k][t].cells.map(c=>c[metric])));
 // Same axis across all years, coverage settings, prevalence sources and selected layers.
 const ceil=[72000000,3200000,40000000,400000,120000][metric];
 $('scaleNote').textContent='Fixed scale across years · 0 to '+tick(ceil)+' per side';
 const axis=arr(5,i=>'<span>'+tick(i*ceil/4)+'</span>');
 function bars(i){
  const order=active.slice().sort((a,b)=>val(b,i)-val(a,i)||b-a);
  return '<div class="bars">'+order.map((k,j)=>{
   const n=val(k,i);if(n===0)return '';
   const style='--c:'+colors[k]+';width:'+100*n/ceil+'%;';
   return '<i style="'+style+'"></i>';
  }).join('')+(withUN()?'<i class="unRef'+(active.length?'':' solo')+'" style="width:'+100*val(UN,i)/ceil+'%"></i>':'')+(metric===0&&active.length>1?order.filter(k=>k&&val(k,i)>val(0,i)).map((k,j)=>'<i class="outline" style="--c:'+colors[k]+';width:'+100*val(k,i)/ceil+'%;top:'+(10+j*26)+'%;height:26%"></i>').join(''):'')+'</div>'
 }
 html('plot','<div class="sex"><span>Male</span><span>Age</span><span>Female</span></div>'+arr(21,z=>{
   const b=20-z;
   return '<div class="band" tabindex="0" role="img" data-band="'+b+'" aria-label="Age '+bands[b]+'. '+layers.map(k=>names[k]+' male '+fmt(val(k,b*2))+', female '+fmt(val(k,b*2+1))).join('. ')+'">'+bars(b*2)+'<span>'+bands[b]+'</span>'+bars(b*2+1)+'</div>';
 }).join('')+'<div class="axis"><div>'+axis.slice().reverse().join('')+'</div><span></span><div>'+axis.join('')+'</div></div>');
 for(const el of document.querySelectorAll('.band')){
  const b=Number(el.dataset.band);
  const show=ev=>{
    const tip=$('tip');tip.hidden=false;
    html('tip','<table><caption>'+years[t]+' · Ages '+bands[b]+'</caption><tr><th>'+measures[metric]+'</th><th>Male</th><th>Female</th></tr>'+layers.map(k=>'<tr><td>'+dot(k)+'</td>'+[0,1].map(s=>'<td>'+fmt(val(k,b*2+s))+'</td>').join('')+'</tr>').join('')+'</table>');
    const rect=el.getBoundingClientRect(),x=ev.clientX||rect.x+30,y=ev.clientY||rect.y;
    tip.style.left=Math.max(3,Math.min(innerWidth-tip.offsetWidth-6,x+12))+'px';
    tip.style.top=(y+tip.offsetHeight+23>innerHeight?Math.max(0,y-tip.offsetHeight-15):y+15)+'px';
  };
  el.onpointermove=el.onfocus=el.onclick=show;el.onpointerleave=el.onblur=()=>$('tip').hidden=true;
 }
 const info=['Each layer starts at zero. The colored edges show where populations differ. Select <b>Extra alive</b> to magnify the difference.','Read each color from the center to its outer edge. These overlapping bars show additional survivors relative to current rates.','Each layer starts at zero. Counts cover ages 15 and over. See View data for the share of smokers in each group.','Each layer starts at zero. Annual deaths attributable to smoking among current smokers and policy quitters. Excess mortality is modeled from age 40.','Each layer starts at zero. Annual first strokes attributable to smoking at ages 40 and over. Fatal strokes can overlap with deaths.'];
 html('caption',(active.length?info[metric]:'The dashed outline shows the UN reference only.')+' Hover or tap a row for counts.'+(top===0?' There is no modeled difference for this selection.':''));
 trend();
}
function trend(){
 const box=$('trend'),W=box.clientWidth||600,x=i=>48+i*(W-64)/end;
 const shown=active.filter(Boolean),max=Math.max(1e6,...shown.flatMap(k=>run[k].slice(0,end+1).map(d=>d.total[1])));
 const maxY=Math.ceil(max/2e6)*2e6,y=v=>173-152*v/maxY;
 const tag=(a,b,v,anchor='middle')=>'<text x="'+a+'" y="'+b+'" fill="#60747b" text-anchor="'+anchor+'" font-size="11">'+v+'</text>';
 let svg=end>80?'<rect x="'+x(80)+'" width="'+(x(end)-x(80))+'" y="12" height="162" fill="#fff3df"/>':'';
 for(let j=0;j<=4;j++){
  let h=y(maxY*j/4);svg+='<path stroke="#dce5e2" d="M48 '+h+'H'+x(end)+'"/>'+tag(39,h+4,tick(maxY*j/4),'end');
 }
 for(let i of end>80?[0,27,53,80,106]:[0,20,40,60,80])svg+=tag(x(i),194,years[i]);
 svg+='<path stroke="#627579" stroke-dasharray="3 4" d="M'+x(t)+' 12V173"/>';
 for(let k of shown){
  svg+='<polyline fill="none" stroke-width="2.6" stroke="'+colors[k]+'" points="'+run[k].slice(0,end+1).map((d,i)=>x(i)+','+y(d.total[1])).join(' ')+'"/><circle cx="'+x(t)+'" cy="'+y(run[k][t].total[1])+'" r="4" fill="'+colors[k]+'"/>';
 }
 box.innerHTML='<svg role="img" aria-label="Additional population over time" viewBox="0 0 '+W+' 205">'+svg+'</svg><div class="legend">'+(shown.length?shown.map(k=>'<span>'+dot(k)+' <b>'+diff(run[k][t].total[1])+'</b></span>').join(''):'Select a quitting scenario to see the difference.')+'</div>';
 box.querySelector('svg').onclick=ev=>go(Math.round((ev.clientX-box.getBoundingClientRect().x-48)/(W-64)*end));
}
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶';$('play').setAttribute('aria-label','Play years')}
function go(i){stop();t=Math.max(0,Math.min(end,i));render()}
$('time').oninput=ev=>go(+ev.target.value-2020);
$('prev').onclick=()=>go(t-1);$('next').onclick=()=>go(t+1);
$('play').onclick=()=>{
 if(timer)return stop();if(t===end)t=0;render();$('play').textContent='Ⅱ';$('play').setAttribute('aria-label','Pause years');
 timer=setInterval(()=>{t++;render();if(t===end)stop()},380);
};
$('extend').onchange=()=>{end=$('extend').checked?106:80;$('time').max=years[end];go(t)};
$('coverage').oninput=$('limit').onchange=$('source').onchange=compute;
$('reset').onclick=()=>{stop();selectAll(true);$('un').checked=true;$('source').selectedIndex=0;$('coverage').value=100;$('limit').checked=$('extend').checked=false;t=end=80;$('time').max=2100;metric=0;compute()};
$('refs').onclick=$('method').onclick=()=>{stop();html('explain',notes.map(([h,v])=>'<h3>'+h+'</h3><p>'+v+'</p>').join('')+'<h2>Sources</h2>'+sources.map(([h,u,v])=>'<p><a href="'+u+'" target="_blank" rel="noopener">'+h+'</a> · '+v+'</p>').join(''));$('methods').showModal()};
$('table').onclick=()=>{
 stop();$('dt').textContent='China in '+years[t];
 const unTable=withUN()?'<h3>'+dot(UN)+'</h3><p>Population only. UN values do not depend on the smoking controls.</p><table><thead><tr><th>Age</th><th>Male</th><th>Female</th><th>Total</th></tr></thead><tbody>'+bands.map((b,j)=>{
   const n=unSeries[t].cells[2*j][0],m=unSeries[t].cells[2*j+1][0];
   return '<tr><td>'+b+'</td><td>'+fmt(n)+'</td><td>'+fmt(m)+'</td><td>'+fmt(m+n)+'</td></tr>';
 }).join('')+'</tbody></table>':'';
 html('details',unTable+(active.length?'<p>Selected scenarios. Events are annual smoking-attributable estimates. Smoking below age 15 is excluded.</p>':'')+active.map(k=>'<h3>'+dot(k)+'</h3><div class="scroll"><table><thead><tr>'+['Age','Sex','Population','Extra alive','Smokers','Share','Deaths','Strokes'].map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+run[k][t].cells.map(([n,g,c,d,s],i)=>'<tr>'+[bands[i>>1],i%2?'Female':'Male',fmt(n),fmt(g),fmt(c),i<6?'Excluded':(100*c/n).toFixed(2)+'%',fmt(d),fmt(s)].map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>').join(''));$('detail').showModal()
};
$('download').onclick=()=>{
 stop();const cfg=config();
 const rows=['year,series,scenario,age,sex,population,extra_alive,current_smokers,smoking_fraction,excess_deaths,excess_first_strokes,current_smoker_excess_deaths,current_smoker_excess_strokes,coverage,prevalence_basis,mortality_ages'];
 for(let i=0;i<=end;i++){
  if(withUN()&&i<unSeries.length)unSeries[i].cells.forEach(([n],j)=>rows.push([years[i],i<4?'estimate':'projection',names[UN],bands[j>>1],j%2?'Female':'Male',n,...Array(10).fill('')].join(',')));
  for(let k of active)run[k][i].cells.forEach(([n,g,c,d,s,cd,cs],j)=>rows.push([years[i],i<4?'estimate':i>80?'extension':'projection',cases[k],bands[j>>1],j%2?'Female':'Male',n,g,c,c/n,d,s,cd,cs,cfg.coverage,cfg.original?'Deng':'CDC calibrated',cfg.limit?'40–79':'40+'].join(',')));
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='China-smoking-2020-'+years[active.length?end:80]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
};
window.addEventListener('resize',trend);window.addEventListener('scroll',()=>$('tip').hidden=true);compute();
