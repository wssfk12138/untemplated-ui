'use strict';
// Index the maintained source on demand. User input is a lookup term, never a path.
const fs = require('node:fs');
const path = require('node:path');
const dir = 'references/craft-library/';
const index = new Map();
const source = file => fs.readFileSync(path.join(__dirname,'..',dir,file+'.md'),'utf8').split(/\r?\n/);
function add(file,line,key,title,content,hint) {
  const id=key.toLowerCase();
  if(index.has(id)) throw Error('发现重复条目 '+key);
  index.set(id,{key,title:title.split(/<br>|（/)[0].trim(),location:dir+file+'.md#L'+(line+1),content,hint});
}
function rows(file) {
  const lines=source(file);
  let header='';
  lines.forEach((line,i)=>{
    if(!line.startsWith('| ')) return;
    if(lines[i+1]?.startsWith('| ---')) header=line;
    const item=line.match(/^\| \*\*`([MLPTG]\d+(?:-Light|-Dark)?)` ([^*]+)/);
    if(item){
      const [,key,title]=item;
      let hint=({
        M:'先看背景和阅读层次。透明材质复核真实合成背景与实色回退。',
        L:'按对象、语境和误触后果选表达，手势保留点按路径。',
        P:'按前景角色复核每块实色底上的对比。',
        G:'只估算指定底色。用最亮和最暗实景复测。',
        T:'在目标设备试排中英、数字和最长标题。'
      })[key[0]];
      if(key==='P01'||key==='P07') hint+=' '+lines.find(s=>s.startsWith('**两处需要分色'));
      add(file,i,key,title,header+'\n'+line,hint);
    }
    const icon=line.match(/^\| \*\*([^*]+)\*\* `([^`]+)` \|/);
    if(icon) add(file,i,'icon-'+icon[2],icon[1],line,'内联 SVG 用 24×24 viewBox、currentColor 描边和圆角端点。图标按钮保留可访问名称与焦点。');
  });
}
function carriers(file) {
  const lines=source(file);
  lines.forEach((line,i)=>{
    const carrier=line.match(/^- \*\*`(K\d+)` ([^*]+)\*\*：/);
    if(carrier) add(file,i,carrier[1],carrier[2],line,'按内容关系与信息密度选择容器，避免无意义多重嵌套边框。');
  });
}
function cssSlices(file,entries,hint){
  const lines=source(file);
  for(const [key,title,marker,stop] of entries){
    const start=lines.findIndex(l=>l.includes(marker));
    if(start<0) throw Error('缺少条目 '+key);
    let end=start+1;
    while(end<lines.length && !lines[end].startsWith('```') && (!stop || !lines[end].includes(stop))) end++;
    add(file,start,key,title,'```css\n'+lines.slice(start,end).join('\n').trim()+'\n```',hint);
  }
}
function blocks(file,re,prefix,hint){
  const lines=source(file);
  for(let i=0;i<lines.length;i++){
    const match=lines[i].match(re);
    if(!match) continue;
    let end=i+1;
    while(end<lines.length && !re.test(lines[end]) && !/^## |^---\s*$/.test(lines[end])) end++;
    add(file,i,prefix+match[1],match[2],lines.slice(i,end).join('\n').trim(),hint);
  }
}
function catalog() {
  if(index.size) return index;
  rows('chromatic-and-type-systems');
  rows('surface-icon-and-control-primitives');
  carriers('surface-icon-and-control-primitives');
  blocks('surface-icon-and-control-primitives',/^- \*\*`(C-[ABC])` ([^*]+)\*\*：/,'','同行控件锁定统一高度，保留可访问角色、焦点与键盘可达。');
  cssSlices('surface-icon-and-control-primitives',[
    ['btn-base','四级按钮统一基准与真禁用护栏','/* 四级按钮统一基准','/* 1b. 液态着色玻璃主按钮'],
    ['btn-glass-tinted','液态着色玻璃主按钮','/* 1b. 液态着色玻璃主按钮','/* 2. 次级浅底按钮'],
    ['filter-chip','Apple HIG 可切换筛选芯片','/* 3b. Apple HIG 可切换筛选芯片','/* 4. L1 纯图标幽灵按钮'],
  ],'检查未选中静息边界、文字对比度及减少透明/动态回退。');
  blocks('app-layout-and-ia-archetypes',/^### (\d+)\. (.+)/,'ia-','应用重排先检查去重四红线，局部修补只检查受影响的部分。');
  blocks('app-layout-and-ia-archetypes',/^### (A\d+) · (.+)/,'','按目标平台、输入方式和真实内容试排，窄视口验证折叠或单手路径。');
  blocks('motion-and-gesture-recipes',/^### 配方 (\d+) · (.+)/,'motion-','按宿主调整时间。测打断、取消与减少动态。');
  blocks('micro-accelerators-and-details',/^(\d+)\. \*\*(.+?)\*\*/,'detail-','示例尺寸按实际视口与输入设备校正。');
  blocks('bespoke-domain-instruments',/^## 器物 (\d+) · (.+)/,'layout-','按数据关系借结构。已有工作流优先，确认对象、操作与返回。');
  return index;
}
function lookup(command,term){
  const records=catalog();
  const q=String(term??'').trim().toLowerCase();
  if(!q) throw Error('请输入名称、关键词或编号。');
  if(command==='--read'){
    const hit=records.get(q);
    if(!hit) throw Error('无此条目。使用 --find 关键词查编号。');
    return [hit.location,hit.hint,hit.content].join('\n');
  }
  const termMatches = (hay, t) => t === '侧边栏' ? (hay.includes('侧边栏') || hay.includes('侧栏')) : hay.includes(t);
  const terms=q.split(/\s+/).filter(Boolean);
  let hits=[...records.values()].filter(r=>{
    const hay=(r.key+' '+r.title+' '+r.content).toLowerCase();
    return terms.every(t=>termMatches(hay,t));
  });
  let rank=r=>{
    if(r.key.toLowerCase()===q) return 0;
    const head=(r.key+' '+r.title).toLowerCase();
    return terms.every(t=>termMatches(head,t))?1:2;
  };
  if (terms.length===1 && /^[\u4e00-\u9fff]{4,}$/.test(q) && (!hits.length || hits.every(r=>rank(r)===2))) {
    const sub=[];
    for (let i=0;i<q.length-1;i+=2) sub.push(q.slice(i,i+2));
    if (q.length%2===1) sub.push(q.slice(-2));
    const subRank=r=>{
      const head=(r.key+' '+r.title).toLowerCase();
      return sub.every(t=>termMatches(head,t))?1:2;
    };
    const subHits=[...records.values()].filter(r=>{
      const hay=(r.key+' '+r.title+' '+r.content).toLowerCase();
      return sub.every(t=>termMatches(hay,t));
    });
    const headSubHits=subHits.filter(r=>subRank(r)===1);
    if (headSubHits.length) {
      hits=subHits;
      rank=subRank;
    } else if (!hits.length && subHits.length) {
      hits=subHits;
      rank=subRank;
    }
  }
  hits.sort((a,b)=>rank(a)-rank(b));
  if(!hits.length) return '未命中。可换用动作或对象关键词，也可保留已有组件。';
  const rows=hits.slice(0,8).map(r=>r.key+' · '+r.title+(rank(r)===2?'（仅正文提及）':'')+' · '+r.location);
  if(rank(hits[0])===2) rows.unshift('题名未命中，仅供查词。没有合适的关系时沿用原组件或另做。');
  return rows.join('\n')+'\n共 '+hits.length+' 项'+(hits.length>8?'，仅列前 8 项，可缩小关键词':'')+'。用 --read 编号 取正文。';
}
module.exports={lookup,catalog};
