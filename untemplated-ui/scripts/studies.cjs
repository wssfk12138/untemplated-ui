#!/usr/bin/env node
'use strict';
// Node built-ins only. Copy complete groups so attribution stays with the files.
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const root=path.join(__dirname,'../assets/studies');
const catalog=require(path.join(root,'catalog.js'));
const groups=new Map(catalog.map(item=>[item.id,item]));
const mime={'.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.ogg':'audio/ogg'};
const binary=new Set(['.jpg','.png','.woff2','.ogg']);
const help='--studies [关键词] | --study 名称 | --take 名称 --output 新目录 | --offline glass|shelf --output 新文件.html [--scene coast|amber|leaf] [--finish clear|mist|solid]';

function file(rel) {
  if (!/^[a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*$/.test(rel) || rel.split('/').includes('..')) throw Error('非法素材路径');
  const data=fs.readFileSync(path.join(root,rel));
  const bytes=binary.has(path.extname(rel))?data:Buffer.from(data.toString('utf8').replace(/\r\n/g,'\n'));
  if(rel.startsWith('kits/')) {
    const [,id,filename]=rel.split('/');
    const record=groups.get(id)?.files.find(f=>f.file===filename);
    if(!record || createHash('sha256').update(bytes).digest('hex')!==record.sha256) throw Error('素材清单或校验不符 '+rel);
  }
  return bytes;
}
const text=rel=>file(rel).toString('utf8');
function data(rel) {
  const type=mime[path.extname(rel)];
  if(!type) throw Error('未知媒体格式 '+rel);
  return 'data:'+type+';base64,'+file(rel).toString('base64');
}
function get(id) {
  if(!groups.has(id)) throw Error('未收录此素材，用 --studies 查看当前选材。');
  return groups.get(id);
}
function describe(item) {
  const {id,kind,name,title,mode,use,limit,source,license,files}=item;
  return [id+' · '+kind+' · '+name+' · '+title+' · '+mode,use,limit,license,source,
    files.map(f=>f.file).join('  ')].filter(Boolean).join('\n');
}
function credits(ids) {
  const blocks=['各项单独适用其随附许可。文本使用 UTF-8 和 LF，去除行末空白。脚本可能移除外部调试映射引用。\n演示组合、AI 生成图像和第三方素材分别处理。第三方许可不扩展到整包。'];
  for(const id of ids) {
    const item=get(id);
    blocks.push(describe(item));
    for(const record of item.files) {
      if(!/\.txt$/i.test(record.file) || record.file.endsWith('.html.txt')) continue;
      blocks.push('['+id+'/'+record.file+']\n'+text('kits/'+id+'/'+record.file).trim());
    }
  }
  return blocks.join('\n\n')+'\n';
}
function take(item,dest) {
  const assets=item.files.map(f=>[f.file,file('kits/'+item.id+'/'+f.file)]);
  if(item.id==='lenses') {
    const demo=text('glass.html').replace(/<details>[\s\S]*?<\/details>/,'').replaceAll('kits/lenses/','');
    assets.push(['glass.html',demo],['glass.css',text('glass.css')],['glass.js',text('glass.js')],['CREDITS.txt',credits(['lenses'])]);
    // Expose the originals without adding another set of bitmaps to the skill.
    for (const name of ['coast','amber','leaf']) {
      const encoded=assets.find(([f])=>f===name+'.js')[1].toString().match(/base64,([A-Za-z0-9+/=]+)"/);
      if(!encoded) throw Error('未找到底景 '+name);
      assets.push([name+'.png',Buffer.from(encoded[1],'base64')]);
    }
  }
  fs.mkdirSync(dest);
  for(const [name,content] of assets) fs.writeFileSync(path.join(dest,name),content,{flag:'wx'});
  fs.writeFileSync(path.join(dest,'study.json'),JSON.stringify(item,null,2)+'\n',{flag:'wx'});
}
function offline(view,scene,finish) {
  if(!['glass','shelf'].includes(view)) throw Error('选择 glass 或 shelf');
  if(view!=='glass' && (scene || finish)) throw Error('场景和表面只适用于 glass');
  scene=scene??'coast';finish=finish??'clear';
  if(!['coast','amber','leaf'].includes(scene)||!['clear','mist','solid'].includes(finish)) throw Error('未知场景或表面');
  const used=new Set();
  const read=rel=>{
    if(rel.startsWith('kits/')) used.add(rel.split('/')[1]);
    return rel;
  };
  let html=text(view==='glass'?'glass.html':'index.html');
  if(view==='glass') html=html.replace('<body>','<body data-scene="'+scene+'" data-finish="'+finish+'">');
  // Process only the original markup, never run subsequent regexes on executable code.
  const tags=/<script src="([^"]+)"><\/script>|<link rel="stylesheet" href="([^"]+)">|src="([^"]+)"/g;
  html=html.replace(tags,(_,script,style,media)=>{
    if(script) return '<script>'+text(read(script)).replace(/<\/script/gi,'<\\/script')+'</script>';
    if(style) {
      const css=text(read(style)).replace(/url\("(kits\/[^"]+)"\)/g,(_,ref)=>'url("'+data(read(ref))+'")');
      return '<style>'+css+'</style>';
    }
    return 'src="'+data(read(media))+'"';
  });
  const safe=credits(used).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  return html.replace('<footer><a href="CREDITS.txt">来源、改动与许可</a></footer>',
    ()=>'<details><summary>来源、改动与许可</summary><pre>'+safe+'</pre></details>');
}
function run(args) {
  const [mode,id,...rest]=args;
  if(mode==='--studies' && !rest.length) {
    const found=catalog.filter(x=>[x.id,x.title,x.name,x.kind,x.use,x.mode].join(' ').toLowerCase().includes((id||'').toLowerCase()));
    if(!found.length) throw Error('未命中。可继续用 --find 搜内部方法，或沿用宿主组件。');
    console.log(found.map(x=>[x.id,x.kind,x.title,x.name,x.mode].join(' · ')).join('\n'));return;
  }
  if(mode==='--study' && !rest.length) {console.log(describe(get(id)));return;}
  if(!['--take','--offline'].includes(mode) || rest.length%2) throw Error(help);
  const opts=new Map();
  for(let i=0;i<rest.length;i+=2) {
    const key=rest[i];
    if(!['--output','--finish','--scene'].includes(key)||opts.has(key)||!rest[i+1]||rest[i+1].startsWith('--')) throw Error(help);
    opts.set(key,rest[i+1]);
  }
  const dest=opts.get('--output');
  if(!dest) throw Error(help);
  if(mode==='--take') {
    if(opts.size!==1) throw Error(help);
    take(get(id),dest);
  } else {
    if(!/\.html?$/i.test(dest)) throw Error('独立预览请使用 .html 文件名');
    fs.writeFileSync(dest,offline(id,opts.get('--scene'),opts.get('--finish')),{flag:'wx'});
  }
  console.log('已导出 '+dest);
}
module.exports={run,credits};
if(require.main===module) {
  try {run(process.argv.slice(2));}catch(error){console.error(error.message);process.exitCode=1;}
}
