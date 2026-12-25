const comparisonPalette=['#ffd900','#f4a340','#e7e7e7'];let comparisonEnabled=[true,true,true],comparisonMetric='closing';
function comparisonTotal(profile,key){return key==='closing'?Number(profile.monthly.at(-1).closing):profile.monthly.reduce((total,m)=>total+(Number(m[key])||0),0)}
function renderComparison(){if(!DATA||!$('comparisonBars'))return;const names=DATA.investors;$('comparisonProfiles').innerHTML=names.map((p,i)=>'<label class="comparison-chip"><input type="checkbox" data-comparison="'+i+'" '+(comparisonEnabled[i]?'checked':'')+'><span style="--chip:'+comparisonPalette[i]+'"></span>'+p.name+'</label>').join('');document.querySelectorAll('[data-comparison]').forEach(el=>el.addEventListener('change',()=>{comparisonEnabled[Number(el.dataset.comparison)]=el.checked;renderComparisonBars()}));$('comparisonMetric').value=comparisonMetric;$('comparisonMetric').onchange=e=>{comparisonMetric=e.target.value;renderComparisonBars()};renderComparisonBars()}
function renderComparisonBars(){const selectedProfiles=DATA.investors.map((p,i)=>({p,i,value:comparisonTotal(p,comparisonMetric)})).filter(x=>comparisonEnabled[x.i]);const host=$('comparisonBars');if(!host)return;const title={closing:'Patrimônio final',contributions:'Aportes acumulados',withdrawals:'Retiradas acumuladas',net_result:'Resultado líquido',fees:'Taxas acumuladas'}[comparisonMetric];if(!selectedProfiles.length){host.innerHTML='<p class="comparison-empty">Selecione ao menos um perfil.</p>';$('comparisonReadout').innerHTML='';return}const max=Math.max(1,...selectedProfiles.map(x=>Math.abs(x.value)));host.innerHTML=selectedProfiles.map(x=>{const pct=Math.max(1,Math.abs(x.value)/max*100);return '<button class="comparison-row" type="button" data-comparison-detail="'+x.i+'" data-a11y-label="'+x.p.name+': '+money(x.value)+'"><span class="comparison-row-top"><b>'+x.p.name+'</b><strong>'+money(x.value)+'</strong></span><span class="comparison-track"><i style="--bar:'+comparisonPalette[x.i]+';--width:'+pct+'%"></i></span></button>'}).join('');$('comparisonAxis').innerHTML='<span>'+title+'</span><span>Maior valor <b>'+money(max)+'</b></span>';$('comparisonReadout').innerHTML=selectedProfiles.map(x=>'<div class="comparison-mini"><span>'+x.p.name+'</span><b>'+money(x.value)+'</b></div>').join('');host.querySelectorAll('[data-comparison-detail]').forEach(btn=>btn.addEventListener('click',()=>{const i=Number(btn.dataset.comparisonDetail);selectInvestor(i);document.getElementById('perfis')?.scrollIntoView({behavior:'smooth'});setGuideMessage('Você selecionou '+DATA.investors[i].name+'. O extrato principal agora mostra esse perfil, e a comparação permanece disponível para consulta.',false,'explicando')}))}
function initWelcomeScreen(){
 const welcome=document.getElementById('welcomeScreen');
 const start=document.getElementById('startExperience');
 if(!welcome||!start)return;
 // O diálogo inicial recebe foco e mantém a navegação por teclado dentro dele.
 start.focus();
 welcome.addEventListener('keydown',event=>{
  if(event.key==='Tab'){
   event.preventDefault();
   start.focus();
  }
 });
 start.addEventListener('click',event=>{
  event.preventDefault();
  welcome.classList.add('is-hidden');
  welcome.setAttribute('aria-hidden','true');
  welcome.setAttribute('inert','');
  document.body.classList.remove('welcome-open');
  const main=document.querySelector('main');
  if(main){
   main.setAttribute('tabindex','-1');
   main.focus({preventScroll:true});
  }
  const topbar=document.querySelector('.topbar');
  if(topbar)topbar.scrollIntoView({behavior:'auto',block:'start'});
  // A Lina só aparece quando a pessoa escolhe abrir o assistente ou iniciar o tour.
 });
}
const money=v=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v);const signed=v=>(v>0?'+':v<0?'−':'')+money(Math.abs(v));let DATA,selected=0,ALL_RECORDS=[],ALL_MARKET=[],showAll=false;
const $=id=>document.getElementById(id);let summaryReturnFocus=null;
async function init(){try{const r=await fetch('data/dados.json');if(!r.ok)throw Error('dados');DATA=await r.json();try{const csv=await fetch('data/movimentos.csv');if(csv.ok)ALL_RECORDS=parseCsv(await csv.text())}catch(e){}try{const market=await fetch('data/mercado.csv');if(market.ok)ALL_MARKET=parseCsv(await market.text())}catch(e){}renderCards();selectInvestor(0);renderComparison();initChartNavigation();$('previousMonth').addEventListener('click',()=>moveMonth(-1));$('nextMonth').addEventListener('click',()=>moveMonth(1));$('downloadCsv').addEventListener('click',()=>{downloadCsv();setGuideMessage('O arquivo CSV reúne as movimentações do perfil selecionado. Os identificadores foram preservados para você conferir a origem de cada lançamento.',false,'prancheta')});$('downloadPdf').addEventListener('click',()=>{downloadPdf();setGuideMessage('O extrato em PDF reúne o resumo, o histórico mensal e os registros de origem. Na impressão, escolha “Salvar como PDF”.',false,'prancheta')});$('recordRows').addEventListener('click',e=>{const trigger=e.target.closest('[data-record-id]');if(trigger)openRecordDetail(trigger.dataset.recordId)});$('monthEvidence').addEventListener('click',e=>{const trigger=e.target.closest('[data-record-id]');if(trigger)openRecordDetail(trigger.dataset.recordId)});$('monthEvidence').addEventListener('click',e=>{const trigger=e.target.closest('[data-market-id]');if(trigger)openMarketDetail(trigger.dataset.marketId)});document.querySelectorAll('[data-close-market]').forEach(el=>el.addEventListener('click',closeMarketDetail));$('marketDetailCopy')?.addEventListener('click',copyMarketId);document.querySelectorAll('[data-close-record]').forEach(el=>el.addEventListener('click',closeRecordDetail));document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeRecordDetail();closeMarketDetail()}trapRecordDetailFocus(e);trapMarketDetailFocus(e)});$('recordDetailCopy')?.addEventListener('click',copyRecordId);$('recordDetailMonthLink')?.addEventListener('click',()=>showRecordMonth(Number($('recordDetailMonthLink').dataset.monthIndex)));$('recordDetailModal')?.addEventListener('click',e=>{const movement=e.target.closest('[data-record-timeline-id]');if(movement){closeRecordDetail();openRecordDetail(movement.dataset.recordTimelineId);return}const button=e.target.closest('[data-record-market-id]');if(button){closeRecordDetail();openMarketDetail(button.dataset.recordMarketId)}});$('showAllRecords').addEventListener('click',()=>{showAll=!showAll;$('showAllRecords').textContent=showAll?'Ver menos ›':'Ver todos ›';renderRecords(DATA.investors[selected]);setGuideMessage(showAll?'Agora você está vendo todos os registros deste perfil. Use a busca para localizar um ID, uma data ou um tipo de movimentação.':'Voltei a mostrar os cinco registros mais recentes. Você pode abrir todos novamente quando precisar.',false,'explicando')});}catch(e){document.querySelector('main').innerHTML='<div class="panel"><h2>Não foi possível carregar os dados</h2><p>Confira se a pasta data foi publicada junto com o site.</p></div>';}}
function parseCsv(text){
 const rows=[];let row=[],field='',quoted=false;
 text=String(text??'').replace(/^\uFEFF/,'');
 for(let i=0;i<text.length;i++){
  const ch=text[i],next=text[i+1];
  if(quoted){if(ch==='"'&&next==='"'){field+='"';i++}else if(ch==='"')quoted=false;else field+=ch}
  else if(ch==='"'&&field==='')quoted=true;
  else if(ch===','){row.push(field);field=''}
  else if(ch==='\n'){row.push(field.replace(/\r$/,''));if(row.some(v=>v!==''))rows.push(row);row=[];field=''}
  else field+=ch;
 }
 if(field!==''||row.length){row.push(field.replace(/\r$/,''));if(row.some(v=>v!==''))rows.push(row)}
 if(rows.length<2)return[];
 const headers=rows.shift().map(h=>h.trim());
 return rows.map(values=>Object.fromEntries(headers.map((h,i)=>[h,values[i]??''])));
}
function renderCards(){const avatars=['data:image/jpeg;base64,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','data:image/jpeg;base64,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','data:image/jpeg;base64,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'];$('investorCards').innerHTML=DATA.investors.map((p,i)=>{const desc=i===0?'Deposita todo mês':i===1?'Mantém o investimento':'Retira parte do dinheiro';return '<button class="investor-card" data-index="'+i+'" aria-pressed="'+(i===selected)+'"><img class="avatar" src="'+avatars[i]+'" alt="Foto ilustrativa de '+p.name+'"><span class="investor-copy"><strong>'+p.name+'</strong><small>'+desc+'</small></span><span class="selected-mark">✓</span></button>'}).join('');document.querySelectorAll('.investor-card').forEach(b=>b.addEventListener('click',()=>selectInvestor(Number(b.dataset.index))))}
function selectInvestor(i){selected=i;const p=DATA.investors[i];document.querySelectorAll('.investor-card').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));$('openingBalance').textContent=money(p.monthly[0]?.opening??p.opening_balance??NaN);renderMetrics(p);renderChart(p);const latestIndex=p.monthly.length-1;$('monthSelect').innerHTML=p.monthly.map((m,j)=>'<option value="'+j+'">'+m.label+'</option>').join('');$('monthSelect').value=String(latestIndex);$('monthSelect').onchange=e=>renderMonth(p,Number(e.target.value));renderMonth(p,latestIndex);renderTable(p);renderRecords(p);syncMonthNavigation();}
function syncMonthNavigation(){const select=$('monthSelect'),prev=$('previousMonth'),next=$('nextMonth');if(!select||!prev||!next)return;const index=Number(select.value),last=select.options.length-1;prev.disabled=index<=0;next.disabled=index>=last;prev.setAttribute('aria-label',index<=0?'Não há mês anterior':'Ir para '+select.options[index-1].text);next.setAttribute('aria-label',index>=last?'Não há próximo mês':'Ir para '+select.options[index+1].text);}
function moveMonth(delta){const select=$('monthSelect');if(!select||!select.options.length)return;const next=Math.max(0,Math.min(select.options.length-1,Number(select.value)+delta));if(next===Number(select.value))return;select.value=String(next);renderMonth(DATA.investors[selected],next);syncMonthNavigation();}
function total(p,k){return p.monthly.reduce((s,m)=>s+(Number.isFinite(m[k])?m[k]:0),0)}
function renderMetrics(p){const last=p.monthly.at(-1),required=['opening','contributions','withdrawals','asset_effect','fx_effect','fees','net_result','closing'];const complete=p.monthly.length===12&&p.monthly.every(m=>required.every(k=>Number.isFinite(m[k])));if(!complete){$('metrics').innerHTML='<div class="metric"><b>Não foi possível calcular</b><span>Faltam informações neste perfil.</span></div>';return;}const items=[['1','Quanto dinheiro tenho?',money(last.closing),'wallet'],['2','Quanto depositei?',money(total(p,'contributions')),'deposit'],['3','Quanto retirei?',money(total(p,'withdrawals')),'withdraw'],['4','Quanto ganhei ou perdi?',signed(total(p,'net_result')),'result'],['5','Quanto paguei de taxas?',money(total(p,'fees')),'fees'],['6','Por que meu saldo mudou?','Ver resumo','why']];$('metrics').innerHTML=items.map(x=>'<button type="button" class="metric metric-action" data-metric="'+x[3]+'" data-a11y-label="Explicar: '+x[1]+'"><span class="metric-number">'+x[0]+'</span><span class="metric-content"><b>'+x[1]+'</b><strong class="'+(x[3]==='result'?(total(p,'net_result')<0?'negative':'positive'):'')+'">'+x[2]+'</strong><small>Toque para entender</small></span></button>').join('');document.querySelectorAll('[data-metric]').forEach(card=>card.addEventListener('click',()=>{const key=card.dataset.metric;if(key==='why'){openSummaryPopup();setGuideMessage('Vou abrir o resumo para mostrar como cada componente alterou seu saldo.',true,'prancheta');return;}const messages={wallet:'Este é o saldo final do último mês disponível no perfil selecionado. Ele reúne saldo anterior, depósitos, retiradas, efeitos do investimento, câmbio e taxas.',deposit:'Este total representa o dinheiro acrescentado ao investimento ao longo dos 12 meses. Depósitos aumentam o saldo, mas não são lucro.',withdraw:'Este total representa o dinheiro retirado ao longo do período. Retirada reduz o saldo, mas não significa prejuízo do investimento.',result:'Este é o resultado líquido acumulado do período. Ele considera os efeitos do ativo e do câmbio, descontadas as taxas. Não confunda esse resultado com o total depositado.',fees:'Este é o total das taxas registradas no período. As taxas reduzem o saldo e entram na reconciliação mensal.'};setGuideMessage(messages[key]||'Selecione um item para ver a explicação.',true,key==='result'?'pensando':key==='fees'?'alerta':'explicando');}));}

function evidenceText(m){
 const movementIds=Array.isArray(m.evidence)?m.evidence:[];
 const marketIds=Array.isArray(m.market_evidence)?m.market_evidence:[];
 const movements=movementIds.length?'Movimentações: '+movementIds.join(' · '):'Sem depósitos, retiradas ou taxas registrados neste mês.';
 const market=marketIds.length?'Cotações do ativo e do dólar: '+marketIds.join(' · '):'IDs de cotação não informados.';
 return movements+' '+market;
}
function evidenceHtml(m){
 const movementIds=Array.isArray(m.evidence)?m.evidence:[];
 const marketIds=Array.isArray(m.market_evidence)?m.market_evidence:[];
 const movements=movementIds.length?'Movimentações: '+movementIds.map(id=>'<button type="button" class="evidence-link" data-record-id="'+id+'">'+id+'</button>').join(' · '):'Sem depósitos, retiradas ou taxas registrados neste mês.';
 const market=marketIds.length?'Cotações do ativo e do dólar: '+marketIds.map(id=>'<button type="button" class="evidence-market-link" data-market-id="'+id+'">'+id+'</button>').join(' · '):'IDs de cotação não informados.';
 return '<span>'+movements+'</span><span>'+market+'</span>';
}
function monthExplanation(m){
 const parts=[];
 if(m.asset_effect<0)parts.push('o investimento perdeu valor');
 else if(m.asset_effect>0)parts.push('o investimento ganhou valor');
 if(m.fx_effect<0)parts.push('a variação do dólar reduziu o valor em reais');
 else if(m.fx_effect>0)parts.push('a variação do dólar aumentou o valor em reais');
 if(m.market_result<0)return 'O resultado do investimento foi negativo porque '+(parts.join(', enquanto ')||'os efeitos de mercado foram negativos')+'. Depósitos não são lucro e retiradas não são prejuízo.';
 if(m.market_result>0)return 'O resultado do investimento foi positivo: '+(parts.join(' e ')||'as variações de mercado foram favoráveis')+'. Depósitos não são lucro e retiradas não são prejuízo.';
 return 'Neste mês, o investimento e o dólar não produziram ganho ou perda de mercado. Depósitos e retiradas são movimentações do seu dinheiro, não rentabilidade.';
}
function openSummaryPopup(){
 const p=DATA.investors[selected],i=Number($('monthSelect').value),m=p.monthly[i];
 const modal=$('summaryModal');
 summaryReturnFocus=document.activeElement;
 if(!m||!['opening','contributions','withdrawals','asset_effect','fx_effect','fees','net_result','closing','market_result'].every(k=>Number.isFinite(m[k]))){
  $('summaryModalMeta').textContent=p.name;
  $('summaryModalDescription').textContent='Não há informações suficientes para explicar este mês.';
  $('summaryModalTotal').textContent='';
  $('summaryModalBreakdown').innerHTML='';
  $('summaryModalEvidence').textContent='';
 }else{
  $('summaryModalMeta').textContent=p.name+' · '+m.label;
  $('summaryModalDescription').textContent='Seu saldo passou de '+money(m.opening)+' para '+money(m.closing)+'. '+monthExplanation(m);
  $('summaryModalTotal').textContent='Resultado do investimento (antes das taxas): '+signed(m.market_result);
  const rows=[['Mudança no investimento',m.asset_effect],['Mudança no dólar',m.fx_effect],['Depósitos',m.contributions],['Retiradas',-m.withdrawals],['Taxas',-m.fees]];
  $('summaryModalBreakdown').innerHTML=rows.map(([label,value])=>'<div class="summary-modal-row"><span>'+label+'</span><b class="'+(value<0?'negative':value>0?'positive':'')+'">'+signed(value)+'</b></div>').join('');
  $('summaryModalEvidence').textContent=evidenceText(m);
 }
 modal.hidden=false;
 document.body.classList.add('summary-modal-open');
 modal.querySelector('.summary-dialog').focus();
}
function closeSummaryPopup(){
 const modal=$('summaryModal');
 if(!modal||modal.hidden)return;
 modal.hidden=true;
 document.body.classList.remove('summary-modal-open');
 const trigger=summaryReturnFocus;
 summaryReturnFocus=null;
 if(trigger&&trigger.isConnected)trigger.focus();
}
document.addEventListener('click',e=>{if(e.target.closest('[data-close-summary]'))closeSummaryPopup()});
document.addEventListener('keydown',e=>{
 const modal=$('summaryModal');
 if(modal&&!modal.hidden){
  if(e.key==='Escape'){e.preventDefault();closeSummaryPopup();return;}
  if(e.key==='Tab'){
   const dialog=modal.querySelector('.summary-dialog');
   const items=[...dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(el=>el.offsetParent!==null);
   if(!items.length){e.preventDefault();dialog.focus();return;}
   const first=items[0],last=items[items.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
 }
});
function initChartNavigation(){
 const chart=$('balanceChart');
 const selectMonth=index=>{
  const profile=DATA?.investors?.[selected];if(!profile||!profile.monthly[index])return;
  $('monthSelect').value=String(index);
  renderMonth(profile,index);
  const point=chart.querySelector('[data-month="'+index+'"]');
  if(point)point.focus();
 };
 chart.addEventListener('click',event=>{
  const point=event.target.closest('[data-month]');
  if(point)selectMonth(Number(point.dataset.month));
 });
 chart.addEventListener('keydown',event=>{
  const point=event.target.closest('[data-month]');
  if(!point)return;
  if(event.key==='Enter'||event.key===' '){event.preventDefault();selectMonth(Number(point.dataset.month));}
  if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
   event.preventDefault();
   const next=Math.max(0,Math.min(11,Number(point.dataset.month)+(event.key==='ArrowRight'?1:-1)));
   selectMonth(next);
  }
 });
}
function showChartTooltip(point,values,mode,data){
 const tooltip=$('chartTooltip');if(!tooltip)return;
 const i=Number(point.dataset.month),m=data[i],names={balance:'Patrimônio',contributions:'Depósitos',result:'Resultado de mercado'};
 tooltip.innerHTML='<span>'+m.label+'</span><b>'+money(values[i])+'</b><small>'+names[mode]+'</small>';tooltip.hidden=false;
}
let chartMode='balance';
function renderChart(p){
 const data=p.monthly,svg=$('balanceChart'),keys={balance:'closing',contributions:'contributions',result:'market_result'},key=keys[chartMode]||'closing';
 if(data.length!==12||data.some(m=>!Number.isFinite(m[key]))){svg.innerHTML='<text x="30" y="80">Não foi possível calcular: faltam dados.</text>';return;}
 const values=data.map(m=>Number(m[key])),base=chartMode==='balance'?data[0].opening:0,min=Math.min(...values,base),max=Math.max(...values,base),pad=(max-min||1)*.12,lo=min-pad,hi=max+pad,range=hi-lo||1,x=i=>55+i*(660/11),y=v=>225-(v-lo)/range*185;
 let grid='';for(let i=0;i<4;i++){const v=lo+range*i/3,yy=y(v);grid+='<line x1="48" y1="'+yy+'" x2="730" y2="'+yy+'" stroke="#e9e9e9"/><text x="42" y="'+(yy+4)+'" text-anchor="end" fill="#777" font-size="10">'+(Math.abs(v)>=1000?(v/1000).toFixed(0)+' mil':Math.round(v))+'</text>';}
 const line=values.map((v,i)=>(i?'L':'M')+x(i)+','+y(v)).join(' '),area=line+' L730,225 L55,225 Z';
 const selectedMonth=Number($('monthSelect')?.value??data.length-1);
 const dots=data.map((m,i)=>'<g><circle class="balance-point '+(i===selectedMonth?'is-selected':'')+'" data-month="'+i+'" cx="'+x(i)+'" cy="'+y(values[i])+'" r="'+(i===selectedMonth?7:5)+'" fill="#ffd900" stroke="#171717" stroke-width="2.5" tabindex="0" role="button" aria-pressed="'+(i===selectedMonth)+'" data-a11y-label="Selecionar '+m.label+': '+money(values[i])+'"><title>'+m.label+': '+money(values[i])+'</title></circle><text x="'+x(i)+'" y="252" text-anchor="middle" fill="#aaa" font-size="10">'+m.label.split('/')[0]+'</text></g>').join('');
 const labels={balance:'Saldo patrimonial',contributions:'Depósitos mensais',result:'Resultado de mercado'};
 svg.innerHTML='<defs><linearGradient id="balanceArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd900" stop-opacity=".27"/><stop offset="1" stop-color="#ffd900" stop-opacity="0"/></linearGradient></defs><title>'+labels[chartMode]+' de '+p.name+'</title><desc>Gráfico interativo. Selecione um dos doze meses para atualizar o resumo mensal.</desc>'+grid+(chartMode==='balance'?'<line x1="48" y1="'+y(base)+'" x2="730" y2="'+y(base)+'" stroke="#888" stroke-dasharray="5 5"/>':'')+'<path d="'+area+'" fill="url(#balanceArea)"/><path class="balance-line" d="'+line+'" fill="none" stroke="#171717" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/>'+dots;
 $('chartAlt').textContent=labels[chartMode]+'. Selecione um ponto para consultar o mês. Valores demonstrativos, não representam recomendação.';
 const chosen=data[selectedMonth],insight=$('chartInsight');
 if(insight){const metric=chartMode==='balance'?'Saldo ao fim do mês':chartMode==='contributions'?'Depósitos no mês':'Resultado de mercado';insight.innerHTML='<span>'+metric.toUpperCase()+'</span><b>'+chosen.label+' · '+money(values[selectedMonth])+'</b><small>Perfil: '+p.name+'</small>';}
 svg.querySelectorAll('[data-month]').forEach(point=>{
  point.addEventListener('pointerenter',()=>showChartTooltip(point,values,chartMode,data));
  point.addEventListener('focus',()=>showChartTooltip(point,values,chartMode,data));
  point.addEventListener('pointerleave',()=>{if(document.activeElement!==point)$('chartTooltip').hidden=true;});
  point.addEventListener('blur',()=>$('chartTooltip').hidden=true);
 });
 document.querySelectorAll('[data-chart-mode]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.chartMode===chartMode)));
}

function linaObserveMonth(p,m,isConsistent){
 const context=$('guideContext'),hint=$('guideLauncherHint'),widget=$('guideWidget');
 let message='',label='Sua guia no Goblin Invest',pose='explicando',state='neutral';
 if(!m||!['opening','contributions','withdrawals','asset_effect','fx_effect','fees','closing','market_result'].every(k=>Number.isFinite(m[k]))){
  message='Este mês tem dados incompletos. Não vou tirar conclusões até que as informações necessárias estejam disponíveis.';
  label='Lina identificou dados incompletos';pose='pensando';state='incomplete';
 }else if(!isConsistent){
  const check=m.opening+m.contributions-m.withdrawals+m.asset_effect+m.fx_effect-m.fees;
  const difference=m.closing-check;
  message='Encontrei uma diferença de '+money(Math.abs(difference))+' na reconciliação de '+m.label+'. O saldo informado não fecha com a soma dos componentes. Vale conferir os registros de origem antes de interpretar este mês.';
  label='Lina identificou uma divergência';pose='alerta';state='warning';
 }else if(m.market_result<0){
  message='Uma observação sobre '+m.label+': o resultado de mercado foi negativo ('+signed(m.market_result)+'). Isso não significa necessariamente que o saldo total caiu, pois depósitos e retiradas também alteram o saldo.';
  label='Lina tem uma observação sobre o mês';pose='pensando';state='insight';
 }else if(m.market_result>0){
  message='Uma observação sobre '+m.label+': o resultado de mercado foi positivo ('+signed(m.market_result)+'). Esse valor é diferente dos depósitos, que são apenas dinheiro acrescentado à carteira.';
  label='Lina tem uma observação sobre o mês';pose='comemorando';state='insight';
 }else{
  message='Em '+m.label+', não houve ganho ou perda de mercado. O saldo ainda pode mudar por causa de depósitos, retiradas ou taxas.';
  label='Sua guia no Goblin Invest';pose='explicando';state='neutral';
 }
 if(context)context.textContent=message;
 if(hint)hint.textContent=label;
 if(widget)widget.dataset.contextState=state;
 setGuideMessage(message,false,pose);
}
function renderMarketBridge(p,i){
 const m=p.monthly[i],box=$('marketBridge');if(!box)return;
 if(i===0){box.innerHTML='<div class="market-bridge-intro">Este é o mês-base. Ainda não há uma cotação anterior para decompor a variação do ativo e do câmbio.</div>';return}
 const prev=p.monthly[i-1],assetCalc=m.units_open*(m.price-prev.price)*prev.fx,fxCalc=m.units_open*m.price*(m.fx-prev.fx);
 const fmt=(v,d=2)=>Number(v).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
 const card=(name,desc,formula,value,detail)=>'<article class="bridge-part"><div class="bridge-part-head"><b>'+name+'</b><strong class="'+(value<0?'negative':value>0?'positive':'')+'">'+signed(value)+'</strong></div><p>'+desc+'</p><div class="bridge-formula">'+formula+'</div><small>'+detail+'</small></article>';
 box.innerHTML='<div class="market-bridge-intro">A decomposição usa a quantidade de ativos mantida no início do mês. Primeiro isolamos a mudança do preço em dólar; depois, o efeito do câmbio sobre o preço atualizado.</div><div class="market-bridge-grid">'+
 card('Efeito do ativo','Mudança no preço do investimento, mantendo o câmbio anterior.','Quantidade inicial × variação do preço × câmbio anterior',assetCalc,fmt(m.units_open,8)+' unidades × (US$ '+fmt(m.price)+' − US$ '+fmt(prev.price)+') × R$ '+fmt(prev.fx,4))+
 card('Efeito cambial','Mudança no valor em reais por causa do dólar, usando o preço atual.','Quantidade inicial × preço atual × variação do câmbio',fxCalc,fmt(m.units_open,8)+' unidades × US$ '+fmt(m.price)+' × (R$ '+fmt(m.fx,4)+' − R$ '+fmt(prev.fx,4)+')')+
 '</div><div class="market-bridge-total"><span>Resultado de mercado</span><b class="'+(m.market_result<0?'negative':m.market_result>0?'positive':'')+'">'+signed(m.market_result)+'</b><small>'+signed(assetCalc)+' '+(fxCalc<0?'−':' +')+' '+money(Math.abs(fxCalc))+' = '+signed(m.market_result)+'</small></div>';
}
function renderMonth(p,i){
 document.querySelectorAll('#balanceChart [data-month]').forEach(point=>{point.classList.toggle('is-selected',Number(point.dataset.month)===i);point.setAttribute('aria-pressed',String(Number(point.dataset.month)===i))});
 const m=p.monthly[i],keys=['opening','contributions','withdrawals','asset_effect','fx_effect','fees','net_result','closing','market_result'];
 if(!m||!keys.every(k=>Number.isFinite(m[k]))){
  $('storyHeading').textContent=(m?.label||'Mês')+': dados incompletos';
  $('monthResult').textContent='Não foi possível calcular';
  $('monthStory').textContent='Faltam informações para este mês.';
  $('storyBreakdown').innerHTML='';
  $('marketBridge').innerHTML='<div class="market-bridge-intro">Não há dados suficientes para decompor o resultado deste mês.</div>';
  $('monthEvidence').textContent='';
  linaObserveMonth(p,m,false);
  syncMonthNavigation();
  return;
 }
 const market=m.market_result;
 $('storyHeading').textContent=m.label+': o que aconteceu?';
 $('monthResult').textContent=market===0?'Resultado de mercado: sem ganho ou perda': 'Resultado de mercado: '+signed(market);
 $('monthResult').className='story-number '+(market<0?'negative':market>0?'positive':'');
 $('monthStory').textContent='O saldo foi de '+money(m.opening)+' para '+money(m.closing)+'. '+monthExplanation(m);
 renderMarketBridge(p,i);
 const rows=[['Investimento',m.asset_effect],['Dólar',m.fx_effect],['Depósito',m.contributions],['Retirada',-m.withdrawals],['Taxas',-m.fees]];
 $('storyBreakdown').innerHTML=rows.map(([k,v])=>'<div class="break-item"><span>'+k+'</span><b class="'+(v<0?'negative':v>0?'positive':'')+'">'+signed(v)+'</b></div>').join('');
 const check=m.opening+m.contributions-m.withdrawals+m.asset_effect+m.fx_effect-m.fees;
 const isConsistent=Math.abs(check-m.closing)<.011;
 $('monthEvidence').innerHTML=evidenceHtml(m)+'<span class="evidence-reconciliation">'+(isConsistent?'Reconciliação conferida: os componentes fecham o saldo final.':'Atenção: os componentes não fecham o saldo final.')+'</span>';
 $('monthEvidence').dataset.reconciled=String(isConsistent);
 $('monthEvidence').setAttribute('aria-label',(isConsistent?'Reconciliação conferida. ':'Falha na reconciliação. ')+evidenceText(m));
 linaObserveMonth(p,m,isConsistent);
 syncMonthNavigation();
}function renderTable(p){$('monthlyRows').innerHTML=p.monthly.map(m=>'<tr><td>'+m.label+'</td><td>'+money(m.opening)+'</td><td class="positive">'+money(m.contributions)+'</td><td>'+money(m.withdrawals)+'</td><td class="'+(m.asset_effect<0?'negative':'positive')+'">'+signed(m.asset_effect)+'</td><td class="'+(m.fx_effect<0?'negative':'positive')+'">'+signed(m.fx_effect)+'</td><td class="negative">'+money(m.fees)+'</td><td class="'+(m.net_result<0?'negative':'positive')+'">'+signed(m.net_result)+'</td><td><b>'+money(m.closing)+'</b></td></tr>').join('')}

let monthQuery='',recordQuery='',recordType='todos';
function applyHistoryFilters(){
 const p=DATA?.investors?.[selected];if(!p)return;
 const monthRows=p.monthly.filter(m=>m.label.toLowerCase().includes(monthQuery));
 $('monthlyRows').innerHTML=monthRows.map(m=>'<tr><td>'+m.label+'</td><td>'+money(m.opening)+'</td><td class="positive">'+money(m.contributions)+'</td><td>'+money(m.withdrawals)+'</td><td class="'+(m.asset_effect<0?'negative':'positive')+'">'+signed(m.asset_effect)+'</td><td class="'+(m.fx_effect<0?'negative':'positive')+'">'+signed(m.fx_effect)+'</td><td class="negative">'+money(m.fees)+'</td><td class="'+(m.net_result<0?'negative':'positive')+'">'+signed(m.net_result)+'</td><td><b>'+money(m.closing)+'</b></td></tr>').join('')||'<tr><td colspan="9">Nenhum mês encontrado.</td></tr>';
 if($('monthCount'))$('monthCount').textContent=monthRows.length+' de '+p.monthly.length+' meses';
 const rows=ALL_RECORDS.filter(r=>r.perfil===p.id).sort((a,b)=>b.data.localeCompare(a.data)).filter(r=>(r.id+' '+r.data+' '+r.tipo).toLowerCase().includes(recordQuery)&&(recordType==='todos'||r.tipo===recordType));
 const visible=showAll?rows:rows.slice(0,5);
 $('recordRows').innerHTML=visible.length?visible.map(r=>{const label=r.tipo==='aporte'?'Depósito':r.tipo==='resgate'?'Retirada':'Taxa',value=Number(r.valor_brl||0),sv=(r.tipo==='resgate'||r.tipo==='taxa'?'−':'+')+money(value);return '<tr><td><button class="record-detail-trigger" type="button" data-record-id="'+r.id+'" data-a11y-label="Ver detalhes do registro '+r.id+'">'+r.id+'</button></td><td>'+r.data.slice(8,10)+'/'+r.data.slice(5,7)+'/'+r.data.slice(0,4)+'</td><td>'+label+'</td><td class="'+(r.tipo==='aporte'?'positive':'negative')+'">'+sv+'</td></tr>'}).join(''):'<tr><td colspan="4">Nenhum registro encontrado.</td></tr>';
 if($('recordsCount'))$('recordsCount').textContent=rows.length+' registros';
 $('recordNote').textContent=rows.length+' registros encontrados no arquivo movimentos.csv. IDs preservados.';
}

let marketDetailReturnFocus=null;
function openMarketDetail(id){
 const row=ALL_MARKET.find(r=>r.id===id);if(!row)return;
 const modal=$('marketDetailModal');if(!modal)return;
 marketDetailReturnFocus=document.activeElement;
 const fmt=(v,d=4)=>Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
 $('marketDetailTitle').textContent=row.rotulo||row.mes;
 $('marketDetailMeta').textContent=(row.mes||'')+' · '+row.id;
 $('marketDetailPrice').textContent='US$ '+fmt(row.preco_ativo_usd,2);
 $('marketDetailFx').textContent='R$ '+fmt(row.cambio_brl_por_usd,4);
 $('marketDetailCopy').dataset.marketId=row.id;
 $('marketDetailCopyStatus').textContent='';
 modal.hidden=false;
 $('marketDetailClose').focus();
}
function closeMarketDetail(){
 const modal=$('marketDetailModal');
 if(modal&&!modal.hidden){modal.hidden=true;if(marketDetailReturnFocus?.isConnected)marketDetailReturnFocus.focus();marketDetailReturnFocus=null}
}
async function copyMarketId(){
 const id=$('marketDetailCopy')?.dataset.marketId;if(!id)return;
 const status=$('marketDetailCopyStatus');
 try{await navigator.clipboard.writeText(id);status.textContent='Identificador copiado.'}
 catch(error){status.textContent='Não foi possível copiar automaticamente.'}
}
function trapMarketDetailFocus(event){
 const modal=$('marketDetailModal');if(modal?.hidden||event.key!=='Tab')return;
 const dialog=modal.querySelector('.market-detail-dialog');
 const focusable=[...dialog.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')];
 if(!focusable.length){event.preventDefault();dialog.focus();return}
 const first=focusable[0],last=focusable[focusable.length-1];
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
}
let recordDetailReturnFocus=null;
function openRecordDetail(id){
 const record=ALL_RECORDS.find(r=>r.id===id&&r.perfil===DATA.investors[selected].id);
 if(!record)return;
 const modal=$('recordDetailModal');if(!modal)return;
 recordDetailReturnFocus=document.activeElement;
 const label=record.tipo==='aporte'?'Depósito':record.tipo==='resgate'?'Retirada':'Taxa';
 const fmtNumber=(v,d=2)=>Number(v||0).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
 const fmtMoney=v=>money(Number(v||0));
 const date=record.data.slice(8,10)+'/'+record.data.slice(5,7)+'/'+record.data.slice(0,4);
 $('recordDetailTitle').textContent=label;
 $('recordDetailMeta').textContent=date+' · '+record.id;
 $('recordDetailAmount').textContent=fmtMoney(record.valor_brl);
 $('recordDetailAmount').className='record-detail-amount '+(record.tipo==='aporte'?'positive':'negative');
 const details=[
  ['Quantidade',fmtNumber(record.quantidade,record.quantidade&&String(record.quantidade).includes('.')?8:2)],
  ['Preço unitário',fmtNumber(record.preco_unitario,2)+' '+(record.moeda||'')],
  ['Moeda',record.moeda||'Não informado'],
  ['Câmbio aplicado','R$ '+fmtNumber(record.cambio_aplicado,4)+' por '+(record.moeda||'unidade')],
  ['Tarifa',fmtMoney(record.tarifa)],
  ['Valor em reais',fmtMoney(record.valor_brl)]
 ];
 $('recordDetailFields').innerHTML=details.map(([k,v])=>'<div class="record-detail-field"><span>'+k+'</span><b>'+v+'</b></div>').join('');
 const investor=DATA.investors[selected],monthIndex=investor.monthly.findIndex(m=>m.month===record.data.slice(0,7)),month=investor.monthly[monthIndex];
 $('recordDetailMonth').textContent=month?month.label+' · '+(month.evidence||[]).length+' movimentação(ões) vinculada(s)':'Mês de referência não localizado no resumo mensal.'; $('recordAuditTimeline').innerHTML=month?(()=>{
  const check=month.opening+month.contributions-month.withdrawals+month.asset_effect+month.fx_effect-month.fees;
  const ok=Math.abs(check-month.closing)<.011;
  const sources=(month.evidence||[]).map(id=>'<button type="button" class="evidence-link" data-record-timeline-id="'+id+'">'+id+'</button>').join(' · ')||'Sem movimentações vinculadas.';
  const markets=(month.market_evidence||[]).map(id=>'<button type="button" class="evidence-market-link" data-record-market-id="'+id+'">'+id+'</button>').join(' · ')||'Sem cotações vinculadas.';
  return '<div class="audit-step"><b>01</b><div><strong>Origem do lançamento</strong><p>'+record.id+' · '+label+' · '+fmtMoney(record.valor_brl)+'</p><small>'+sources+'</small></div></div><div class="audit-step"><b>02</b><div><strong>Referências de mercado</strong><p>Preço do ativo e câmbio usados no período.</p><small>'+markets+'</small></div></div><div class="audit-step"><b>03</b><div><strong>Composição do saldo</strong><p>'+fmtMoney(month.opening)+' + '+fmtMoney(month.contributions)+' − '+fmtMoney(month.withdrawals)+' '+(month.asset_effect<0?'− ':'+ ')+fmtMoney(Math.abs(month.asset_effect))+' '+(month.fx_effect<0?'− ':'+ ')+fmtMoney(Math.abs(month.fx_effect))+' − '+fmtMoney(month.fees)+'</p></div></div><div class="audit-step '+(ok?'audit-ok':'audit-warning')+'"><b>04</b><div><strong>'+(ok?'Reconciliação conferida':'Divergência identificada')+'</strong><p>Saldo calculado: '+fmtMoney(check)+' · Saldo registrado: '+fmtMoney(month.closing)+'</p><small>'+(ok?'Diferença inferior a R$ 0,01.':'Os componentes não fecham o saldo registrado.')+'</small></div></div>';
 })():'<p>Não foi possível localizar o mês de referência deste lançamento.</p>';
 $('recordDetailMarket').innerHTML=month&&month.market_evidence?.length?'<span>Cotações usadas na decomposição deste mês</span>'+month.market_evidence.map(mid=>'<button type="button" class="evidence-market-link" data-record-market-id="'+mid+'">'+mid+'</button>').join(''):'<span>Não há IDs de cotação vinculados a este mês.</span>';
 $('recordDetailMonthLink').hidden=!month;$('recordDetailMonthLink').dataset.monthIndex=String(monthIndex);
 $('recordDetailNote').textContent='Este lançamento foi consultado diretamente no arquivo de movimentações. O identificador permite localizar a linha original no CSV.';
 $('recordDetailCopy').dataset.recordId=record.id;
 $('recordDetailCopyStatus').textContent='';
 modal.hidden=false;
 $('recordDetailClose').focus();
}
function showRecordMonth(index){const p=DATA?.investors?.[selected];if(!p||!p.monthly[index])return;$('monthSelect').value=String(index);renderMonth(p,index);closeRecordDetail();$('storyHeading').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});}
function closeRecordDetail(){
 const modal=$('recordDetailModal');
 if(modal&&!modal.hidden){modal.hidden=true;if(recordDetailReturnFocus?.isConnected)recordDetailReturnFocus.focus();recordDetailReturnFocus=null}
}
async function copyRecordId(){
 const id=$('recordDetailCopy')?.dataset.recordId;if(!id)return;
 const status=$('recordDetailCopyStatus');
 try{await navigator.clipboard.writeText(id);status.textContent='Identificador copiado.'}
 catch(error){status.textContent='Não foi possível copiar automaticamente. Selecione o identificador acima.'}
}
function trapRecordDetailFocus(event){
 const modal=$('recordDetailModal');if(modal?.hidden||event.key!=='Tab')return;
 const dialog=modal.querySelector('.record-detail-dialog');
 const focusable=[...dialog.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')];
 if(!focusable.length){event.preventDefault();dialog.focus();return}
 const first=focusable[0],last=focusable[focusable.length-1];
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
}
function renderRecords(p){const rows=ALL_RECORDS.filter(r=>r.perfil===p.id).sort((a,b)=>b.data.localeCompare(a.data));const visible=showAll?rows:rows.slice(0,5);$('recordRows').innerHTML=visible.length?visible.map(r=>{const label=r.tipo==='aporte'?'Depósito':r.tipo==='resgate'?'Retirada':'Taxa',value=Number(r.valor_brl||0),signedValue=(r.tipo==='resgate'?'−':r.tipo==='taxa'?'−':'+')+money(value);return '<tr><td>'+r.id+'</td><td>'+r.data.slice(8,10)+'/'+r.data.slice(5,7)+'/'+r.data.slice(0,4)+'</td><td>'+label+'</td><td class="'+(r.tipo==='aporte'?'positive':'negative')+'">'+signedValue+'</td></tr>'}).join(''):'<tr><td colspan="4">Nenhuma movimentação neste perfil.</td></tr>';$('recordNote').textContent=rows.length+' registros encontrados no arquivo movimentos.csv. IDs preservados.';applyHistoryFilters()}
function downloadCsv(){
 const p=DATA.investors[selected],rows=ALL_RECORDS.filter(r=>r.perfil===p.id);
 if(!rows.length){alert('Não há movimentações para exportar neste perfil.');return}
 const headers=Object.keys(rows[0]),quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 const csv=[headers.map(quote).join(','),...rows.map(r=>headers.map(h=>quote(r[h])).join(','))].join('\r\n');
 const blob=new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download='movimentos-'+p.id.toLowerCase()+'.csv';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function downloadPdf(){
 const p=DATA.investors[selected],first=p.monthly[0],last=p.monthly.at(-1),records=ALL_RECORDS.filter(r=>r.perfil===p.id).sort((a,b)=>a.data.localeCompare(b.data));
 const sum=k=>total(p,k),fmtDate=d=>d?d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4):'';
 const rows=p.monthly.map(m=>{const sources=[...(m.evidence||[]),...(m.market_evidence||[])].join(' · ');return '<tr><td>'+m.label+'</td><td>'+money(m.opening)+'</td><td>'+money(m.contributions)+'</td><td>'+money(m.withdrawals)+'</td><td>'+signed(m.asset_effect)+'</td><td>'+signed(m.fx_effect)+'</td><td>'+money(m.fees)+'</td><td>'+signed(m.net_result)+'</td><td>'+money(m.closing)+'</td><td>'+sources+'</td></tr>'}).join('');
 const recordRows=records.map(r=>{const label=r.tipo==='aporte'?'Depósito':r.tipo==='resgate'?'Retirada':'Taxa',v=Number(r.valor_brl||0),val=(r.tipo==='resgate'||r.tipo==='taxa'?'−':'+')+money(v);return '<tr><td>'+r.id+'</td><td>'+fmtDate(r.data)+'</td><td>'+label+'</td><td>'+val+'</td></tr>'}).join('');
 const w=window.open('','_blank');if(!w){alert('Permita pop-ups para gerar o PDF.');return}
 w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Extrato - ${p.name}</title><style>
 *{box-sizing:border-box}body{font:12px Arial,sans-serif;color:#171717;margin:28px}header{background:#171717;color:white;padding:20px 24px;border-bottom:6px solid #ffd900}header h1{margin:0;font-size:24px}header p{margin:6px 0 0;color:#eee}.identity{display:flex;justify-content:space-between;gap:20px;margin:20px 0}.identity strong{font-size:18px}.summary{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;margin:16px 0}.card{border:1px solid #ddd;border-top:4px solid #ffd900;padding:11px;border-radius:8px}.card span{display:block;color:#555;font-size:10px}.card b{display:block;font-size:15px;margin-top:5px}h2{font-size:16px;margin:22px 0 8px;border-left:5px solid #ffd900;padding-left:9px}table{width:100%;border-collapse:collapse;font-size:9px}th{background:#171717;color:white;text-align:left;padding:7px}td{border-bottom:1px solid #ddd;padding:6px}tr:nth-child(even) td{background:#fafafa}.note{font-size:10px;color:#666;margin-top:18px;border-top:1px solid #ddd;padding-top:10px}@page{size:A4 landscape;margin:12mm}@media print{body{margin:0}}
 </style></head><body><header><h1>GOBLIN INVEST | EXTRATO</h1><p>Resumo claro das movimentações do seu investimento</p></header>
 <div class="identity"><div><span>Investidor</span><br><strong>${p.name}</strong></div><div><span>Período</span><br><strong>${first.label} a ${last.label}</strong></div><div><span>Emitido em</span><br><strong>${new Date().toLocaleDateString('pt-BR')}</strong></div></div>
 <div class="summary"><div class="card"><span>Saldo inicial</span><b>${money(first.opening)}</b></div><div class="card"><span>Saldo final</span><b>${money(last.closing)}</b></div><div class="card"><span>Total depositado</span><b>${money(sum('contributions'))}</b></div><div class="card"><span>Total retirado</span><b>${money(sum('withdrawals'))}</b></div><div class="card"><span>Resultado (ganhos/perdas)</span><b>${signed(sum('net_result'))}</b></div><div class="card"><span>Taxas pagas</span><b>${money(sum('fees'))}</b></div></div>
 <h2>Histórico mensal</h2><table><thead><tr><th>Mês</th><th>Saldo inicial</th><th>Depósitos</th><th>Retiradas</th><th>Investimento</th><th>Dólar</th><th>Taxas</th><th>Resultado líquido</th><th>Saldo final</th><th>IDs das fontes (movimentações e cotações)</th></tr></thead><tbody>${rows}</tbody></table>
 <h2>Registros de movimentações</h2><table><thead><tr><th>ID</th><th>Data</th><th>Descrição</th><th>Valor</th></tr></thead><tbody>${recordRows||'<tr><td colspan="4">Nenhuma movimentação registrada.</td></tr>'}</tbody></table>
 <p class="note">Projeto educacional. Todos os dados são fictícios. O Goblin Invest não oferece recomendações de investimento.</p>
 <script>window.onload=()=>{window.focus();window.print()}<\/script></body></html>`);
 w.document.close();
}


function setGuideMessage(message,open=false,pose='explicando'){
 const node=$('guideMessage'),panel=$('guidePanel'),launcher=$('guideLauncher');
 if(node)node.textContent=message;
 const insight=$('monthInsightMessage');
 if(insight)insight.textContent=message;
 const avatar=$('guideAvatar'),poseImage=$('guidePose'),panelAvatar=$('guidePanelAvatar');
 // O retrato da Lina permanece estável; somente a ilustração interna do painel muda de pose.
 if(avatar)avatar.src='static/lina/rosto.webp';
 if(panelAvatar)panelAvatar.src='static/lina/rosto.webp';
 if(poseImage)poseImage.src='static/lina/'+pose+'.webp';
 const widget=$('guideWidget');
 if(widget)widget.dataset.contextState=pose==='alerta'?'warning':pose==='pensando'?'insight':'default';
 if(open&&panel&&launcher){panel.hidden=false;launcher.setAttribute('aria-expanded','true');}
}
function guideMonthMessage(p,m){
 if(!p||!m)return 'Escolha um mês para entender como o saldo foi formado.';
 return 'Neste mês, o saldo passou de '+money(m.opening)+' para '+money(m.closing)+'. Depósitos e retiradas movimentam o saldo; os efeitos do investimento, do câmbio e as taxas ajudam a explicar o resultado. Confira a composição e a reconciliação abaixo.';
}

const linaTourSteps=[
 {target:'perfis',pose:'ola',message:'Primeiro, escolha um perfil. Cada pessoa tem um histórico diferente, então vamos acompanhar um de cada vez.'},
 {target:'metrics',pose:'explicando',message:'Aqui estão os indicadores principais. Toque em um cartão para entender o que cada valor significa.'},
 {target:'monthResult',pose:'pensando',message:'Nesta área, escolha um mês para descobrir como depósitos, retiradas, mercado, câmbio e taxas formaram o saldo.'},
 {target:'dados',pose:'prancheta',message:'Agora você pode pesquisar os meses e conferir os registros que sustentam os cálculos.'},
 {target:'glossario',pose:'explicando',message:'Por fim, consulte o glossário sempre que encontrar um termo novo. Você pode voltar a qualquer etapa quando quiser.'}
];
let linaTourIndex=-1;
function renderLinaTour(){
 const step=linaTourSteps[linaTourIndex];if(!step)return;
 const progress=$('guideTourProgress'),bar=$('guideTourBar'),next=$('guideTourNext');
 if(progress)progress.textContent='Etapa '+(linaTourIndex+1)+' de '+linaTourSteps.length;
 if(bar){bar.value=linaTourIndex+1;bar.setAttribute('aria-valuenow',String(linaTourIndex+1));}
 if(next)next.textContent=linaTourIndex===linaTourSteps.length-1?'Concluir tour':'Próxima etapa →';
 setGuideMessage(step.message,true,step.pose);
 const target=$(step.target);target?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
}
function startLinaTour(){linaTourIndex=0;$('guideTourControls').hidden=false;renderLinaTour();}
function advanceLinaTour(){if(linaTourIndex>=linaTourSteps.length-1){stopLinaTour();return;}linaTourIndex++;renderLinaTour();}
function stopLinaTour(){linaTourIndex=-1;$('guideTourControls').hidden=true;setGuideMessage('Tour concluído. Você pode explorar o Goblin Invest no seu ritmo e abrir a Lina sempre que quiser uma explicação.',true,'comemorando');}
function initGuidedExperience(){
 const chart=$('balanceChart');
 const chooseChartMonth=point=>{const i=Number(point?.dataset?.month);if(!Number.isInteger(i)||!DATA?.investors?.[selected]?.monthly?.[i])return;$('monthSelect').value=String(i);renderMonth(DATA.investors[selected],i);};
 chart?.addEventListener('click',e=>{const point=e.target.closest('[data-month]');if(point)chooseChartMonth(point)});
 chart?.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-month]')){e.preventDefault();chooseChartMonth(e.target)}});
 const observedSections=['perfis','como-funciona','comparar','simulador','laboratorio','dados','glossario','sobre'].map(id=>$(id)).filter(Boolean);
 document.querySelectorAll('.main-nav a').forEach(link=>link.addEventListener('click',()=>{document.querySelectorAll('.main-nav a').forEach(item=>item.classList.toggle('active',item===link));}));
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(!visible)return;const id=visible.target.id;document.querySelectorAll('.main-nav a').forEach(link=>link.classList.toggle('active',link.getAttribute('href')==='#'+id));},{rootMargin:'-18% 0px -62% 0px',threshold:[0,.15,.35,.6]});observedSections.forEach(section=>observer.observe(section));}

 document.querySelectorAll('[data-chart-mode]').forEach(button=>button.addEventListener('click',()=>{
  chartMode=button.dataset.chartMode;
  const profile=DATA?.investors?.[selected];if(profile)renderChart(profile);
  const messages={balance:'O gráfico mostra o patrimônio acumulado ao longo dos meses.',contributions:'O gráfico mostra os depósitos feitos em cada mês.',result:'O gráfico mostra o resultado mensal do investimento, sem somar depósitos e retiradas.'};
  setGuideMessage(messages[chartMode],false,'explicando');
 }));
 $('monthSearch')?.addEventListener('input',e=>{monthQuery=e.target.value.trim().toLowerCase();applyHistoryFilters();if(monthQuery)setGuideMessage('Estou filtrando os meses que correspondem a “'+e.target.value.trim()+'”. Apague a busca para voltar a ver os 12 meses.',false,'pensando')});
 $('recordTypeFilter')?.addEventListener('change',e=>{recordType=e.target.value;showAll=true;$('showAllRecords').textContent='Ver menos ›';applyHistoryFilters();const labels={todos:'todos os tipos',aporte:'depósitos',resgate:'retiradas',taxa:'taxas'};setGuideMessage('Exibindo '+labels[recordType]+'. Você pode combinar esse filtro com a busca por ID ou data.',false,'prancheta')});
 $('recordsSearch')?.addEventListener('input',e=>{recordQuery=e.target.value.trim().toLowerCase();applyHistoryFilters();if(recordQuery){const count=ALL_RECORDS.filter(r=>r.perfil===DATA.investors[selected].id&&(r.id+' '+r.data+' '+r.tipo).toLowerCase().includes(recordQuery)).length;setGuideMessage(count?'Encontrei '+count+' registro(s) para “'+e.target.value.trim()+'”. Confira os IDs, as datas e os valores na tabela.':'Não encontrei registros com esse termo. Tente buscar pelo ID, pela data ou pelo tipo de movimentação.',false,count?'prancheta':'pensando')}});
 document.body.classList.add('welcome-open');
 document.querySelectorAll('[data-scroll]').forEach(b=>b.addEventListener('click',()=>{const target=$(b.dataset.scroll);if(target)target.scrollIntoView({behavior:'smooth',block:'start'});document.querySelectorAll('.journey-link').forEach(x=>x.classList.toggle('active',x===b));}));
 const url=window.location.origin;
 const qr=$('shareQr');if(qr)qr.src='https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=8&data='+encodeURIComponent(url);
 const qrLabel=document.querySelector('.qr-url');if(qrLabel)qrLabel.textContent=new URL(url).host;
 const panel=$('guidePanel'),launcher=$('guideLauncher');
 $('startLinaTour')?.addEventListener('click',startLinaTour);
 $('guideTourNext')?.addEventListener('click',advanceLinaTour);
 $('guideTourSkip')?.addEventListener('click',stopLinaTour);

 const guideIntro='Olá! Sou a Lina. Posso ajudar você a entender os números sem confundir movimentação com rentabilidade.';if($('guideMessage'))$('guideMessage').textContent=guideIntro;
 if(launcher)launcher.addEventListener('click',()=>{const open=panel.hidden;panel.hidden=!open;launcher.setAttribute('aria-expanded',String(open));});
 $('closeGuide')?.addEventListener('click',()=>{panel.hidden=true;launcher.setAttribute('aria-expanded','false');});
 const explanations={
  balance:()=>{const p=DATA?.investors?.[selected],m=p?.monthly?.[Number($('monthSelect')?.value)||0];return guideMonthMessage(p,m)},
  difference:()=>'Não. Depósito é dinheiro que você acrescentou ao investimento. Ele aumenta o saldo, mas não é lucro. O resultado do investimento vem dos efeitos do ativo e do câmbio, descontadas as taxas.',
  sources:()=>{const p=DATA?.investors?.[selected],m=p?.monthly?.[Number($('monthSelect')?.value)||0];return m?'Os IDs exibidos no resumo apontam para os registros de movimentações e para as cotações usadas no cálculo. Você também pode consultar a tabela de registros e baixar o CSV.':'Escolha um perfil para consultar os registros que sustentam os números.';}
 };
 document.querySelectorAll('[data-guide]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.guide;setGuideMessage(explanations[key](),false,key==='difference'?'alerta':key==='sources'?'prancheta':'explicando');}));
}

initWelcomeScreen();
init();
initGuidedExperience();