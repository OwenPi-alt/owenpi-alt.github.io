(() => {
  'use strict';
  const demo = document.querySelector('#work-samples');
  if (!demo) return;
  const en = document.documentElement.lang.startsWith('en');
  const t = (zh, english) => en ? english : zh;
  const money = n => '¥' + n.toLocaleString('en-US');
  const group = demo.querySelector('[data-controls]');
  const output = demo.querySelector('output');
  const tabs = [...demo.querySelectorAll('[data-scene]')];
  const samples = [
    {
      title: t('一笔到账，押金和货款怎么分？','How much of this receipt goes toward the order?'),
      label: t('到账金额（元）','Receipt (CNY)'),
      choices: [1800, 2800, 3200].map(v => [money(v), v]),
      note: t('合同剩余应收 ¥2,800，其中押金 ¥800。先记押金，再抵货款。','Outstanding balance ¥2,800, including an ¥800 deposit. Apply the deposit first.'),
      result(amount) {
        const excess = amount - 2800;
        return excess > 0
          ? [t('暂停认领','Hold for review'),t('超出应收 ', 'Over by ') + money(excess),t('合同余额保持 ¥2,800，核对付款方和合同后再入账。','Balance stays at ¥2,800. Check the payer and contract before posting.')]
          : [t('可以认领','Ready to post'),t('剩余应收 ','Remaining ') + money(-excess || 0),t('押金 ¥800，货款 ','Deposit ¥800, order payment ') + money(amount - 800)];
      }
    },
    {
      title: t('运营问：这条短信发出去了吗？','Did this message reach the customer?'),
      label: t('选择查询单号','Select a message ID'),
      choices: ['M-017','M-018','M-099'].map(id => [id,id]),
      note: t('按单号查发送记录，再核对渠道回执。','Look up the send record and check for a delivery receipt.'),
      result(id) {
        const records = {'M-017': ['09:12', '09:14'], 'M-018': ['09:18', null]};
        const row = records[id];
        if (!row) return [t('没有记录','No record'),id,t('请核对单号或转人工查询。','Check the reference or ask an operator to investigate.')];
        return [row[1] ? t('已送达','Delivered') : t('等待回执','Awaiting receipt'),id,
          row[0]+t(' 渠道受理',' accepted')+(row[1] ? t('，',' · ')+row[1]+t(' 收到送达回执',' delivered') : t('，暂时无法确认是否送达。',' · delivery unconfirmed'))];
      }
    },
    {
      title:t('一次请求，时间花在哪儿？','Where did the request spend its time?'),
      label:t('选择请求','Choose a trace'),
      choices:[[t('正常请求','Normal'),[30,50,40]],[t('查询变慢','Slow query'),[30,850,40]],[t('下游变慢','Slow API'),[30,50,1420]]],
      note:t('按顺序经过网关、数据库和外部接口，目标总耗时不超过 300 ms。','Sequential stages with a sample target of 300 ms end to end.'),
      result(times) {
        const names=en?['Gateway','Database','External API']:['网关','数据库','外部接口'];
        const sum=times.reduce((a,b)=>a+b,0);
        return [sum<=300?t('达到目标','Within target'):t('先查','Inspect ')+names[times.indexOf(Math.max(...times))],sum+' ms',times.map((v,i)=>names[i]+' '+v+' ms').join(' · ')];
      }
    }
  ];
  function render(index) {
    const sample=samples[index];
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed', String(i===index)));
    demo.querySelector('[data-title]').textContent=sample.title;
    demo.querySelector('[data-note]').textContent=sample.note;
    group.setAttribute('aria-label',sample.label);
    const choices=sample.choices.map(([label,value])=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=label;
      button.addEventListener('click',()=>{
        choices.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
        const result=sample.result(value);
        output.replaceChildren(...result.map((v,i)=>{
          const line=document.createElement(i===1?'strong':'span');
          line.textContent=v;
          return line;
        }));
      });
      return button;
    });
    group.replaceChildren(...choices);
    choices[0].click();
  }
  tabs.forEach((b,i)=>b.addEventListener('click',()=>render(i)));
  render(0);
  demo.hidden=false;
  const copy=document.querySelector('#brief-copy');
  copy.hidden=false;
  copy.addEventListener('click',async()=>{
    const field=document.querySelector('#brief-text');
    const message=document.querySelector('#brief-status');
    try {
      await navigator.clipboard.writeText(field.value);
      message.textContent=t('已复制，可在微信或邮件里填写。','Copied. Fill it in privately by email or chat.');
    } catch {
      field.focus();
      field.select();
      message.textContent=t('已选中，请手动复制。','Text selected. Copy it manually.');
    }
  });
})();
