const $ = selector => document.querySelector(selector);
const rootURL = new URL('../', location.href);
const local = path => new URL(path, rootURL).href;
const state = {runs: [], left: null, right: null, live: false, prompt: ''};
const get = id => state.runs.find(row => row.id === id);
const label = row => row.id.toUpperCase() + ' · ' + row.model + ' / ' + row.effort;
const pretty = raw => raw === 'gpt-6.3-astra' ? 'GPT-6.3 Astra' : raw;
function elapsed(ms) {
  if (ms === null) return '未记录';
  const hours = Math.floor(ms / 3600000), mins = Math.floor(ms / 60000) % 60;
  return (hours ? hours+' 小时 ' : '') + (mins ? mins+' 分 ' : '') +
    ((ms % 60000)/1000).toFixed(3) + ' 秒';
}
let noticeTimer;
function tell(message) {
  const n = $('#notice');
  clearTimeout(noticeTimer);
  n.textContent = message;
  n.hidden = false;
  noticeTimer = setTimeout(()=> { n.hidden = true; }, 2700);
}
async function copy(value, button, success) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const el = document.createElement('textarea');
    el.value = value;
    el.readOnly = true;
    el.className = 'tempCopy';
    document.body.append(el);
    el.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    el.remove();
    button.focus({preventScroll: true});
    if(!ok) {
      if(button.id==='copyPrompt') {
        expand(true);
        const range = document.createRange();
        range.selectNodeContents($('#passage'));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        tell('原文已选中，请使用系统复制功能。');
      } else tell('请从地址栏复制当前对比链接。');
      return;
    }
  }
  tell(success);
}
function expand(on) {
  $('#passage').classList.toggle('cut',!on);
  $('#expand').setAttribute('aria-expanded',String(on));
  $('#expand').firstChild.nodeValue=on?'收起提示词':'展开完整提示词';
  $('#checksum').hidden=!on;
}
function changeSelection(side,id) {
  if(!get(id))return;
  const other = side==='left' ? 'right' : 'left';
  if (state[other]===id) state[other]=state[side];
  state[side]=id;
  render(true);
}
function addCard(row,slot,dual) {
  const card=$('#card').content.firstElementChild.cloneNode(true);
  const at=s=>card.querySelector(s);
  const code=row.id.toUpperCase();
  card.dataset.id=row.id;
  if(dual) {
    const picker=at('.picker'), sel=at('select');
    picker.hidden=false;
    at('.picker b').textContent=slot;
    sel.setAttribute('aria-label','选择 '+slot+' 侧作品');
    for(const other of state.runs)sel.add(new Option(label(other),other.id));
    sel.value=row.id;
    sel.addEventListener('change',()=>changeSelection(slot==='A'?'left':'right',sel.value));
  }
  at('.serial').textContent=code;
  at('time').dateTime=row.date;
  at('time').textContent=row.date.replaceAll('-','.');
  at('.model').textContent=pretty(row.model);
  at('.raw').hidden=pretty(row.model)===row.model;
  at('.raw').textContent=row.model;
  at('.effort').textContent=row.effort;
  at('.runner').textContent=row.runner;
  at('.duration').textContent=elapsed(row.duration_ms);
  if(row.duration_ms!==null)at('.duration').title=row.duration_ms.toLocaleString('zh-CN')+' 毫秒';
  const url=local(row.scene);
  for(const a of card.querySelectorAll('.enter,.art,.download'))a.href=url;
  at('.download').download='yonagi-'+row.id+'.html';
  at('.art').setAttribute('aria-label','打开 '+code+' 的交互场景');
  const preview=at('img');
  if(row.preview){
    preview.alt=label(row)+' 三维场景预览';
    preview.addEventListener('error',()=>{preview.remove();at('.art').classList.add('noimg');});
    preview.src=local(row.preview);
  } else {
    preview.remove();
    at('.art').classList.add('noimg');
  }
  $('#displays').append(card);
}
function setLive(on) {
  state.live=!!state.right && on;
  $('#liveButton').setAttribute('aria-pressed',String(state.live));
  $('#liveButton span').textContent=state.live?'返回预览':'同时运行';
  for(const box of document.querySelectorAll('.run')){
    const media=box.querySelector('.media');
    media.querySelector('iframe')?.remove();
    media.querySelector('a').hidden=state.live;
    if(!state.live)continue;
    const row=get(box.dataset.id);
    const frame=document.createElement('iframe');
    frame.title='交互场景 '+label(row);
    frame.sandbox.add('allow-scripts');
    frame.referrerPolicy='no-referrer';
    frame.src=local(row.scene);
    media.append(frame);
  }
}
function updateTable() {
  const rows=$('#rows');
  rows.replaceChildren();
  const model=$('#modelFilter').value,effort=$('#effortFilter').value;
  const filtered=state.runs.filter(r=>(!model||r.model===model)&&(!effort||r.effort===effort));
  const order=$('#order').value;
  if(order==='fast')filtered.sort((a,b)=>(a.duration_ms??Infinity)-(b.duration_ms??Infinity));
  if(order==='date')filtered.sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
  $('#empty').hidden=filtered.length>0;
  $('#count').textContent=filtered.length===state.runs.length?'共 '+filtered.length+' 条':filtered.length+' / '+state.runs.length;
  for(const row of filtered){
    const tr=document.createElement('tr');
    const side=row.id===state.left?'A':row.id===state.right?'B':'';
    if(side)tr.dataset.on=side;
    const code=row.id.toUpperCase();
    for(const text of [code,row.model,row.effort,row.runner,elapsed(row.duration_ms),row.date]){
      tr.insertCell().textContent=text;
    }
    const cell=tr.insertCell();
    for(const slot of (state.right?['A','B']:['查看'])){
      const btn=document.createElement('button');
      btn.type='button';
      btn.textContent=slot;
      btn.setAttribute('aria-label',state.right?'在 '+slot+' 侧显示 '+code:'选择 '+code);
      btn.setAttribute('aria-pressed',String(state.right?side===slot:side==='A'));
      btn.addEventListener('click',()=>{
        changeSelection(slot==='B'?'right':'left',row.id);
        $('#showcase').scrollIntoView({block:'start'});
      });
      cell.append(btn);
    }
    rows.append(tr);
  }
}
function render(updateURL) {
  const a=get(state.left),b=get(state.right);
  const dual=!!b;
  $('#single').setAttribute('aria-pressed',String(!dual));
  $('#pair').setAttribute('aria-pressed',String(dual));
  $('#pairbar').hidden=!dual;
  const displays=$('#displays');
  displays.replaceChildren();
  displays.classList.toggle('duo',dual);
  addCard(a,'A',dual);
  if(dual){
    addCard(b,'B',true);
    const delta=b.duration_ms-a.duration_ms;
    $('#delta').textContent=[a.duration_ms,b.duration_ms].includes(null)?'有记录缺少耗时，暂不计算差值。':
      !delta?'两次总耗时相同':'B 比 A '+(delta>0?'多':'少')+'用 '+elapsed(Math.abs(delta));
  }
  setLive(false);
  if(state.runs.length>1)updateTable();
  if(updateURL){
    const params=new URLSearchParams({run:state.left});
    if(dual)params.set('vs',state.right);
    history.replaceState(null,'','#'+params.toString());
  }
}
function readHash() {
  const query=new URLSearchParams(location.hash.slice(1));
  const a=get(query.get('run')),b=get(query.get('vs'));
  state.left=(a||state.runs[0]).id;
  state.right=b && b.id!==state.left ? b.id : (!a && state.runs.length>1 ? state.runs.at(-1).id : null);
  render(false);
  if(location.hash==='#prompt'||location.hash==='#records'){
    if(location.hash==='#prompt')expand(true);
    $(location.hash).scrollIntoView({block:'start'});
  }
}
function events() {
  $('#expand').addEventListener('click',()=>expand($('#expand').getAttribute('aria-expanded')==='false'));
  $('#copyPrompt').addEventListener('click',e=>copy(state.prompt,e.currentTarget,'已复制完整提示词'));
  $('#shareButton').addEventListener('click',e=>{
    const fragment=new URLSearchParams({run:state.left,vs:state.right});
    copy(location.href.split('#')[0]+'#'+fragment,e.currentTarget,'已复制这组对比链接');
  });
  $('#liveButton').addEventListener('click',()=>{
    const next=!state.live;
    if(next)$('#showcase').scrollIntoView({block:'start'});
    setLive(next);
  });
  $('#swapButton').addEventListener('click',()=>{
    [state.left,state.right]=[state.right,state.left];render(true);
  });
  $('#single').addEventListener('click',()=>{
    if(!state.right)return;
    state.right=null;render(true);
  });
  $('#pair').addEventListener('click',()=>{
    if(state.right)return;
    state.right=[...state.runs].reverse().find(row=>row.id!==state.left).id;
    render(true);
  });
  for(const [id,prop] of [['#modelFilter','model'],['#effortFilter','effort']]){
    const sel=$(id);
    for(const data of new Set(state.runs.map(r=>r[prop])))sel.add(new Option(data,data));
    sel.addEventListener('change',updateTable);
  }
  $('#order').addEventListener('change',updateTable);
  $('#clearFilters').addEventListener('click',()=>{
    $('#modelFilter').value='';$('#effortFilter').value='';updateTable();
  });
  for(const a of document.querySelectorAll('nav a[href^="#"]')){
    a.addEventListener('click',ev=>{
      ev.preventDefault();
      if(a.hash==='#prompt')expand(true);
      $(a.hash).scrollIntoView({block:'start'});
    });
  }
  addEventListener('hashchange',readHash);
}
async function fetchText(path) {
  const r=await fetch(local(path),{cache:'no-cache'});
  if(!r.ok)throw new Error('读取失败');
  return r.text();
}
async function start(){
  const [records,prompt]=await Promise.all([
    fetchText('benchmark/results.json').then(JSON.parse),fetchText('benchmark/prompt.txt')]);
  if(records.schema!==1||!records.runs?.length)throw new Error('没有可用的测试记录');
  if(crypto.subtle){
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(prompt));
    const hex=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
    if(hex!==records.prompt.sha256)throw new Error('提示词校验失败');
  }
  for(const [i,row] of records.runs.entries()){
    const base=i?'runs/'+row.id+'/':'';
    if(!/^r\d{3,}$/.test(row.id)||row.scene!==base+'index.html'||
      (row.preview!==null&&row.preview!==base+'preview.png'))throw new Error('场景路径无效');
  }
  state.runs=records.runs;
  state.prompt=prompt.trimEnd();
  $('#chars').textContent=[...state.prompt].length+' 字符';
  $('#passage').textContent=state.prompt;
  $('#checksum').textContent=records.prompt.id+'  /  SHA-256  '+records.prompt.sha256;
  const multiple=state.runs.length>1;
  $('#mode').hidden=$('#records').hidden=$('#recordsLink').hidden=!multiple;
  $('#oneOnly').hidden=multiple;
  $('#loading').hidden=true;
  $('#showcase').hidden=$('#prompt').hidden=false;
  expand(false);
  events();
  readHash();
}
start().catch(()=>{
  $('#loading').hidden=false;
  $('#loading').innerHTML='暂时无法载入对比记录。可以先<a href="../">打开首版场景</a>，或<a href="../benchmark/prompt.txt">查看原始提示词</a>。';
});
