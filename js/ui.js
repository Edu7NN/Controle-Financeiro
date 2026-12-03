function render(){
  $('ml').textContent=lab(cur);$('tt').textContent=Math.round(TETO*100);
  const h=health(cur),c='var(--'+(h.lv==='none'?'mu':h.lv)+')',all=rows(cur),rs=all.filter(r=>!r.who);
  
  // --- NOVO: FUNDO REATIVO (EMOTIONAL UI) ---
  document.body.setAttribute('data-health', h.lv || 'none');
  // -----------------------------------------

  const salVal=S.salary[cur]!==undefined?S.salary[cur]:baseSal(cur);
  $('hero').style.setProperty('--c',c);
  $('hero').innerHTML='<div><p class="verdict">'+h.t+'</p><p>'+h.d+'</p>'+
   '<div class="gauge" style="background:'+gaugeBg()+'"><i style="left:'+Math.min(h.p*100,100)+'%"></i></div><div class="scale" style="position:relative"><span>0%</span><span style="position:absolute;left:'+Math.round(TETO*100)+'%;transform:translateX(-50%)">teto '+Math.round(TETO*100)+'%</span><span>100%</span></div></div>';
  $('salbox').innerHTML='<label for="sl">Salário em '+lab(cur)+'</label><input id="sl" type="'+(PRIV?'password':'text')+'" inputmode="decimal" value="'+(salVal?String(salVal).replace('.',','):'')+'" placeholder="0,00"><p class="empty" style="margin:6px 0 0;font-size:13px">Vale também para os meses seguintes. Apague o campo para remover.</p>';
  $('sl').onchange=e=>{const v=parseFloat(e.target.value.replace(/\./g,'').replace(',','.'));if(e.target.value.trim()===''){withUndo('Salário removido',()=>{delete S.salary[cur]});return}if(isNaN(v)||v<0)return;S.salary[cur]=v;save();render()};
  
  const saldo=h.s-h.g;
  const pg=rs.filter(r=>S.paid[r.id+'|'+cur]).reduce((a,r)=>a+r.val,0),real=h.s-pg;
  
  // --- INÍCIO DA NOVA LÓGICA DO SALDO DEVEDOR ---
  const faltaPagar = h.g - pg;
  const tetoValor = h.s * TETO; // Valor do teto (ex: 70% da receita)
  
  let faltaColor = 'ok';
  let faltaIcon = '🛡️';
  let faltaClass = 'debt-ok';
  let faltaMsg = 'Saudável';

  if (faltaPagar <= 0) {
    faltaColor = 'ok';
    faltaIcon = '🎉';
    faltaClass = 'debt-ok';
    faltaMsg = 'Tudo pago!';
  } else if (faltaPagar > tetoValor) {
    faltaColor = 'bd'; // Vermelho
    faltaIcon = '🚨';
    faltaClass = 'debt-danger';
    faltaMsg = 'Acima do teto';
  } else if (faltaPagar > (tetoValor * 0.5)) {
    faltaColor = 'wn'; // Amarelo
    faltaIcon = '⚠️';
    faltaClass = 'debt-warn';
    faltaMsg = 'Atenção';
  }

  const faltaPagarHTML = `
    <div class="card ${faltaClass}">
      <small>Falta pagar · ${faltaMsg}</small>
      <strong class="debt-value" style="color:var(--${faltaColor})">
        <span class="debt-icon">${faltaIcon}</span>
        ${R(faltaPagar)}
      </strong>
    </div>
  `;
  // --- FIM DA NOVA LÓGICA ---

  const kp=[
    ['Receita',R(h.s)],
    ['Gastos',R(h.g)],
    ['Saldo previsto',R(saldo),h.s?(saldo<0?'bd':'ok'):''],
    ['Já pago',R(pg)],
    { custom: faltaPagarHTML }, // Injeta o HTML customizado aqui
    ['Saldo real',R(real),h.s?(real<0?'bd':'ok'):'']
  ];

  // A função kc agora verifica se é um KPI customizado
  const kc=k=> {
    if (k.custom) return k.custom;
    return '<div class="card"><small>'+k[0]+'</small><strong'+(k[2]?' style="color:var(--'+k[2]+')"':'')+'>'+k[1]+'</strong></div>';
  };

  $('k3').innerHTML=[kp[2],kp[4],kp[5]].map(kc).join('');
  $('kpis').innerHTML=[kp[0],kp[1],kp[3]].map(kc).join('');
  const ot=all.filter(r=>r.who),by2={};
  ot.forEach(r=>{const o=by2[r.who]||(by2[r.who]={t:0,p:0});o.t+=r.val;if(S.paid[r.id+'|'+cur])o.p+=r.val});
  $('oth').hidden=!ot.length;
  $('oth').innerHTML=ot.length?'<h2>Gastos de outras pessoas</h2><p class="empty" style="margin:-6px 0 6px;font-size:13px">Não entram nos seus totais. Marque como reembolsado quando a pessoa pagar.</p>'+Object.entries(by2).map(([n,o])=>'<div class="orow"><b>'+esc(n)+'</b><span>Total '+R(o.t)+'</span><span>Reembolsado '+R(o.p)+'</span><strong>A receber '+R(o.t-o.p)+'</strong></div>').join(''):'';
  $('pp').innerHTML=[...new Set(S.items.flatMap(i=>[i.who,...Object.values(i.ov||{}).map(o=>o.who)]).filter(Boolean))].map(n=>'<option value="'+esc(n)+'">').join('');
  renderList(all);
  insights(h,rs);if(TAB==='an'){charts(h,rs);renderAn(h,rs);sim()}
  if(typeof renderChips==='function')renderChips();
  if(typeof renderInc==='function')renderInc();
  if(typeof renderDiag==='function')renderDiag();
}
