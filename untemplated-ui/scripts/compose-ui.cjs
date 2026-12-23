#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const kit = require('../assets/ui-parts/parts.js');

function run(args) {
  if (['--studies','--study','--take','--offline'].includes(args[0])) {
    return require('./studies.cjs').run(args);
  }
  if (['--find','--read'].includes(args[0])) {
    const rest = args.slice(1);
    if (!rest.length || rest.some(a => a.startsWith('--'))) {
      throw Error(args[0] === '--find' ? '用法：node scripts/compose-ui.cjs --find 关键词 [更多关键词]' : '用法：node scripts/compose-ui.cjs --read 编号');
    }
    if (args[0] === '--read' && rest.length !== 1) throw Error('--read 一次只读取一个条目编号。');
    console.log(require('./materials.cjs').lookup(args[0], rest.join(' ')));
    return;
  }
  if (args.length === 1 && args[0] === '--list') {
    for (const [id,r] of Object.entries(kit.recipes)) {
      const g=kit.guide[id];
      console.log([id,g.relation,r.title,g.input,r.actions.join('/'),r.surfaces.join('/')].join(' · '));
    }
    console.log('整例用 --describe 名称 或 --assess 关系。单件用 --find 关键词 和 --read 编号。无匹配可不套样例。');
    return;
  }
  if (args.length===2 && args[0]==='--describe') {
    const view=args[1];
    if(!Object.hasOwn(kit.guide,view)) throw Error('未知载体，请用 --list。');
    const r=kit.recipes[view],g=kit.guide[view];
    console.log(r.title+' · '+r.purpose+'\n'+g.input+'。'+g.limit);
    console.log('动作 '+r.actions.join('/')+'，表面 '+r.surfaces.join('/')+'，主题 day/night，默认 '+r.tone+'。');
    if(view==='tide') {
      console.log('--data 本地.json 例如 '+JSON.stringify({title:'室温',unit:'°C',times:[480,530,600],values:[19.2,null,22.5]}));
      console.log('可用 first 与 interval 代替 times，默认起点 0、间隔 60 分钟。两列用 series 数组代替 values，每列含 name 和等长的 values。');
    }
    console.log('预览 assets/ui-parts/index.html#'+view+'，加 --part '+(view==='queue'?'view':'action')+' 可单取逻辑。');
    console.log('node scripts/compose-ui.cjs --view '+view+' --output '+view+'.html');
    return;
  }
  if (!args.length || args.includes('--help')) {
    console.log('node scripts/compose-ui.cjs --studies [关键词] | --study 名称 | --take 名称 --output 新目录 | --offline glass|shelf --output 新文件.html');
    console.log('node scripts/compose-ui.cjs --list | --find 关键词 [更多词] | --read 编号 | --describe plate | --assess form [--surface lens] [--action step]\nnode scripts/compose-ui.cjs --view plate [--action pick] [--surface ink] [--tone day] [--fragment | --part css|view|action|gesture|model] [--data readings.json] [--output file.html]');
    return;
  }
  if (args.includes('--find') || args.includes('--read')) throw Error('--find 与 --read 请单独使用。');
  const opt = Object.create(null);
  for(let i=0;i<args.length;i++){
    const key=args[i].slice(2);
    if (!args[i].startsWith('--') || !['view','action','surface','tone','output','fragment','part','describe','assess','data'].includes(key) || Object.hasOwn(opt,key)) throw Error('未知或重复参数 '+args[i]);
    if(key==='fragment') opt.fragment=true;
    else {
      const value=args[++i];
      if(!value||value.startsWith('--')) throw Error('缺少参数值 '+key);
      opt[key]=value;
    }
  }
  if ('describe' in opt) throw Error('--describe 单独使用。');
  if ('assess' in opt) {
    if (Object.keys(opt).some(k=>!['assess','surface','action'].includes(k))) throw Error('--assess 只搭配 --surface 和 --action。');
    const proposal=kit.assess({...opt,relation:opt.assess});
    console.log([proposal.status,proposal.reason,proposal.next].join('　'));
    return;
  }
  if (opt.data) {
    if (opt.view!=='tide'||opt.part) throw Error('--data 仅搭配 --view tide 导出页面或片段。');
    const content=fs.readFileSync(opt.data,'utf8');
    try { opt.data=JSON.parse(content.replace(/^\uFEFF/,'')); }
    catch { throw Error('无效 JSON，请检查读数文件。'); }
  }
  if (!opt.view) throw Error('请先用 --view 选择一个载体，--list 查看搭配。');
  if (opt.fragment && opt.part) throw Error('--fragment 与 --part 请选择一种。');
  const result=opt.part ? kit.part(opt) : kit.compose(opt,opt.fragment);
  if(opt.output) fs.writeFileSync(opt.output,result,{encoding:'utf8',flag:'wx'});
  else process.stdout.write(result);
}
try { run(process.argv.slice(2)); }
catch(err) { console.error(err.message); process.exitCode=1; }
