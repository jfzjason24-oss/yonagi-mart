#!/usr/bin/env node
// No dependencies. Local input files are checked as bytes and never executed.
import {readFileSync, writeFileSync, existsSync, mkdirSync, lstatSync, renameSync, unlinkSync, rmdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join, resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {parseArgs} from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const full = path => join(root,path);
const site = 'https://jfzjason24-oss.github.io/yonagi-mart/';
const manifest = 'benchmark/results.json';
const metaKeys = ['model','effort','runner','date','duration_ms'];
const firstPrompt = 'f1a96010d29c58669c927db22e7b00a779c0d79c27802f17dadbf8d47d710d01';
const firstScene = '5f714004de074666dcbf2a9d2a9e0d603f400fb92e77cf7a087177778a1a35f9';
const begin = '<!-- GENERATED:START -->', end = '<!-- GENERATED:END -->';
const sha = data => createHash('sha256').update(data).digest('hex');
const assert = (yes,message) => { if(!yes) throw new Error(message); };
const read = file => {
  assert(existsSync(file) && lstatSync(file).isFile(), '缺少普通文件，或文件为链接。');
  return readFileSync(file);
};
const keysMatch = (obj,keys) => obj && typeof obj === 'object' &&
  Object.keys(obj).sort().join('|') === [...keys].sort().join('|');
const fmt = ms => {
  if(ms === null)return '未记录';
  const hours=Math.floor(ms/3600000),mins=Math.floor(ms/60000)%60;
  return (hours?hours+' 小时 ':'')+(mins?mins+' 分 ':'')+((ms%60000)/1000).toFixed(3)+' 秒';
};
function screen(text, label) {
  const problems = [
    [/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i, '电子邮箱'],
    [/(?:[a-z]:[\\/]+(?:users|windows|documents|desktop|program files)|file:\/\/\/|\/(?:users|home)\/[^/]+\/|\.codex[\\/])/i, '本机路径'],
    [/\b(?:gh[pousr]_|github_pat_|sk-(?:proj-)?)[A-Za-z0-9_-]{12,}|-----BEGIN [^-\n]*PRIVATE KEY-----|authorization\s*:\s*bearer\s+\S+/i, '访问凭据'],
    [/(?:^|[^\d])(?:\+86[ -]?)?1[3-9]\d{9}(?!\d)/, '疑似手机号码']
  ];
  for(const [pattern,problem] of problems)assert(!pattern.test(text),label+' 可能包含'+problem+'，请先脱敏。');
}
function checkPng(bytes) {
  assert(bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a','图片必须是 PNG。');
  let i=8,ended=false,hasData=false;
  while(i+12<=bytes.length){
    const size=bytes.readUInt32BE(i),kind=bytes.toString('ascii',i+4,i+8);
    assert(/^(?:IHDR|IDAT|IEND|PLTE|tRNS|gAMA|sRGB|cHRM|pHYs|sBIT|bKGD)$/.test(kind),'PNG 含额外元数据，请清除 EXIF、文本和配置文件。');
    if(kind==='IDAT')hasData=true;
    i+=12+size;
    if(kind==='IEND'){ended=true;break;}
  }
  assert(ended && hasData && i===bytes.length,'PNG 损坏或带有附加内容。');
}
function checkScene(html) {
  const body=html.toString('utf8').replace(/data:image\/png;base64,([a-z\d+/=]+)/ig,(_,png)=>{
    checkPng(Buffer.from(png,'base64'));return 'PNG';
  });
  assert(/<(?:!doctype\s+html|html|canvas|body|script)\b/i.test(body),'未识别出 HTML 场景。');
  screen(body,'场景');
}
function metadata(row) {
  for(const key of ['model','effort','runner']){
    const text=row[key];
    assert(typeof text==='string' && text===text.trim() && /^[\p{L}\p{N}][\p{L}\p{N} _.+:/()-]{0,89}$/u.test(text),'缺少或无法识别 '+key+'。');
    screen(text,key);
  }
  assert(typeof row.date==='string' && /^\d{4}-\d\d-\d\d$/.test(row.date)
    && !isNaN(Date.parse(row.date)) && new Date(row.date).toISOString().slice(0,10)===row.date,'日期格式应为 YYYY-MM-DD。');
  assert(row.duration_ms===null || (Number.isSafeInteger(row.duration_ms) && row.duration_ms>0),'duration_ms 必须为正整数或 null。');
}
function verify(book) {
  assert(keysMatch(book,['schema','prompt','timing','runs']) && book.schema===1 && book.timing==='wall_time','记录格式或计时方式不匹配。');
  assert(keysMatch(book.prompt,['id','file','sha256']) && book.prompt.id==='rainy-konbini-v1'
    && book.prompt.file==='benchmark/prompt.txt' && book.prompt.sha256===firstPrompt,'请勿替换基准提示词。');
  const original=read(full(book.prompt.file));
  assert(sha(original)===firstPrompt,'原始提示词已改变，不能混合比较。');
  const prompt=original.toString('utf8').trimEnd();
  screen(prompt,'提示词');
  assert(Array.isArray(book.runs) && book.runs.length>0,'没有测试记录。');
  book.runs.forEach((row,ix)=>{
    assert(keysMatch(row,['id',...metaKeys,'scene','preview','sha256','preview_sha256']),'记录存在未知字段或缺少字段。');
    metadata(row);
    const prefix=ix===0?'':'runs/'+row.id+'/';
    assert(row.id==='r'+String(ix+1).padStart(3,'0') && row.scene===prefix+'index.html' &&
      (row.preview===prefix+'preview.png' || (row.preview===null && row.preview_sha256===null)),'记录编号或路径不匹配。');
    const html=read(full(row.scene));
    if(ix===0)assert(row.sha256===firstScene,'首版场景必须保持原样。');
    assert(sha(html)===row.sha256,'场景校验失败 '+row.id);
    checkScene(html);
    if(row.preview){
      const png=read(full(row.preview));
      assert(sha(png)===row.preview_sha256,'预览图校验失败 '+row.id);
      checkPng(png);
    }
  });
  return prompt;
}
function summary(book,prompt) {
  const lines=['## 测试记录','',
    '| 编号 | 模型标识 | 推理档位 | 环境 | 总耗时 | 测试日期 | 查看 |',
    '| --- | --- | --- | --- | ---: | --- | --- |'];
  for(const run of book.runs){
    const d=run.id==='r001'?site:site+'runs/'+run.id+'/';
    const link='[体验]('+d+')'+(run.preview?' · [预览]('+run.preview+')':'');
    lines.push('| ['+run.id.toUpperCase()+']('+site+'compare/#run='+run.id+') | '+String.fromCharCode(96)+run.model+String.fromCharCode(96)+' | '+String.fromCharCode(96)+run.effort+String.fromCharCode(96)+' | '+run.runner+' | '+fmt(run.duration_ms)+' | '+run.date+' | '+link+' |');
  }
  if(book.runs.length===1)lines.push('','当前只有一条实测记录。添加第二条后，对比页会自动显示两组作品。');
  lines.push('','<details>','<summary>展开完整测试提示词（原文 '+[...prompt].length+' 字符）</summary>','',prompt,'','</details>','',
    '统一提示词版本 `'+book.prompt.id+'`，SHA-256 为 `'+book.prompt.sha256+'`。');
  return lines.join('\n');
}
function generate(book,readme,prompt) {
  const a=readme.indexOf(begin),b=readme.indexOf(end);
  assert(a>=0 && b>a,'README 缺少生成区域标记。');
  const text=readme.slice(0,a+begin.length)+'\n'+summary(book,prompt)+'\n'+readme.slice(b);
  screen(text,'README');
  return text;
}
function replace(file,data) {
  const temp=file+'.part-'+process.pid;
  writeFileSync(temp,data,{flag:'wx'});
  try{renameSync(temp,file);}finally{if(existsSync(temp))unlinkSync(temp);}
}
function add(book,readme,prompt,args) {
  const options=Object.fromEntries(['model','effort','runner','date','duration-ms'].map(key=>[key,{type:'string'}]));
  const {values:v,positionals}=parseArgs({args,options,allowPositionals:true,strict:true});
  assert(positionals.length===1,'add 后需给出一个包含 index.html 的目录。');
  const from=resolve(positionals[0]);
  assert(existsSync(from) && lstatSync(from).isDirectory(),'找不到输入目录。');
  const infoPath=join(from,'run.json');
  let info={};
  if(existsSync(infoPath)){
    info=JSON.parse(read(infoPath).toString('utf8').replace(/^\uFEFF/,''));
    assert(keysMatch(info,metaKeys),'run.json 只接受文档列出的五项。');
  }
  const model=v.model??info.model,effort=v.effort??info.effort,runner=v.runner??info.runner,date=v.date??info.date;
  const arg=v['duration-ms'];
  const duration_ms=arg===undefined?info.duration_ms:arg==='unknown'?null:/^\d+$/.test(arg)?Number(arg):NaN;
  const meta={model,effort,runner,date,duration_ms};
  metadata(meta);
  if(existsSync(join(from,'prompt.txt'))){
    const text=read(join(from,'prompt.txt')).toString('utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').replace(/\n$/,'');
    assert(text===prompt,'本次输入的提示词与基准不一致。');
  }
  const html=read(join(from,'index.html'));
  checkScene(html);
  const png=existsSync(join(from,'preview.png'))?read(join(from,'preview.png')):null;
  if(png)checkPng(png);
  const id='r'+String(book.runs.length+1).padStart(3,'0');
  const prefix='runs/'+id+'/';
  const row={id,...meta,scene:prefix+'index.html',preview:png?prefix+'preview.png':null,sha256:sha(html),preview_sha256:png?sha(png):null};
  const next={...book,runs:[...book.runs,row]};
  const nextReadme=generate(next,readme,prompt);
  const folder=full(prefix);
  assert(!existsSync(folder),'目标编号已有结果，不会覆盖。');
  if(!existsSync(full('runs')))mkdirSync(full('runs'));
  assert(lstatSync(full('runs')).isDirectory(),'runs 必须为普通目录。');
  mkdirSync(folder);
  const added=[];
  let replaced=false;
  try{
    for(const [name,contents] of [[row.scene,html],[row.preview,png]]){
      if(!name)continue;
      writeFileSync(full(name),contents,{flag:'wx'});added.push(full(name));
    }
    verify(next);
    replace(full(manifest),JSON.stringify(next,null,2)+'\n');replaced=true;
    replace(full('README.md'),nextReadme);
  } catch(e) {
    if(replaced)replace(full(manifest),JSON.stringify(book,null,2)+'\n');
    for(const file of added)unlinkSync(file);
    rmdirSync(folder);throw e;
  }
  console.log('已在本地添加 '+id+'。请复核差异和画面后再提交。');
}
try {
  const [cmd='check',...args]=process.argv.slice(2);
  const book=JSON.parse(read(full(manifest)));
  const prompt=verify(book);
  const current=read(full('README.md')).toString('utf8').replace(/\r\n/g,'\n');
  const rendered=generate(book,current,prompt);
  if(cmd==='sync')replace(full('README.md'),rendered);
  else if(cmd==='add') add(book,current,prompt,args);
  else if(cmd==='check'){
    assert(current===rendered,'README 过期，请执行 node tools/bench.mjs sync。');
    console.log('校验通过 · '+book.runs.length+' 条测试 · '+[...prompt].length+' 字符');
  } else throw new Error('可用命令为 check、sync 和 add。');
}catch(e){console.error(e.message);process.exitCode=1}
