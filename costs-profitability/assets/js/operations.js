(()=>{
const $=s=>document.querySelector(s), records=[...document.querySelectorAll('.records')];
const money=v=>v.toLocaleString('en-US',{maximumFractionDigits:2});
const number=s=>Number(s.replaceAll(',','').replace('−','-'));
const dialog=$('#recordDialog'), form=dialog.querySelector('form'), fields=$('#fields');
const chart=new ApexCharts($('#opsChart'),{chart:{type:'donut',height:132,width:132,sparkline:{enabled:true}},series:[66000,104100,7500,8000],labels:['Labor','Materials','Transport','Other expenses'],colors:['#1268ed','#ffa400','#ab44eb','#00a648'],stroke:{width:0},dataLabels:{enabled:false},legend:{show:false},plotOptions:{pie:{donut:{size:'72%'}}}});
chart.render();
function calculate(){
 const totals=records.slice(0,2).map((section,i)=>{
  const total=[...section.querySelectorAll('tbody tr')].reduce((a,row)=>a+number(row.cells[i?4:6].textContent),0);
  section.querySelector('tfoot b').textContent=money(total)+' SAR';
  return total;
 });
 // Opening balances exclude the adjustments and operating expenses listed below.
 const materials=87000+totals[0], actual=66000+materials+8000+totals[1];
 const transport=[...records[1].querySelectorAll('tbody tr')].reduce((a,r)=>a+(r.cells[2].textContent==='Transport'?number(r.cells[4].textContent):0),0);
 const series=[66000,materials,4000+transport,4000+totals[1]-transport];
 chart.updateSeries(series);
 document.querySelectorAll('.ld-chart-layout li b').forEach((b,i)=>b.textContent=(100*series[i]/actual).toFixed(1)+'%');
 for(const [id,v] of Object.entries({materials,transport,other:series[3],actual,price:actual*1.15,profit:actual*.15}))$('#'+id).textContent=money(v)+' SAR';
 $('#metric1').textContent=(actual/2000).toFixed(1)+'%';
 $('#metric2').textContent=money(200000-actual);
 $('#centerCost').textContent=$('#metric4').textContent=money(actual);
}
records.forEach((section,i)=>{
 const body=section.querySelector('tbody'), template=body.rows[0].cloneNode(true), filter=section.querySelector('select'), col=+section.dataset.filter+1;
 const labels=[...section.querySelectorAll('th')].slice(1,-1).map(h=>h.textContent);
 function update(){
  const selected=filter.value;
  filter.length=1;
  const options=new Set();
  [...body.rows].forEach((row,j)=>{
   row.cells[0].textContent=j+1;
   options.add(row.cells[col].textContent);
   const badge=row.querySelector('.flag');
   if(badge){
    const remove=badge.textContent==='Remove',review=badge.textContent==='Under review';
    badge.className='flag'+(remove?' remove':review?' review':'');
    badge.querySelector('i').className='fa-solid fa-'+(remove?'circle-minus':review?'clock':i?'circle-check':'plus');
    if(!i)row.cells[6].style.color=remove?'#c12735':'';
   }
  });
  options.forEach(v=>filter.add(new Option(v,v)));
  if(options.has(selected))filter.value=selected;
  filter.onchange();
 }
 filter.onchange=()=>{for(const row of body.rows)row.hidden=!!filter.value&&row.cells[col].textContent!==filter.value};
 update();
 section.onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const row=button.closest('tr');
  if(button.hasAttribute('data-delete')){
   if(confirm('Delete this record?')){row.remove();update();calculate()}
   return;
  }
  const view=i===2&&row;
  form.querySelector('h2').textContent=(view?'View ':row?'Edit ':button.dataset.new+' ')+['material','expense','invoice'][i];
  form.querySelector('[type=submit]').hidden=!!view;
  fields.replaceChildren();
  const inputs=labels.map((label,j)=>{
   const choices=label==='Status'?['Approved','Under review']:label==='Category'?['Transport','Fuel','Maintenance','Other']:null;
   const input=document.createElement(choices?'select':'input');
   choices?.forEach(v=>input.add(new Option(v,v)));
   if(!choices)input.type=label==='Date'?'date':/Quantity|Unit price|Amount|Value/.test(label)?'number':'text';
   if(input.type==='number'){input.step='0.01';input.min='0.01'}
   if(row)input.value=input.type==='number'?number(row.cells[j+1].textContent):row.cells[j+1].textContent;
   else if(label==='Operation')input.value=button.dataset.new;
   input.disabled=!!view||label==='Operation'||label==='Value (SAR)';
   input.required=true;
   const wrap=document.createElement('label');wrap.textContent=label;wrap.append(input);fields.append(wrap);
   return input;
  });
  form.oninput=()=>{if(!i)inputs[5].value=(inputs[3].value*inputs[4].value*(inputs[1].value==='Remove'?-1:1)).toFixed(2)};
  form.onsubmit=event=>{
   event.preventDefault();
   if(view)return;
   const target=row||template.cloneNode(true);
   inputs.forEach((input,j)=>{
    const cell=target.cells[j+1], badge=cell.querySelector('.flag');
    if(badge)badge.lastChild.textContent=input.value;
    else cell.textContent=input.type==='number'?money(+input.value):input.value.trim();
   });
   if(!row)body.append(target);
   filter.value='';update();calculate();dialog.close();
  };
  dialog.showModal();
 };
});
$('[data-close]').onclick=()=>dialog.close();
document.querySelectorAll('[data-jump]').forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll('[data-jump]').forEach(b=>b.setAttribute('aria-pressed',b===btn));
 const target=records[btn.dataset.jump];
 target.parentElement.prepend(target);
 target.scrollIntoView({block:'nearest'});
});
$('#refreshCost').onclick=()=>{calculate();$('.ld-page output').textContent='Costs and profit updated.'};
$('#reportOps').onclick=()=>window.print();
$('#downloadOps').onclick=()=>{
 const csv=records.map(s=>[s.querySelector('h2').textContent,...[...s.querySelectorAll('tr')].map(r=>[...r.cells].filter(c=>c.colSpan>1||c.nextElementSibling).map(c=>'"'+c.textContent.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(','))].join('\r\n')).join('\r\n\r\n');
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}));link.download='PRJ-014-expenses.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
calculate();
})();
