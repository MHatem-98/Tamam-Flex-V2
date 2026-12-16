(() => {
  const byId = id => document.getElementById(id);
  const table = byId('performance');
  const rows = Array.from(table.tBodies[0].rows);
  const filters = byId('filters');
  const [from,to,client,currency,branch] = filters.elements;
  const chart = (id,type,options) => {
    const plot = new ApexCharts(byId(id), {
      chart:{type,height:225,toolbar:{show:false},parentHeightOffset:0},
      dataLabels:{enabled:false},legend:{position:'top'}, ...options
    });
    plot.render();
    return plot;
  };
  const legend = [...document.querySelectorAll('.rmix i')];
  chart('mixPlot','donut',{
    chart:{type:'donut',width:'100%',sparkline:{enabled:true}},
    legend:{show:false},stroke:{width:0},plotOptions:{pie:{donut:{size:'72%'}}},
    colors:legend.map(i=>i.style.backgroundColor),
    labels:legend.map(i=>i.nextSibling.textContent.trim()),
    series:legend.map(i=>parseFloat(i.nextElementSibling.textContent)),
    tooltip:{y:{formatter:n=>n+'%'}}
  });
  chart('historyPlot','area',{
    colors:['#10ad47','#1268ef'],stroke:{width:3,dashArray:[0,6]},
    fill:{opacity:[0.18,0],type:'solid'},markers:{size:4},
    series:[{name:'Actual cost',data:[1.5,2.5,3.8,4.9,6]},{name:'Estimated cost',data:[1.7,3.1,4.1,5.5,6.86]}],
    xaxis:{categories:['Aug','Sep','Oct','Nov','Dec']},yaxis:{min:0,max:8,tickAmount:4}
  });
  function profitData(list){
    return {
      series:[{name:'Profit (SAR thousands)',type:'column',data:list.map(r=>Number(r.cells[5].textContent.replaceAll(',',''))/1000)},
        {name:'Margin',type:'line',data:list.map(r=>parseFloat(r.cells[6].textContent))}],
      xaxis:{categories:list.map(r=>r.cells[1].textContent),labels:{style:{fontSize:'10px'}}}
    };
  }
  const profit=chart('profitPlot','line',{
    ...profitData(rows),colors:['#389bff','#aa22ec'],stroke:{width:[0,3]},markers:{size:[0,4]},
    plotOptions:{bar:{colors:{ranges:[{from:-999,to:-1,color:'#e52935'}]},dataLabels:{position:'top'}}},
    legend:{show:false},fill:{opacity:1},
    dataLabels:{enabled:true,offsetY:-8,style:{fontSize:'11px',colors:['#14223a','#9021c7']},formatter:(v,o)=>v+(o.seriesIndex?'%':'')},
    yaxis:[{min:-100,max:400,tickAmount:5},{min:-10,max:40,show:false}],
    noData:{text:'No matching projects'}
  });
  function applyFilters(){
    rows.forEach(r=>{
      r.hidden=(client.selectedIndex && client.selectedIndex!=r.dataset.client) ||
        (branch.selectedIndex && branch.selectedIndex!=r.dataset.branch) ||
        from.value>'2026-'+r.dataset.end || to.value<'2026-'+r.dataset.start;
    });
    const visible=rows.filter(r=>!r.hidden);
    byId('empty').hidden=!!visible.length;
    profit.updateOptions(profitData(visible));
  }
  from.onchange=()=>to.min=from.value;
  filters.onsubmit=e=>{e.preventDefault();applyFilters()};
  filters.onreset=()=>{to.removeAttribute('min');setTimeout(applyFilters)};
  const custom=byId('custom');
  byId('customize').onclick=document.querySelector('a[href="#custom"]').onclick=e=>{
    e.preventDefault();custom.showModal();
  };
  custom.querySelector('button').onclick=()=>{
    const [ai,trend]=custom.querySelectorAll('input');
    byId('insights').hidden=!ai.checked;
    byId('trend').hidden=!trend.checked;
    document.querySelector('.rplots').style.gridTemplateColumns=trend.checked?'':'100%';
    custom.close();
  };
  function download(name,type,data){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([data],{type}));
    a.download=name;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  byId('pdf').onclick=()=>window.print();
  const report=()=>Array.from(table.rows).filter(r=>!r.hidden).map(r=>Array.from(r.cells,c=>c.textContent.trim()));
  byId('excel').onclick=()=>download('projects.csv','text/csv','\uFEFF'+report().map(row=>row.map(v=>'"'+v+'"').join(',')).join('\r\n'));
  byId('shareReport').onclick=async()=>{
    const text=report().map(row=>row.join(' | ')).join('\n');
    try{
      if(navigator.share) await navigator.share({title:document.title,text});
      else {await navigator.clipboard.writeText(text);alert('Report copied to clipboard.')}
    }catch(e){if(e.name!=='AbortError')window.prompt('Copy report',text)}
  };
  byId('schedule').onclick=()=>{
    const day=prompt('Report reminder date (YYYY-MM-DD)');
    if(!day)return;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||isNaN(Date.parse(day)))return alert('Enter a valid date.');
    const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    download('report-reminder.ics','text/calendar',['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tamam Flex//Reports//EN','BEGIN:VEVENT','UID:'+stamp+'@tamamflex','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+day.replaceAll('-',''),'SUMMARY:Generate project comparison report','END:VEVENT','END:VCALENDAR',''].join('\r\n'));
  };
})();
