/* Original offline examples. No fonts, libraries, or network required.
   The gallery and exporter use the same registry and assembly function. */
(function (host) {
  'use strict';

  // The first item in each list is the default. Links are by semantic role, not page type.
  const recipes = {
    plate: {
      title: '植物图版', purpose: '看轮廓、比纹理，阅读与插图互相解释',
      actions: ['pick','step'], surfaces: ['ink','matte'], tone: 'day',
      reason: '三件独立标本没有连续量。用具名选择或逐件翻看，保持图注与纸面稳定。'
    },
    tide: {
      title: '潮位读数', purpose: '沿共同刻度找时点，读数和游标同步',
      actions: ['scrub','step'], surfaces: ['matte','ink'], tone: 'night',
      reason: '连续时间使用定位或步进。九个并排按钮会挤压读数，透明纹理会干扰刻度。'
    },
    coast: {
      title: '海岸取景', purpose: '让图像做主体，在画面上就近切换光线',
      actions: ['step','pick','scrub'], surfaces: ['lens','matte'], tone: 'day',
      reason: '连续光线可比较，也能分档直达。仅工具浮在图像上，保留实色选项。'
    },
    queue: {
      title: '打样清单', purpose: '按编号连续校对，保留查找条件和撤销路径',
      actions: ['filter'], surfaces: ['matte','ink'], tone: 'day',
      reason: '记录同时受编号与进度约束。保留文字和就近操作，避免在明细上叠加透镜。'
    }
  };
  // A recommendation can be partial. Only select() decides which demos can actually be exported.
  const guide={
    plate:{relation:'form',input:'少量有轮廓、名称、说明的对象',limit:'替换插图和图注；单一对象可去掉翻页。'},
    tide:{relation:'time',input:'一至两列同单位读数，按分钟递增，null 代表缺测',limit:'仅绘制观测值。不同单位、时间精度不足或要求精确放大时另做坐标轴。'},
    coast:{relation:'scene',input:'同一幅图像的多个状态',limit:'CSS 近似。真实折射查 liquid-glass-ui-samples.md。'},
    queue:{relation:'state',input:'有稳定编号、状态和可逆操作的记录',limit:'仅单步撤销；真实数据需接权限与持久化。'}
  };
  function assess({relation,action,surface,background,contrast,fallback,longRead}={}) {
    const view=Object.keys(guide).find(k=>guide[k].relation===relation);
    const answer=(status,reason,next)=>({status,view:view||null,reason,next});
    if(!view) return answer('不建议','现成示例没有表达这类关系的结构。','保留原组件或另做构图，只借必要部件。');
    const recipe=recipes[view];
    if(action!==undefined && !recipe.actions.includes(action))
      return answer('禁止','该动作无法用当前样例维护对象与状态。','改用 '+recipe.actions.join(' / ')+'，或另行实现。');
    const plain=recipe.surfaces.find(s=>s!=='lens');
    if(surface==='lens'){
      if(fallback===false||contrast===false)
        return answer('禁止','没有可读的回退，或已知对比不足。','先恢复 '+plain+' 并验证文字和操作。');
      if(background==='solid'||longRead===true)
        return answer('不建议','无底纹或主要区域需久看。','观察区用 '+plain+'，有独立图像背景时再试局部浮控。');
      if(!recipe.surfaces.includes(surface))
        return answer('有条件','只借独立浮控。当前数据或正文层没有玻璃实现。','保留 '+plain+'，按真实背景单独适配浮层和实色回退。');
      if(!(background==='image' && contrast===true && fallback===true))
        return answer('有条件','先核对背景、合成对比和实色回退。','未核实前用 '+plain+'。');
    }
    if(surface!==undefined && !recipe.surfaces.includes(surface))
      return answer('不建议',recipe.reason,'现有实现可选 '+recipe.surfaces.join(' / ')+'。');
    const paint=surface??plain;
    return answer('允许',guide[view].input,'node scripts/compose-ui.cjs --view '+view+' --action '+(action??recipe.actions[0])+' --surface '+paint);
  }

  const labels = {
    pick:'具名直达', step:'前后步进', scrub:'滑动定位', filter:'查找与筛选',
    ink:'纸面细线', matte:'实色分层', lens:'浮动玻璃', day:'明亮', night:'深色'
  };
  function select(options = {}) {
    const {view='plate'} = options;
    if (!Object.hasOwn(recipes,view)) throw Error('载体可选 '+Object.keys(recipes).join(' / '));
    const r=recipes[view];
    const {action=r.actions[0],surface=r.surfaces[0],tone=r.tone}=options;
    for (const [key, choices, value] of [['动作',r.actions,action],['表面',r.surfaces,surface],['明暗',['day','night'],tone]]) {
      if (!choices.includes(value)) throw Error(r.title+'的'+key+'可选 '+choices.join(' / ')+'。'+r.reason);
    }
    if (options.data!==undefined && view!=='tide') throw Error('仅 tide 接受读数数据。其它场景按业务修改视图。');
    return {view,action,surface,tone};
  }

  const base = `
.up{container-type:inline-size;font:16px/1.5 system-ui,"Microsoft YaHei",sans-serif;color:var(--fg);background:var(--bg);font-variant-numeric:tabular-nums;isolation:isolate}
.up,.up *{box-sizing:border-box}
.up[data-tone=day]{color-scheme:light;--bg:#faf8f0;--fg:#172e30;--muted:#485f60;--rule:#bfcbc5;--key:#086559;--on:#fff;--panel:#e5ede7;--signal:#a44225}
.up[data-tone=night]{color-scheme:dark;--bg:#12242a;--fg:#f1f5f0;--muted:#b5ccc9;--rule:#48615f;--key:#93ebcf;--on:#0c2c2b;--panel:#213a40;--signal:#ffb988}
.up[data-surface=ink]{--radius:3px;--tray:var(--bg)}
.up[data-surface=matte]{--radius:12px;--tray:var(--panel)}
.up :is(h2,h3,p,figure){margin:0}
.up button,.up input{font:inherit;color:inherit;accent-color:var(--key)}
.up button{border:1px solid transparent;background:transparent;border-radius:var(--radius);font-size:1rem;min-width:48px;min-height:48px;padding:0 .7em;cursor:pointer;font-weight:600;touch-action:manipulation;transition:background-color 120ms,color 120ms,box-shadow 120ms}
.up button[aria-pressed=true],.up button.up-primary{color:var(--on);background:var(--key)}
.up button[aria-pressed=true]::after{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:currentColor;vertical-align:.15em;margin-left:6px}
.up button:disabled,.up button[aria-disabled=true]{opacity:.47;cursor:default}
.up :focus-visible{outline:3px solid var(--signal);outline-offset:2px;box-shadow:0 0 0 2px var(--bg)}
.up button:enabled:not([aria-disabled=true]):active{box-shadow:inset 0 0 0 2px currentColor;background:var(--fg);color:var(--bg)}
@media(hover:hover){.up button:enabled:not([aria-disabled=true]):hover{border-color:currentColor}}
.up .up-frame{padding:clamp(16px,4cqw,48px);max-width:1160px;margin:auto}
.up .up-meta{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;color:var(--muted);font-size:.875rem}
.up .up-actions{display:flex;align-items:center;gap:6px;background:var(--tray);padding:6px;border-radius:calc(var(--radius) + 5px)}
.up[data-surface=ink] .up-actions{border-block:1px solid var(--rule);border-radius:0;padding:8px 0}
.up .up-actions button{flex:1;padding-inline:4px}
.up .up-actions button[data-delta]{flex:0 0 48px;display:grid;place-items:center;border-color:var(--rule)}
.up .up-position{flex:1;text-align:center;font-size:1rem;font-weight:600}
.up .up-actions input{width:100%;min-width:54px;min-height:48px;margin:0 6px;cursor:pointer;touch-action:pan-y pinch-zoom}
.up .up-stage{touch-action:pan-y pinch-zoom;user-select:none;overflow:hidden;position:relative}
.up .up-picture{transition:transform 170ms cubic-bezier(.2,.72,.3,1)}
.up .up-picture svg{display:block;width:100%;height:100%}
.up[data-drag] .up-picture{transition:none}
.up .up-muted{color:var(--muted);font-size:.875rem}
.up [hidden]{display:none!important}
@media(prefers-reduced-motion:reduce){.up *{transition:none!important;animation:none!important}}
@media(forced-colors:active){.up button{border:1px solid ButtonText}.up button[aria-pressed=true]{outline:2px solid Highlight}.up :focus-visible{outline-color:Highlight}}
`;

  // Selected action supplies the same small interface to each visual.
  function step(root, names, set) {
    const bar=root.querySelector('.up-actions');
    const arrow=(n,title)=>`<button type="button" data-delta="${n}" aria-label="${title}" title="${title}"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><path d="M${n<0?'15 5l-7 7 7 7':'9 5l7 7-7 7'}" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    bar.innerHTML=arrow(-1,'上一项')+'<span class="up-position"></span>'+arrow(1,'下一项');
    let pos;
    for (const b of bar.querySelectorAll('button')) b.onclick=()=>{
      const next=pos+Number(b.dataset.delta);
      if(next>=0 && next<names.length) set(next);
    };
    return i=>{
      pos=i;
      bar.firstElementChild.setAttribute('aria-disabled',i===0);
      bar.lastElementChild.setAttribute('aria-disabled',i===names.length-1);
      bar.querySelector('.up-position').textContent=names[i]+'　'+(i+1)+' / '+names.length;
    };
  }
  function scrub(root, names, set, arrows=step) {
    const bar=root.querySelector('.up-actions');
    const update=arrows(root,names,set);
    const scale=document.createElement('input');
    scale.type='range'; scale.min=0; scale.max=names.length-1;
    scale.setAttribute('aria-label',bar.getAttribute('aria-label'));
    bar.querySelector('.up-position').hidden=true;
    bar.insertBefore(scale,bar.lastElementChild);
    scale.disabled=names.length<2;
    scale.oninput=()=>set(scale.valueAsNumber);
    return i=>{update(i);scale.value=i;scale.setAttribute('aria-valuetext',names[i]);};
  }
  function pick(root,names,set) {
    const bar=root.querySelector('.up-actions');
    bar.replaceChildren();
    const buttons=names.map((name,i)=>{
      const b=document.createElement('button');
      b.textContent=name;b.type='button';b.onclick=()=>set(i);
      bar.append(b);return b;
    });
    return i=>buttons.forEach((b,n)=>b.setAttribute('aria-pressed',i===n));
  }

  // Gestures are an optional parallel path. Commit decisions belong to one pointer.
  function connect(root, view, action, arrows, initial, model) {
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const uid='up'+document.querySelectorAll('.up').length+'-'+Math.random().toString(36).slice(2,9);
    const {names,draw,start=0,locate=false,onBlur,positions,empty}=view(root,uid,model);
    if(empty) return;
    const stage=root.querySelector('.up-stage'), pic=root.querySelector('.up-picture');
    const sync=action(root,names,set,arrows);
    const last=names.length-1;
    let i=-1, drag=null;
    function reset() {
      drag=null;delete root.dataset.drag;
      pic.style.transform='';pic.style.opacity='';
    }
    function set(next) {
      if (drag) { reset(); i=-1; }
      if (!Number.isInteger(next)||next<0||next>last||i===next) return;
      i=next;root.dataset.index=i;sync(i);draw(i);
    }
    set(Number.isInteger(initial) && initial>=0 && initial<=last ? initial : start);
    const range=root.querySelector('.up-actions input[type=range]');
    let held;
    if(range){
      range.addEventListener('pointerdown',e=>{
        if(e.isPrimary&&e.button===0) held={id:e.pointerId,original:i};
      });
      const release=e=>{
        if(!held || e.pointerId!==held.id) return;
        if(e.type!=='pointerup') set(held.original);
        held=null;
      };
      for(const type of ['pointerup','pointercancel','lostpointercapture']) range.addEventListener(type,release);
    }
    function nearest(x) {
      const box=stage.getBoundingClientRect();
      const ratio=(x-box.left)/box.width;
      if (!positions) return Math.max(0,Math.min(last,Math.round(last*ratio)));
      let low=0,high=last;
      while(low<high){
        const mid=low+Math.floor((high-low)/2);
        if(ratio<(positions[mid]+positions[mid+1])/2) high=mid;
        else low=mid+1;
      }
      return low;
    }
    stage.addEventListener('pointerdown',e=>{
      if (!e.isPrimary||e.button!==0||drag||held||e.target.closest('button,input,a,select,textarea,[contenteditable]')) return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,locked:false,original:i};
      if (locate) stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove',e=>{
      if (!drag||drag.id!==e.pointerId) return;
      const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
      if (!drag.locked) {
        if (Math.max(Math.abs(dx),Math.abs(dy))<8) return;
        if (Math.abs(dx)<1.25*Math.abs(dy)) return reset();
        drag.locked=true; stage.setPointerCapture(e.pointerId);
        root.dataset.drag='';
      }
      if (locate) {
        const preview=nearest(e.clientX);
        sync(preview);
        draw(preview);
        return;
      }
      const edge=(i===0&&dx>0)||(i===last&&dx<0);
      if (!reduce.matches) pic.style.transform='translateX('+Math.sign(dx)*Math.min(Math.abs(dx)*(edge ? .18 : .75),stage.clientWidth*.26)+'px)';
      pic.style.opacity=edge?'.8':'.92';
    });
    function end(e) {
      // Implicit capture can transfer from an SVG child to the stage on axis lock.
      if (e.type==='lostpointercapture' && e.target!==stage) return;
      if (!drag||e.pointerId!==drag.id) return;
      const dx=e.clientX-drag.x;
      if (locate) {
        const next=e.type==='pointerup' ? nearest(e.clientX) : drag.original;
        reset();
        i=-1;
        set(next);
        return;
      }
      const change=e.type==='pointerup'&&drag.locked&&Math.abs(dx)>=Math.min(90,stage.clientWidth*.18);
      reset();
      if (change) set(i-Math.sign(dx));
    }
    for (const type of ['pointerup','pointercancel','lostpointercapture']) stage.addEventListener(type,end);
    stage.addEventListener('pointerleave',()=>{if (drag&&!drag.locked) reset();});
    const lost=e=>{
      if(held){ set(held.original);held=null; }
      onBlur?.(e);
      if (drag && locate) end({pointerId:drag.id,type:'blur'});
      else reset();
    };
    window.addEventListener('blur',lost);
    root.addEventListener('keydown',e=>{
      if (e.target.matches('input,textarea,select,[contenteditable]')||e.altKey||e.ctrlKey||e.metaKey) return;
      if (e.key==='ArrowLeft'||e.key==='ArrowRight') {
        e.preventDefault();set(i+(e.key==='ArrowLeft'?-1:1));
      }
    });
    return ()=>window.removeEventListener('blur',lost);
  }

  const plateCSS=`
.up[data-view=plate] .up-frame{display:grid;grid-template-columns:minmax(0,1.26fr) minmax(0,1fr);align-items:center;gap:clamp(22px,5cqw,72px)}
.up[data-view=plate] .up-stage{background:var(--panel);border-radius:var(--radius)}
.up[data-view=plate] .up-picture{aspect-ratio:1.1}
.up[data-view=plate] figcaption{padding:0 1.25rem 1.1rem;color:var(--muted);font-size:.875rem;text-align:right}
.up[data-view=plate] h2{font-family:"Songti SC",SimSun,serif;font-size:clamp(2.2rem,6cqw,4.5rem);line-height:1.25;font-weight:600;margin:clamp(14px,2.5cqw,30px) 0 4px;letter-spacing:.06em}
.up .up-latin{font:italic 1.2rem/1.4 Georgia,serif;color:var(--signal)}
.up .up-note{max-width:25em;line-height:1.9;margin:1.2rem 0 1.75rem;min-height:5.7em;text-wrap:pretty}
.up[data-view=plate] .up-meta{padding-bottom:.8rem;border-bottom:1px solid var(--rule)}
@container (width<660px){
 .up[data-view=plate] .up-frame{grid-template-columns:minmax(0,1fr);gap:18px}
 .up[data-view=plate] .up-picture{height:clamp(186px,61cqw,290px);width:100%}
 .up[data-view=plate] figcaption{padding:0 12px 10px}
 .up .up-note{min-height:auto;margin:.8rem 0 1.1rem}
}`;
  function plate(root,id) {
    const leaves=[
      ['银杏','Ginkgo biloba','扇形叶','从叶柄顶端向外看，细脉一分为二，反复分叉。叶缘像折扇一样起伏，中间常有一道浅裂。','#eab53c','#885716'],
      ['枫香','Liquidambar formosana','掌状叶','沿着三条主脉寻找叶尖。两侧的裂片向外伸展，叶缘细密的锯齿在逆光下尤其清楚。','#db6836','#712f24'],
      ['荷花','Nelumbo nucifera','盾状叶','叶柄接近叶面中央，主脉从接点向四周放射。叶缘略微起伏，水珠容易在叶面滚动。','#779962','#244f42']
    ];
    root.innerHTML=`<div class="up-frame"><figure class="up-stage"><div class="up-picture" aria-hidden="true"></div><figcaption></figcaption></figure>
      <div><div class="up-meta"><b>叶形观察手册</b><span>植物图版</span></div>
      <div aria-live="polite" aria-atomic="true"><h2></h2><p class="up-latin" lang="la"></p><p class="up-note"></p></div>
      <div class="up-actions" role="group" aria-label="选择植物"></div></div></div>`;
    const find=s=>root.querySelector(s);
    const d2r=Math.PI/180;
    const polar=(a,r)=>[Math.sin(a*d2r)*r,-Math.cos(a*d2r)*r].map(x=>x.toFixed(2)).join(' ');
    function draw(i) {
      const [name,latin,form,note,c,d]=leaves[i];
      const fan=i===0, maple=i===1;
      const span=fan?79:maple?117:180;
      const outline=[],veins=[];
      for(let a=-span;a<=span;a+=1) {
        const b=Math.abs(a);
        let r=fan?242-41*Math.exp(-b/3)-.36*b+6*Math.sin(a*.38)+3*Math.sin(a*.91):
          maple?108+145*Math.exp(-b/20)+99*Math.exp(-Math.abs(b-65)/18)-.39*b+3*(a%3):
          148+6*Math.sin(a*.21)+7*Math.sin(a*.07);
        outline.push(polar(a,r));
        if(fan && a%2===0) {
          const split=82+60*(1+Math.cos(a*2))*.5;
          veins.push(`M0 0 Q${polar(a*.92,r*.51)} ${polar(a,r)} M${polar(a,split)} L${polar(a+1,r-3)}`);
        }
        if(!fan && (maple?[0,65,-65].includes(a):a%15===0)){
          veins.push(`M0 0 L${polar(a,r)}`);
          for (let t=16;t<r-10;t+=12) for(const sign of [-1,1]){
            veins.push(`M${polar(a,t)} Q${polar(a+8*sign,t+14)} ${polar(a+sign*(maple?26:9),t+(maple?45:22))}`);
          }
        }
      }
      const path=(i===2?'M':'M0 0 L')+outline.join(' L')+' Z';
      find('.up-picture').innerHTML=`<svg viewBox="0 0 480 410" fill="none">
      <defs>
        <linearGradient id="${id}v" x2=".8" y2="1"><stop stop-color="${c}"/><stop offset=".48" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>
        <clipPath id="${id}p"><path d="${path}"/></clipPath>
      </defs>
      <g opacity=".35" stroke="var(--muted)" stroke-width=".8"><path d="M20 34V20h14M460 34V20h-14M20 376v14h14M460 376v14h-14"/><circle cx="240" cy="202" r="166" stroke-dasharray="2 7"/></g>
      <g transform="translate(${fan?232:240} ${i===2?186:275}) rotate(${fan?-9:maple?13:-14})">
      <path d="M0 0 Q-5 75 42 ${i===2?210:115}" stroke="${d}" stroke-width="5" stroke-linecap="round"/>
      <path d="${path}" fill="url(#${id}v)" stroke="${d}" stroke-width="1.4"/>
      <g clip-path="url(#${id}p)"><path d="${veins.join(' ')}" stroke="${d}" stroke-width="${fan ? .8 : 1.25}" opacity=".68"/>
      <path d="${veins.join(' ')}" transform="translate(1.3 -1)" stroke="#fff2ad" opacity=".48" stroke-width=".9"/></g>
      </g></svg>`;
      find('figcaption').textContent='图 0'+(i+1)+'　'+form;
      find('h2').textContent=name;find('.up-latin').textContent=latin;find('.up-note').textContent=note;
    }
    return {names:leaves.map(l=>l[0]),draw};
  }

  // Minutes are ordered numeric coordinates, not category indices. Keep gaps explicit.
  function seriesModel(input) {
    const demo = input === undefined;
    const data = demo ? {
      title:'南岬港 · 潮位', unit:'米', interval:180, decimals:2,
      values:[.82,1.46,2.58,2.27,1.14,.53,1.22,2.17,2.68]
    } : input;
    const check=(ok,reason)=>{ if(!ok) throw Error(reason); };
    const text=x=>typeof x==='string' && x.trim().length>0;
    check(data && typeof data==='object' && !Array.isArray(data),'读数需要一个 JSON 对象。');
    const {title,unit,interval=60,first=0,decimals}=data;
    check(text(title)&&text(unit),'请提供标题 title 和共用单位 unit。');
    check(Object.keys(data).every(k=>['title','unit','values','series','first','interval','times','decimals'].includes(k)),
      '未知数据字段。用 --describe tide 查看格式。');
    check((data.values===undefined)!==(data.series===undefined),'请提供 values 或 series 其中一项。');
    const series=data.series===undefined ? [{name:title,values:data.values}] : data.series;
    check(Array.isArray(series) && series.length>=1 && series.length<=2,'共用刻度支持一至两列同单位读数。');
    const count=series[0]?.values?.length;
    for(const row of series){
      check(row && text(row.name) && Array.isArray(row.values) && row.values.length===count,'每列需要名称和等长 values。');
      check(Object.keys(row).every(k=>['name','values'].includes(k)),'每列仅接受 name 和 values，请先统一单位。');
      for(const v of row.values) check(v===null||Number.isFinite(v),'读数只接受有限数字或 null，不能隐式转换空值。');
    }
    check(series.length===1 || series[0].name.trim()!==series[1].name.trim(),'两列名称应能区分。');
    check(data.times===undefined || (data.interval===undefined && data.first===undefined),'显式 times 与 first、interval 不能混用。');
    check(Number.isSafeInteger(first)&&first>=0&&Number.isSafeInteger(interval)&&interval>0,'first 应为非负整数，interval 应为正整数，单位为分钟。');
    check(decimals===undefined || (Number.isInteger(decimals)&&decimals>=0&&decimals<=12),'decimals 为 0 到 12 的整数。');
    const times=data.times??Array.from({length:count},(_,i)=>first+interval*i);
    check(data.times!==null && Array.isArray(times)&&times.length===count,'times 的长度须与每列读数相同。');
    for(let i=0;i<count;i++) check(Number.isSafeInteger(times[i])&&times[i]>=0&&(!i||times[i]>times[i-1]),'times 使用严格递增的非负分钟数。');
    const pad=n=>String(n).padStart(2,'0');
    const clock=m=>m===1440?'24:00':(m>1440?'第'+(Math.floor(m/1440)+1)+'天 ':'')+pad(Math.floor(m%1440/60))+':'+pad(m%60);
    const names=times.map(clock);
    const x=times.map(m=>count===1?0.5:(m-times[0])/(times[count-1]-times[0]));
    const extent=values=>{
      let low=-1,high=-1;
      values.forEach((v,i)=>{
        if (v===null) return;
        if(low===-1||v<values[low]) low=i;
        if(high===-1||v>values[high]) high=i;
      });
      return {low,high};
    };
    const ranges=series.map(s=>extent(s.values));
    const finite=series.flatMap(s=>s.values).filter(v=>v!==null);
    const model={title,unit,series,ranges,names,x,times,demo};
    if(!finite.length) return {...model,empty:true};
    const {low,high}=extent(finite);
    const lo=finite[low],hi=finite[high];
    // Normalize before subtraction, including opposite-sign values near Number.MAX_VALUE.
    const factor=Math.max(Math.abs(lo),Math.abs(hi))||1;
    const a=lo/factor,b=hi/factor;
    const constant=lo===hi;
    const span=hi-lo;
    const y=v=>constant ? .5 : Number.isFinite(span) ? (hi-v)/span : (b-v/factor)/(b-a);
    const format=v=>{
      if(v===null) return '缺测';
      if(decimals===undefined) return String(v);
      const rounded=v.toFixed(decimals);
      return Number(rounded)===v ? rounded : String(v);
    };
    const ticks=constant?[lo]:[hi,lo];
    if(lo<0&&hi>0 && y(0)>.17 && y(0)<.83) ticks.splice(1,0,0);
    else if(!constant){
      const mid=Number(((a+b)*.5*factor).toPrecision(8));
      if(mid>lo&&mid<hi&&y(mid)>.17&&y(mid)<.83) ticks.splice(1,0,mid);
    }
    const axis=ticks.map(v=>({at:y(v),label:format(v)}));
    const columns=series.map(({values})=>values.map(v=>v===null?null:y(v)));
    check(columns.every(arr=>arr.every(v=>v===null||Number.isFinite(v))),'读数超出浮点分辨率，请换用相对原点。');
    return {...model,axis,columns,format,constant};
  }

  const tideCSS=`
.up[data-view=tide] h2{font-size:clamp(1.1rem,2.6cqw,1.5rem);letter-spacing:.02em;color:var(--fg)}
.up[data-view=tide] :is(h2,span,strong,.up-position){overflow-wrap:anywhere}
.up .up-reading{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:.35rem 1em;margin:1.3rem 0 1rem}
.up .up-values{flex:1 1 auto;min-width:0}
.up .up-measure{display:flex;align-items:baseline;gap:.5em;flex-wrap:wrap}
.up .up-figure{display:grid;min-width:0;max-width:100%}
.up .up-figure strong{grid-area:1 / 1;align-self:center}
.up .up-reserve{visibility:hidden;user-select:none}
.up .up-measure+.up-measure{margin-top:.25rem}
.up .up-measure strong{font-size:clamp(2.25rem,8cqw,5rem);line-height:1.16;letter-spacing:-.035em;font-weight:560}
.up .up-measure strong[data-long]{font-size:clamp(1.2rem,4.8cqw,2rem);letter-spacing:0}
.up .up-measure strong[data-missing]{font-size:1.25rem;color:var(--muted)}
.up .up-measure b,.up .up-time{font-size:clamp(1.1rem,3.8cqw,1.65rem);font-weight:600;color:var(--key)}
.up .up-measure b{min-width:4em;overflow-wrap:anywhere}
.up .up-measure:nth-child(2) b{color:var(--signal)}
.up .up-measure:nth-child(2) b:before,.up .up-measure:first-child b:before{content:"";display:inline-block;width:1.25em;border-block-start:3px solid;vertical-align:middle;margin-right:.35em}
.up .up-measure:nth-child(2) b:before{border-block-start-style:dashed}
.up .up-reading[data-pair] strong{font-size:clamp(1.4rem,5cqw,2.4rem)}
@container (width < 470px){.up[data-view=tide] .up-reading{display:grid}.up .up-measure b{min-width:0}}
.up .up-chart{position:relative;margin:1.75rem 0 1rem;padding-inline:var(--label,3rem) .75rem}
.up .up-chart .up-picture{height:clamp(156px,26cqw,260px)}
.up .up-grid{position:absolute;inset:0;pointer-events:none}
.up .up-line{position:absolute;left:0;right:0;border-top:1px solid var(--rule)}
.up .up-line span{position:absolute;right:calc(100% + .6rem);transform:translateY(-50%);color:var(--muted);font-size:.875rem;white-space:nowrap}
.up .up-chart[data-long]{padding-left:.75rem}
.up .up-chart[data-long] .up-line span{display:none}
.up .up-scale{display:flex;justify-content:space-between;font-size:.875rem;color:var(--muted);margin-top:.8rem;gap:.5rem;flex-wrap:wrap}
.up .up-reading[data-days]{display:grid}
.up .up-foot{display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px 12px;margin-top:.9rem;font-size:.875rem;color:var(--muted)}
.up .up-foot p{width:100%;overflow-wrap:anywhere}
.up .up-needle{position:absolute;top:0;bottom:0;border-left:1px solid var(--signal);pointer-events:none}
.up .up-needle span{position:absolute;left:-.5px;width:14px;height:14px;transform:translate(-50%,-50%);border:3px solid var(--bg);background:var(--key);border-radius:50%}
.up .up-needle span+span{background:var(--signal);border-radius:1px;transform:translate(-50%,-50%) rotate(45deg)}
.up[data-view=tide] .up-stage{overflow:visible;cursor:crosshair}
.up[data-view=tide][data-drag] .up-needle span{outline:2px solid var(--signal)}
.up .up-dot{position:absolute;width:8px;height:8px;border-radius:50%;transform:translate(-50%,-50%);background:var(--key)}
.up .up-dot[data-alt]{background:var(--signal);border-radius:1px}
@media(forced-colors:active){.up .up-needle span,.up .up-dot{background:Highlight}.up[data-view=tide] polyline{stroke:CanvasText}}
`;
  function tide(root,id,model=seriesModel()) {
    const {title,unit,times,names,x,series,ranges,axis,columns,format,empty,constant,demo}=model;
    root.innerHTML=`<div class="up-frame"><div class="up-meta"><h2></h2><span></span></div>
      <div class="up-reading" aria-live="polite" aria-atomic="true"><div class="up-values"></div><span class="up-time"></span></div>
      <div class="up-chart" aria-hidden="true"><div class="up-stage">
        <div class="up-grid"></div><div class="up-picture"></div><div class="up-needle"></div>
        </div><div class="up-scale"></div></div>
      <div class="up-actions" role="group" aria-label="选择观测时刻"></div>
      <div class="up-foot"></div></div>`;
    const find=sel=>root.querySelector(sel);
    const add=(parent,tag,content='',cls='')=>{
      const el=document.createElement(tag);
      el.className=cls; el.textContent=content;parent.append(el);
      return el;
    };
    find('h2').textContent=title;
    find('.up-meta span').textContent=demo?'24 小时　示例数据':times.length+' 个时点';
    const foot=find('.up-foot'),chart=find('.up-chart');
    if(empty){
      chart.hidden=true;
      find('.up-actions').hidden=true;
      find('.up-values').textContent=times.length?'所选时段均缺测':'暂无观测数据';
      return {empty:true};
    }
    const multi=series.length>1;
    const bar=find('.up-actions');
    bar.hidden=times.length<2;
    if(bar.hidden) find('.up-stage').style.cursor='default';
    const uneven=times.some((t,i)=>i>1 && t-times[i-1]!==times[1]-times[0]);
    if(uneven && root.dataset.action==='scrub'){
      bar.setAttribute('aria-label','按样本序号选择观测时刻');
      add(foot,'p','图上按时间定位，滑杆按样本逐个选择。');
    }
    const wide=axis.some(t=>t.label.length>8);
    chart.toggleAttribute('data-long',wide);
    if(wide) add(foot,'p','纵轴范围 '+axis.at(-1).label+' 至 '+axis[0].label+' '+unit);
    const manyDays=times.at(-1)>1440;
    if(manyDays) find('.up-reading').setAttribute('data-days','');
    chart.style.setProperty('--label',(Math.max(...axis.map(t=>t.label.length))*.6+1.1)+'rem');
    for(const tick of axis) {
      const line=add(find('.up-grid'),'div','','up-line');
      line.style.top=(tick.at*100)+'%';
      add(line,'span',tick.label);
    }
    const scale=find('.up-scale');
    if(times.length===1) scale.style.justifyContent='center';
    add(scale,'span',names[0]);
    if(times.length>1) add(scale,'span',names.at(-1)).style.marginLeft='auto';
    if(times.length===1) add(foot,'p','仅有一个观测时点');
    else if(constant) add(foot,'p',columns.flat().filter(v=>v!==null).length===1?'仅有一个有效读数':'所有有效读数相同');
    if(series.some(s=>s.values.includes(null))) add(foot,'p','缺测处断开，选择时点查看各列读数。');
    const paths=[],pic=find('.up-picture'),needle=find('.up-needle');
    const dots=[];
    find('.up-reading').toggleAttribute('data-pair',multi);
    const limits=series.map(({values})=>values.reduce((m,v)=>Math.max(m,format(v).length),0));
    const measures=series.map(({name,values},k)=>{
      const measure=add(find('.up-values'),'div','','up-measure');
      if(multi) add(measure,'b',name);
      const cell=add(measure,'div','','up-figure');
      const reserve=add(cell,'strong','0'.repeat(Math.max(3,limits[k])),'up-reserve');
      reserve.setAttribute('aria-hidden','true');
      const number=add(cell,'strong','','up-value');
      for(const el of [number,reserve]) el.toggleAttribute('data-long',limits[k]>7);
      const suffix=add(measure,'span',unit);
      const marker=add(needle,'span');
      const {low,high}=ranges[k];
      const rangeLabel=i=>format(values[i])+' '+unit+' · '+names[i];
      if(low<0) add(foot,'p',name+'　无有效读数');
      else if(values[low]===values[high]) add(foot,'p',(multi?name+'　':'')+'有效读数 '+format(values[low])+' '+unit);
      else if(multi) add(foot,'p',name+'　最低 '+rangeLabel(low)+'　最高 '+rangeLabel(high));
      else {
        add(foot,'span','最低 '+rangeLabel(low));add(foot,'span','最高 '+rangeLabel(high));
      }
      let line=[];
      const flush=()=>{
        if(line.length===1) dots.push({...line[0],k});
        if(line.length>1) {
          const points=line.map(p=>p.x*800+','+p.y*300).join(' ');
          paths.push(`<polyline points="${points}" stroke="${k?'var(--signal)':'var(--key)'}" stroke-width="3" ${k?'stroke-dasharray="7 5"':''} vector-effect="non-scaling-stroke" fill="none" stroke-linejoin="round"/>`);
        }
        line=[];
      };
      columns[k].forEach((y,i)=>{ if(y===null) flush(); else line.push({x:x[i],y}); });
      flush();
      return {number,suffix,marker};
    });
    pic.innerHTML=`<svg viewBox="0 0 800 300" preserveAspectRatio="none" style="overflow:visible">${paths.join('')}</svg>`;
    for(const dot of dots) {
      const el=add(pic,'i','','up-dot');
      el.toggleAttribute('data-alt',dot.k===1);
      el.style.left=dot.x*100+'%';el.style.top=dot.y*100+'%';
    }
    function draw(i) {
      find('.up-time').textContent=names[i];
      const range=find('input[type=range]');
      if(range) range.setAttribute('aria-valuetext',[names[i],...series.map(s=>
        (multi?s.name+' ':'')+format(s.values[i])+(s.values[i]===null?'':' '+unit))].join('，'));
      needle.style.left=(100*x[i])+'%';
      measures.forEach(({number,suffix,marker},k)=>{
        const v=series[k].values[i];
        number.textContent=format(v);
        number.toggleAttribute('data-missing',v===null);
        marker.hidden=v===null;
        suffix.style.visibility=v===null?'hidden':'';
        if(v!==null) marker.style.top=columns[k][i]*100+'%';
      });
    }
    return {names,draw,start:demo?2:columns[0].findIndex((_,i)=>columns.some(c=>c[i]!==null)),locate:true,positions:x};
  }

  const coastCSS=`
.up[data-view=coast] .up-stage{height:clamp(445px,58cqw,680px);background:#193448}
.up[data-view=coast] .up-picture{position:absolute;inset:0}
.up .up-capt{position:absolute;inset:0 0 auto;padding:clamp(20px,4cqw,48px);color:#fff;background:linear-gradient(#051827e6,#05182785 63%,transparent);pointer-events:none}
.up .up-capt h2{font-family:SimSun,serif;font-size:clamp(2rem,5cqw,3.8rem);line-height:1.3;font-weight:600;letter-spacing:.06em}
.up .up-capt p{margin:.5rem 0 1.4rem;font-size:1rem;text-shadow:0 1px 3px #10202e}
.up .up-dock{position:absolute;bottom:max(20px,env(safe-area-inset-bottom));width:min(410px,92%);left:50%;transform:translateX(-50%)}
.up[data-surface=lens]{--radius:28px;--tray:var(--bg)}
.up[data-surface=lens] .up-actions{position:relative;background:var(--bg);border:1px solid var(--rule);border-radius:40px;padding:8px}
.up[data-surface=lens] .up-actions::before{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;opacity:0;transition:opacity 170ms;
 background:radial-gradient(100px 40px at var(--light-x,50%) 0%,#ffffffae,transparent 82%);box-shadow:inset 0 2px 3px #ffffff7d}
.up[data-surface=lens] .up-actions[data-press]::before{opacity:1;transition-duration:50ms}
.up[data-surface=lens] .up-actions>*{position:relative}
@media(prefers-reduced-motion:reduce),(prefers-reduced-transparency:reduce),(forced-colors:active){
 .up[data-surface=lens] .up-actions::before{display:none}
}
.up[data-surface=lens] .up-actions button{transition:transform 180ms cubic-bezier(.2,.8,.3,1),background 140ms}
.up[data-surface=lens] .up-actions button:active:not([aria-disabled=true]){transform:scale(.95)}
@supports (backdrop-filter:blur(6px)){
 .up[data-surface=lens] .up-actions{
   background:linear-gradient(125deg,#ffffff25,transparent 50%),color-mix(in srgb,var(--bg) 82%,transparent);
   backdrop-filter:blur(12px) saturate(1.28);
   border:1px solid #ffffff87;box-shadow:inset 1px 1px 1px #ffffff7d,inset -1px -1px 2px #18243440,0 6px 18px #071f3030
 }
}
@media(prefers-reduced-transparency:reduce),(prefers-contrast:more),(forced-colors:active){
 .up[data-surface=lens] .up-actions{background:var(--bg);backdrop-filter:none;box-shadow:none}
}
@media(prefers-reduced-motion:reduce){.up[data-surface=lens] .up-actions button:active:not([aria-disabled=true]){transform:none}}
`;
  function coast(root,id) {
    const frames=[
      ['晨雾','06:10','#496785','#ffd6a6','#fff5d1','#899caa','#46748a','#193e52','#e58146'],
      ['晴昼','12:40','#217da4','#c3e6de','#fffdda','#629e9f','#198688','#0e4354','#c2412d'],
      ['落日','18:20','#66527c','#ffb97e','#ffe69a','#9b6166','#635476','#292944','#f48445']
    ];
    root.innerHTML=`<div class="up-stage"><div class="up-picture" aria-hidden="true"></div>
      <div class="up-capt"><h2>北岬灯塔</h2><p aria-live="polite"></p></div>
      <div class="up-dock"><div class="up-actions" role="group" aria-label="切换海岸光线"></div></div></div>`;
    function draw(i){
      const [label,time,sky,horizon,sun,ridge,sea,ink,roof]=frames[i];
      const cx=[473,572,480][i],cy=[251,126,303][i];
      let ripples='';
      for(let n=0;n<185;n++){
        const x=n*171%1180,y=356+(n*n*17%343);
        ripples+=`<path d="M${x} ${y}q20 -3 ${17+n%32} 0" opacity="${.12+n%6*.044}" stroke-width="${1+n%3}"/>`;
      }
      for(let n=0;n<49;n++){
        const x=cx+Math.sin(n*3.6)*(9+n*1.1),y=355+n*4.6;
        ripples+=`<path d="M${x-26} ${y}h${18+(n*41)%68}" stroke="${sun}" stroke-width="${2+n%3}" opacity=".68"/>`;
      }
      root.querySelector('.up-capt p').textContent=label+'　'+time;
      root.querySelector('.up-picture').innerHTML=`<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${horizon}"/></linearGradient>
        <linearGradient id="${id}w" x2=".1" y2="1"><stop stop-color="${sea}"/><stop offset="1" stop-color="${ink}"/></linearGradient></defs>
        <path fill="url(#${id}s)" d="M0 0H1200V360H0Z"/>
        <circle cx="${cx}" cy="${cy}" r="54" fill="${sun}"/>
        <g fill="${horizon}" opacity=".56"><path d="M0 192l188-13 70 8 85 6H0M262 224l171-14 135 13zM830 138l185-15 185 8v7Z"/></g>
        <path d="M0 233l93 24 29-6 183 49 39-4 112 44 107 12 102-44 123-19 174-58 104-11 134-60v200H0Z" fill="${ridge}" opacity=".75"/>
        <path d="M0 300l61-30 163 36 77 32 100 15H0M1200 239l-180 48-135 6-156 63h471" fill="${ink}" opacity=".62"/>
        <path d="M0 350H1200V700H0Z" fill="url(#${id}w)"/>
        <g stroke="${horizon}">${ripples}</g>
        <g fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round">
          <path d="M517 172q13-6 23 5 7-17 20-17M564 193q9-3 15 3 5-11 15-11M421 161q9-2 16 7 1-11 12-15"/>
        </g>
        <g transform="translate(705 181)">
          <path d="M-26 175L-15 58H15L26 175Z" fill="#fff2da"/>
          <path d="M8 58H15L26 175H13Z" fill="${ridge}"/>
          <path d="M-19 96h38l3 25h-44z" fill="${roof}"/>
          <path d="M-24 54h48v7h-48zM-16 53V25h32v28zM-23 25L0 8l23 17zM-2 12V-5h4v17zM-8 175v-25a8 8 0 0 1 16 0v25M-3 70h6v12h-6" fill="${ink}"/>
          <path d="M-11 30h8v15h-8zM1 30h10v15H1z" fill="${sun}"/>
          <path d="M-26 55V44h52v11M-22 49h44" stroke="${ink}" fill="none" stroke-width="2"/>
          <path d="M32 174v-29h62v29" fill="#f7d6aa"/><path d="M24 145l15-18h46l18 18" fill="${roof}"/>
          <path d="M44 174v-19h9v19m14-19h12v8H67z" fill="${ink}"/>
        </g>
        <path d="M1200 302l-97-7-126 53-144 16-49-18-84 2-64 20-36 37-42 10-38 29 159 15 112 38 178 112 231 22Z" fill="${ink}"/>
        <path d="M1200 309l-154 58-185 30-70-9-89 7-87 20 57-39 80-16 77 17 115-17 78-23z" fill="${ridge}"/>
        <path d="M547 460q131 15 269 86l-168-46-89-23-76-4zM973 563l87 43-26 9z" fill="${horizon}" opacity=".74"/>
        <path d="M0 557l232 34 80 59 143 50H0M1200 514l-136 47-162 139h298" fill="${ink}"/>
      </svg>`;
    }
    // Press feedback follows the actual contact. It never moves the hit target.
    const bar=root.querySelector('.up-actions');
    let active=null;
    const glow=e=>{
      if (e.pointerId!==active) return;
      const b=bar.getBoundingClientRect();
      bar.style.setProperty('--light-x',Math.max(0,Math.min(b.width,e.clientX-b.left))+'px');
    };
    function release(e){
      if (active!==e.pointerId && e.type!=='blur') return;
      active=null;
      delete bar.dataset.press;
    }
    bar.addEventListener('pointerdown',e=>{
      if (e.button!==0 || !e.isPrimary || active!==null || e.target.closest('[aria-disabled=true]')) return;
      active=e.pointerId;
      glow(e);
      bar.dataset.press='';
    });
    bar.addEventListener('pointermove',glow);
    for(const name of ['pointerup','pointercancel','lostpointercapture','pointerleave']) bar.addEventListener(name,release);
    return {names:frames.map(f=>f[0]),draw,onBlur:release};
  }

  const queueCSS=`
.up[data-view=queue] h2{font-size:clamp(1.45rem,4cqw,2.4rem);letter-spacing:.03em}
.up .up-controls{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:16px;margin:1.25rem 0}
.up .up-field{display:flex;gap:12px;align-items:center;font-weight:600}
.up .up-field input{background:var(--bg);border:1px solid var(--muted);padding:0 12px;min-height:48px;min-width:0;flex:1;border-radius:var(--radius)}
.up .up-row{display:grid;grid-template-columns:5em 1fr auto auto;gap:16px;align-items:center;padding:14px 0;border-block-start:1px solid var(--rule)}
.up .up-ticket{font:600 1.18rem/1.3 ui-monospace,Consolas,monospace}
.up .up-item{display:flex;align-items:center;gap:12px;font-weight:600}
.up .up-item i{height:36px;width:30px;flex-shrink:0;background:repeating-linear-gradient(115deg,transparent,transparent 3px,#ffffff45 3px,#ffffff45 4px),var(--swatch);border-radius:2px 6px 2px 2px}
.up .up-row button{min-width:92px;border-color:var(--rule)}
.up .up-log{display:flex;align-items:center;justify-content:space-between;min-height:64px;gap:4px;padding:6px 8px;margin-top:4px;background:var(--tray);border-block:1px solid var(--rule)}
.up .up-log button{color:var(--key);min-width:66px}
.up .up-empty{padding-block:1.5rem}
@container(width<640px){
 .up .up-controls{grid-template-columns:1fr;gap:10px;margin:1rem 0 .6rem}
 .up .up-row{grid-template-columns:1fr auto;gap:5px 8px;padding:10px 0}
 .up .up-row .up-ticket{grid-area:1/1}
 .up .up-row .up-item{grid-area:2/1;font-size:1rem}
 .up .up-item i{width:18px;height:20px}
 .up .up-row .up-muted{grid-area:1/2;text-align:center}
 .up .up-row button{grid-area:2/2;min-width:84px}
}`;
  function queue(root){
    const rows=[
      ['A-12','竹青 · 绫','#40786b',false],['A-19','银朱 · 缎','#c64634',false],
      ['B-12','黛蓝 · 麻','#41648a',true],['C-12','秋黄 · 绢','#c08a23',false]
    ].map(([id,name,color,done])=>({id,name,color,done}));
    let filter=0,undo=null;
    root.innerHTML=`<div class="up-frame">
      <div class="up-meta"><h2>样布校对</h2><strong class="up-count"></strong></div>
      <div class="up-controls">
        <label class="up-field">编号<input type="search" placeholder="如 12" autocomplete="off"></label>
        <div class="up-actions" role="group" aria-label="按进度筛选"></div>
      </div>
      <div class="up-list"></div>
      <div class="up-log"><span role="status">按实物核对色号和织法</span><button type="button" hidden>撤销</button></div>
    </div>`;
    const find=s=>root.querySelector(s);
    const field=find('input'), list=find('.up-list'), note=find('[role=status]'), back=find('.up-log button');
    const filters=['全部','待校','已校'].map((name,index)=>{
      const b=document.createElement('button');b.type='button';b.textContent=name;
      b.onclick=()=>{filter=index;render();};
      find('.up-actions').append(b);return b;
    });
    function render(focusIndex) {
      const q=field.value.trim().toUpperCase();
      const visible=rows.filter(r=>r.id.includes(q)&&(filter===0||r.done===(filter===2)));
      filters.forEach((b,i)=>b.setAttribute('aria-pressed',i===filter));
      find('.up-count').textContent='待校 '+rows.filter(r=>!r.done).length+' / '+rows.length+'　当前 '+visible.length+' 件';
      list.replaceChildren();
      visible.forEach((r,i)=>{
        const item=document.createElement('div');
        item.className='up-row';
        item.innerHTML=`<span class="up-ticket"></span><span class="up-item"><i aria-hidden="true"></i></span>
          <span class="up-muted">${r.done?'已校':'待校'}</span><button type="button" class="${r.done?'':'up-primary'}">${r.done?'退回':'校对完毕'}</button>`;
        item.querySelector('.up-ticket').textContent=r.id;
        item.querySelector('.up-item').append(r.name);
        if (/^#[0-9a-f]{6}$/i.test(r.color)) item.querySelector('i').style.setProperty('--swatch',r.color);
        const b=item.querySelector('button');
        b.setAttribute('aria-label',b.textContent+' '+r.id);
        b.onclick=()=>{
          undo={row:r,old:r.done}; r.done=!r.done;
          note.textContent=r.id+(r.done?' 已校对':' 已退回');back.hidden=false;render(i);
        };
        list.append(item);
      });
      if (!visible.length) list.innerHTML='<p class="up-empty">没有符合条件的样布。请修改编号或选择其他进度。</p>';
      if (focusIndex!=null) (list.querySelectorAll('button')[Math.min(focusIndex,visible.length-1)]||field).focus();
    }
    field.oninput=()=>render();
    back.onclick=()=>{
      if(!undo) return;
      undo.row.done=undo.old;
      note.textContent='已撤销 '+undo.row.id+' 的更改';undo=null;
      back.hidden=true;render();field.focus();
    };
    render();
  }

  const views={plate,tide,coast,queue};
  const styles={plate:plateCSS,tide:tideCSS,coast:coastCSS,queue:queueCSS};
  function compose(opts={},fragment=false){
    const {view,action,surface,tone}=select(opts);
    let init='',input='';
    if (view==='tide') {
      seriesModel(opts.data); // Validate before writing a file.
      const encoded=JSON.stringify(opts.data)?.replaceAll('<','\\u003c') || '';
      init=seriesModel.toString()+'\n';
      input=',undefined,seriesModel('+encoded+')';
    }
    const code=view==='queue'?`(${queue})(root)`:
      `(${connect})(root, ${views[view]}, ${{step,pick,scrub}[action]}, ${action==='scrub'?step:'null'}${input})`;
    const name=(opts.data?.title??recipes[view].title).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    const markup=`<style>${base}${styles[view]}</style>
<section class="up" aria-label="${name}" data-view="${view}" data-tone="${tone}" data-surface="${surface}" data-action="${action}"></section>
<script>
(() => {
  'use strict';
  const root=document.currentScript.previousElementSibling;
  ${init}${code};
})();
<\/script>`;
    if(fragment) return markup;
    return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${name}</title><style>body{margin:0;background:${tone==='day'?'#faf8f0':'#12242a'}}</style></head>
<body>${markup}</body></html>`;
  }
  function mount(parent,options){
    const opt=select(options);
    const model=opt.view==='tide'?seriesModel(options.data):undefined;
    const prev=parent.querySelector('.up');
    const sameData=opt.view!=='tide' || parent.seriesKey===JSON.stringify(options.data);
    if (prev && sameData && opt.view===prev.dataset.view && opt.action===prev.dataset.action) {
      Object.assign(prev.dataset,opt);
      return;
    }
    const active=document.activeElement;
    const restore=model && prev?.dataset.view==='tide' && prev.contains(active);
    let index=prev?.dataset.view===opt.view ? Number(prev.dataset.index) : undefined;
    if (model && !sameData && Number.isInteger(index)) {
      const oldTime=parent.seriesTimes?.[index];
      index=model.times.indexOf(oldTime);
    }
    parent.seriesTimes=model?.times;
    parent.seriesKey=model ? JSON.stringify(options.data) : undefined;
    parent.dispose?.();
    parent.innerHTML='<style>'+base+styles[opt.view]+'</style><section class="up"></section>';
    const root=parent.querySelector('.up');
    root.setAttribute('aria-label',model?.title??recipes[opt.view].title);
    Object.assign(root.dataset,opt);
    parent.dispose=opt.view==='queue' ? queue(root) : connect(root,views[opt.view],{step,pick,scrub}[opt.action],step,index,model);
    if(restore) {
      const key=active.dataset.delta;
      const target=root.querySelector(key==='1'||key==='-1'?'[data-delta="'+key+'"]':'input[type=range]') || root.querySelector('[data-delta]');
      const heading=root.querySelector('h2');
      heading.tabIndex=-1;
      (target?.getClientRects().length?target:heading).focus({preventScroll:true});
    }
  }
  // Return only the requested source. These functions do not run on import.
  function part(opts) {
    const {view,action}=select(opts);
    if (opts.part==='css') return base+styles[view];
    if (opts.part==='view') return (view==='tide'?seriesModel+'\n':'')+views[view].toString();
    if (opts.part==='model' && view==='tide') return seriesModel.toString();
    if (view==='queue') throw Error('清单的交集筛选与行操作共用一个状态源，使用 --part view 取完整逻辑。');
    if (opts.part==='action') return action==='scrub'
      ? step+'\n'+scrub : {step,pick}[action].toString();
    if (opts.part==='gesture') return connect.toString();
    throw Error('--part 可选 css / view / action / gesture，tide 还可取 model。');
  }
  const kit={recipes,labels,select,compose,mount,part,seriesModel,guide,assess};
  if(typeof module!=='undefined'&&module.exports) module.exports=kit;
  else host.UIParts=kit;
})(globalThis);
