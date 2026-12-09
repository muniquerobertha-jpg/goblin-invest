(()=>{'use strict';
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(n);
const compact=n=>new Intl.NumberFormat('pt-BR',{notation:'compact',maximumFractionDigits:1}).format(n);
const fields=['simInitial','simMonthly','simYears','simRate'];
const fmt=(id,value)=>{const el=$(id);if(el)el.textContent=value;};
function calculate(){
 const initial=+$('simInitial').value,monthly=+$('simMonthly').value,years=+$('simYears').value,annual=+$('simRate').value/100;
 const months=years*12,rate=Math.pow(1+annual,1/12)-1,rows=[];
 let balance=initial,contributed=initial;
 for(let m=0;m<=months;m++){
  if(m>0){balance*=1+rate;balance+=monthly;contributed+=monthly;}
  rows.push({month:m,total:balance,invested:contributed,gain:balance-contributed});
 }
 return {initial,monthly,years,annual,rows,future:balance,invested:contributed,gain:balance-contributed};
}
function pathFor(rows,key,x,y){return rows.map((r,i)=>(i?'L':'M')+x(i)+','+y(r[key])).join(' ');}
function drawChart(result){
 const svg=$('simChart'),tip=$('simTooltip'),W=640,H=250,left=58,right=18,top=16,bottom=36,plotW=W-left-right,plotH=H-top-bottom;
 const max=Math.max(1,...result.rows.map(r=>r.total))*1.08;
 const x=i=>left+i/(result.rows.length-1)*plotW,y=v=>top+plotH-(v/max)*plotH;
 const line=pathFor(result.rows,'total',x,y),principal=pathFor(result.rows,'invested',x,y);
 const area=line+' L'+x(result.rows.length-1)+','+(top+plotH)+' L'+left+','+(top+plotH)+' Z';
 const grid=[0,.25,.5,.75,1].map(p=>{const yy=top+plotH-p*plotH;return '<line x1="'+left+'" y1="'+yy+'" x2="'+(W-right)+'" y2="'+yy+'" stroke="#e9e7df" stroke-dasharray="3 5"/><text x="'+(left-9)+'" y="'+(yy+4)+'" text-anchor="end" fill="#8b8b83" font-size="10">'+compact(max*p)+'</text>';}).join('');
 const points=result.rows.filter((r,i)=>i===0||i===result.rows.length-1||i%Math.max(1,Math.floor(result.rows.length/6))===0).map(r=>'<circle class="sim-point" tabindex="0" role="button" aria-label="Mês '+r.month+': '+money(r.total)+'" data-month="'+r.month+'" cx="'+x(r.month)+'" cy="'+y(r.total)+'" r="4.5" fill="#ffd900" stroke="#171717" stroke-width="2"/>').join('');
 const ticks=[0,Math.round(result.years/2),result.years].filter((v,i,a)=>a.indexOf(v)===i).map(v=>'<text x="'+x(v*12)+'" y="'+(H-10)+'" text-anchor="middle" fill="#777" font-size="10">'+(v===0?'Hoje':v+' anos')+'</text>').join('');
 svg.innerHTML='<defs><linearGradient id="simArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd900" stop-opacity=".32"/><stop offset="1" stop-color="#ffd900" stop-opacity="0"/></linearGradient></defs>'+grid+ticks+'<path d="'+area+'" fill="url(#simArea)"/><path d="'+principal+'" fill="none" stroke="#9b9b91" stroke-width="2" stroke-dasharray="5 5"/><path class="sim-line" d="'+line+'" fill="none" stroke="#d2ad00" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>'+points+'<line id="simCursor" x1="'+left+'" y1="'+top+'" x2="'+left+'" y2="'+(top+plotH)+'" stroke="#8a7b39" stroke-dasharray="3 4" opacity="0"/>';
 const cursor=$('simCursor');
 const show=el=>{const m=+el.dataset.month,r=result.rows[m];cursor.setAttribute('x1',x(m));cursor.setAttribute('x2',x(m));cursor.setAttribute('opacity','1');tip.hidden=false;tip.textContent=(m===0?'Hoje':'Mês '+m)+' · '+money(r.total)+' projetados';tip.style.left=Math.min(75,Math.max(4,x(m)/W*100))+'%';tip.style.top=Math.max(0,(y(r.total)/H*100)-16)+'%';};
 svg.querySelectorAll('[data-month]').forEach(el=>{el.addEventListener('pointerenter',()=>show(el));el.addEventListener('focus',()=>show(el));el.addEventListener('click',()=>show(el));el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(el);}});});
 svg.addEventListener('pointerleave',()=>{cursor.setAttribute('opacity','0');tip.hidden=true;});
}

let savedScenarios=[];
function renderScenarios(){
 const box=$('simScenarios');
 if(!savedScenarios.length){box.innerHTML='<div class="sim-scenarios-empty">Guarde até três cenários para comparar suas possibilidades.</div>';return;}
 box.innerHTML=savedScenarios.map((s,i)=>'<article class="sim-scenario-card"><div><span>CENÁRIO '+(i+1)+'</span><b>'+s.name+'</b></div><strong>'+money(s.future)+'</strong><small>'+money(s.monthly)+'/mês · '+s.years+' anos · '+(s.annual*100).toLocaleString('pt-BR')+'% a.a.</small><button type="button" data-remove-scenario="'+i+'">Remover</button></article>').join('');
 box.querySelectorAll('[data-remove-scenario]').forEach(btn=>btn.addEventListener('click',()=>{savedScenarios.splice(Number(btn.dataset.removeScenario),1);renderScenarios();}));
 if(savedScenarios.length>1){
  const vals=savedScenarios.map(s=>s.future),delta=Math.max(...vals)-Math.min(...vals);
  box.insertAdjacentHTML('beforeend','<div class="sim-comparison"><b>Diferença entre maior e menor resultado</b><strong>'+money(delta)+'</strong><span>Comparação matemática dos cenários guardados.</span></div>');
 }
}
function saveScenario(){
 if(savedScenarios.length>=3){window.setGuideMessage('Você já guardou três cenários. Remova um para guardar outro.',true,'alerta');return;}
 const r=calculate(),names=['Cenário 1','Cenário 2','Cenário 3'];
 savedScenarios.push({name:names[savedScenarios.length],monthly:r.monthly,years:r.years,annual:r.annual,future:r.future});
 renderScenarios();
 window.setGuideMessage('Cenário guardado. Altere os controles e guarde outro para comparar.',true,'comemorando');
}
function askLina(){
 const r=calculate();
 const msg='Na sua simulação, o valor inicial é '+money(r.initial)+', com depósitos mensais de '+money(r.monthly)+' por '+r.years+' anos. Com taxa hipotética constante de '+(r.annual*100).toLocaleString('pt-BR')+'% ao ano, o cálculo resulta em '+money(r.future)+'. Você teria colocado '+money(r.invested)+' e o rendimento matemático seria '+money(r.gain)+'. Isto não é previsão ou garantia; inflação, impostos e custos não estão incluídos.';
 window.setGuideMessage(msg,true,'pensando');
}
function update(){
 fields.forEach(id=>{const input=$(id);input.setAttribute('aria-valuetext',input.value);});
 const r=calculate();
 fmt('simInitialOut',money(r.initial));fmt('simMonthlyOut',money(r.monthly));fmt('simYearsOut',r.years+' '+(r.years===1?'ano':'anos'));fmt('simRateOut',(r.annual*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'% a.a.');
 fmt('simFutureValue',money(r.future));fmt('simEndDate','Em '+r.years+' '+(r.years===1?'ano':'anos'));
 fmt('simInvested',money(r.invested));fmt('simGain',money(r.gain));fmt('simMultiple',(r.invested? (r.future/r.invested):0).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'×');
 fmt('simChartCaption',r.years+' anos · '+(r.annual*100).toLocaleString('pt-BR')+'% a.a.');
 drawChart(r);
}
fields.forEach(id=>$(id).addEventListener('input',update));
document.querySelectorAll('[data-sim-preset]').forEach(btn=>btn.addEventListener('click',()=>{
 const presets={cautious:4,middle:8,growth:12};$('simRate').value=presets[btn.dataset.simPreset];document.querySelectorAll('[data-sim-preset]').forEach(b=>b.classList.toggle('is-selected',b===btn));update();
}));
update();
$('simSaveScenario').addEventListener('click',saveScenario);
$('simAskLina').addEventListener('click',askLina);
renderScenarios();
})();