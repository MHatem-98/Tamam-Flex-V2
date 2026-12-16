(() => {
  const find = selector => document.querySelector(selector);
  const table = find('#costs table');
  const rows = [...table.tBodies[0].rows];
  const values = index => rows.map(row => Number(row.cells[index].textContent.replaceAll(',', '')));
  const actual = values(2), estimate = values(1);
  const grouped = costs => [costs[0], costs[1] + costs[2], costs[3]];
  const sums = costs => costs.reduce((total, value) => total + value, 0);

  document.querySelectorAll('[data-section]').forEach(button => {
    button.onclick = () => {
      document.querySelectorAll('[data-section]').forEach(item => item.setAttribute('aria-pressed', item === button));
      const target = button.dataset.section === 'overview' ? find('.ld-header') : document.getElementById(button.dataset.section);
      target.scrollIntoView({block:'nearest'});
      target.animate([{boxShadow:'0 0 0 2px #1268ed'}, {boxShadow:'none'}], {duration:850});
    };
  });
  find('#printAnalysis').onclick = () => window.print();
  find('#detailAnalysis').onclick = () => {
    find('#report .ld-scroll').replaceChildren(table.cloneNode(true));
    find('#report').showModal();
  };
  find('#shareAnalysis').onclick = async () => {
    try {
      if (navigator.share) await navigator.share({title:document.title, url:location.href});
      else {
        await navigator.clipboard.writeText(location.href);
        find('.ld-footer output').textContent = 'Report link copied.';
      }
    } catch (error) {
      if (error.name !== 'AbortError') window.prompt('Copy report link', location.href);
    }
  };
  find('#exportAnalysis').onclick = () => {
    const csv = ['Category,Estimated SAR,Actual SAR,Variance SAR,Variance %',
      ...rows.concat(table.tFoot.rows[0]).map(row => [...row.cells].map(cell =>
        cell.textContent.replaceAll(',', '').replace('−','-')).join(',')),
      'Contract value,263200','Expected profit,34800','Profit on cost,15.2%'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], {type:'text/csv'}));
    a.download = 'PRJ-014-cost-analysis.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  function ring(selector, size, series, labels, colors) {
    new ApexCharts(find(selector), {
      chart:{type:'donut',width:size,height:size,sparkline:{enabled:true}},
      series, labels, colors, stroke:{width:0}, legend:{show:false},
      dataLabels:{enabled:false}, plotOptions:{pie:{donut:{size:'72%'}}}
    }).render();
  }
  ring('#completion',70,[62,38],['Completed','Remaining'],['#1268ed','#e5ebf5']);
  ring('#costSplit',138,grouped(actual),['Labor','Materials & transport','Other expenses'],['#106aff','#ffa400','#a441ef']);
  const thousands = n => (n/1000).toFixed(1);
  function plot(selector, type, options) {
    new ApexCharts(find(selector), {
      chart:{type,height:type==='bar'?195:212,toolbar:{show:false},fontFamily:'inherit',foreColor:'#425675',zoom:{enabled:false}},
      grid:{borderColor:'#e6edf7',padding:{top:10,right:10}},
      legend:{position:'top',fontSize:'11px'},
      yaxis:{min:0,max:type==='bar'?130000:250000,tickAmount:5,labels:{formatter:n=>Math.round(n/1000)+'k'}},
      tooltip:{y:{formatter:n=>n.toLocaleString('en-US')+' SAR'}},
      ...options
    }).render();
  }
  plot('#comparisonChart','bar',{
    series:[{name:'Estimated',data:grouped(estimate)},{name:'Actual',data:grouped(actual)}],
    colors:['#9fc7ff','#1649ee'],fill:{opacity:1},
    xaxis:{categories:['Labor',['Materials','& transport'],'Other'],labels:{style:{fontSize:'11px'}}},
    plotOptions:{bar:{columnWidth:'78%',dataLabels:{position:'top'}}},
    dataLabels:{enabled:true,offsetY:-17,formatter:thousands,style:{fontSize:'10px',colors:['#14223a']}}
  });
  plot('#trendChart','line',{
    series:[
      {name:'Actual',type:'line',data:[32000,75000,108000,151000,sums(actual)]},
      {name:'Estimated',type:'line',data:[30000,64000,94000,126000,sums(estimate)]},
      {name:'Budget',type:'area',data:[34000,70000,103000,145000,264000]}
    ],
    colors:['#1268ed','#9938ef','#69dc75'],stroke:{width:[3,2,1],dashArray:[0,5,0]},
    fill:{opacity:[1,1,.22]},markers:{size:[3,3,0]},dataLabels:{enabled:false},
    yaxis:{min:0,max:300000,tickAmount:6,labels:{formatter:n=>n/1000+'k'}},
    xaxis:{categories:['Aug','Sep','Oct','Nov','Dec']}
  });
})();
