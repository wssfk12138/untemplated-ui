'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const triggers=[...document.querySelectorAll('nav button')];
  let gallery,shader,plot;
  function show(panel) {
    for (const b of triggers) {
      const on=b.dataset.panel===panel;
      b.setAttribute('aria-pressed',String(on));
      $(b.dataset.panel).hidden=!on;
    }
    if(panel==='oil') initArt();
    if(panel==='paper') paper();
    if(panel==='desk') render();
  }
  triggers.forEach(b=>b.onclick=()=>show(b.dataset.panel));
  document.querySelectorAll('[data-board]').forEach(b=>b.onclick=()=>{
    const dialog=$('reference');
    for (const [i,img] of [...dialog.querySelectorAll('img')].entries()) {
      img.hidden=(i===0)!==(b.dataset.board==='pixel');
    }
    dialog.showModal();dialog.scrollTop=0;
  });

  const entries=[
    ['白鹭与潮汐','日出前十分钟，白鹭从背风的礁石上起飞。沿着崖边向东走，第一束光越过了灯塔。'],
    ['背风的花','山坡朝海的一面有许多白色小花。风静下来的时候，能听到碎石间有蜂在飞。'],
    ['回到灯塔','傍晚循着光走回去，渔船的影子越来越长。白鹭缩起一只脚，又落回那块石头上。']
  ];
  let page=0;
  const marks=new Set();
  function note() {
    $('prevNote').disabled=!page;
    $('nextNote').disabled=page===entries.length-1;
    $('folio').textContent='0'+(page+1)+' / 03';
    $('place').textContent=entries[page][0];$('entry').textContent=entries[page][1];
    document.querySelector('progress').value=page+1;
    const mark=$('bookmark'),on=marks.has(page);
    mark.setAttribute('aria-pressed',String(on));
    mark.querySelector('span').textContent=on?'已收藏':'收藏';
  }
  $('bookmark').onclick=()=>{
    if(marks.has(page)) marks.delete(page); else marks.add(page);
    note();
    if(!reduced.matches) $('bookmark').querySelector('img').animate(
      [{transform:'translateY(0)'},{transform:'translateY(-4px)'},{transform:'translateY(0)'}],
      {duration:210,easing:'ease-out'});
  };
  $('prevNote').onclick=()=>{page--;note();if(!page) $('nextNote').focus({preventScroll:true});};
  $('nextNote').onclick=()=>{page++;note();if(page===2) $('prevNote').focus({preventScroll:true});};
  note();

  const works=[
    ['鸢尾花','梵高 · 1889','紫蓝花瓣间的白花是画面的停顿。按钮用更深的蓝色，标题与画作之间留出一段米白。','Getty · 90.PA.20','irises','#314669'],
    ['倒牛奶的女仆','维米尔 · 约 1660','留意窗边的亮墙和向下的细流。把陶罐的暖棕借给按钮，控制区远离画面的光。','Rijksmuseum · SK-A-2344','milkmaid','#79422a']
  ];
  function art() {
    const i=gallery.selectedScrollSnap(), [name,artist,copy,museum,slug,tone]=works[i];
    $('number').textContent='0'+(i+1)+' / 02';
    $('workName').textContent=name;$('artist').textContent=artist;
    $('look').textContent=copy;$('museumLink').textContent=museum+' ↗';
    $('museumLink').href=StudyCatalog.find(x=>x.id===slug).site;
    $('oil').style.setProperty('--paint',tone);
    [...document.querySelectorAll('.strip>div')].forEach((el,j)=>el.setAttribute('aria-hidden',String(i!==j)));
    $('prevArt').disabled=!i;$('nextArt').disabled=i===1;
  }
  function initArt() {
    if(gallery){gallery.reInit();return;}
    gallery=EmblaCarousel($('slides'),{duration:reduced.matches?0:22,watchSlides:false});
    gallery.on('select',art);
    $('prevArt').onclick=()=>{gallery.scrollPrev(reduced.matches);$('nextArt').focus({preventScroll:true});};
    $('nextArt').onclick=()=>{gallery.scrollNext(reduced.matches);$('prevArt').focus({preventScroll:true});};
    art();
  }

  let tried=false;
  function paperColor() {
    const v=Number($('grain').value)/100;
    $('level').textContent=$('grain').value+'%';
    $('fiber').style.opacity=shader?.13+.23*v:v;
    if(shader) shader.setUniforms({u_fiber:v*.46,u_roughness:v*.42,u_wrinkles:v*.09});
    else $('fiber').style.background='repeating-linear-gradient(4deg,#67440911,transparent 2px,transparent 5px)';
  }
  function flat() {
    shader=null; $('fiber').replaceChildren();
    $('paperState').textContent='静态纸纹 · 可调深浅';paperColor();
  }
  async function paper() {
    if(tried) return;
    tried=true;
    const svg=$('pencil');
    svg.appendChild(rough.svg(svg).line(3,9,107,6,{seed:44,stroke:'#a94a32',strokeWidth:1.8,roughness:1.6}));
    try {
      const {ShaderMount,paperTextureFragmentShader,getShaderNoiseTexture}=study_paper;
      const noise=getShaderNoiseTexture();
      $('paperState').textContent='正在准备纸纹 ';
      if(!reduced.matches) {
        const ring=document.createElement('study-ring');
        ring.setAttribute('size','16');ring.setAttribute('aria-hidden','true');
        $('paperState').appendChild(ring);
      }
      await noise.decode();
      shader=new ShaderMount($('fiber'),paperTextureFragmentShader,{
        u_noiseTexture:noise,u_scale:1,u_fit:2,u_rotation:0,u_offsetX:0,u_offsetY:0,u_originX:.5,u_originY:.5,
        u_imageAspectRatio:1,u_worldWidth:0,u_worldHeight:0,u_isImage:false,u_clip:false,
        u_colorPaper:[1,.965,.855,1],u_colorBack:[1,.965,.855,1],u_colorShadow:[.32,.22,.08,.66],
        u_seed:4,u_angle:0,u_distortion:0,u_blending:0,u_roughnessRows:.2,u_roughnessSize:.5,
        u_fiber:0,u_wrinkles:0,u_roughness:0,u_fiberSize:.55,u_folds:0,u_foldSizeX:.5,u_foldSizeY:.5,u_foldOffsetX:0,u_foldOffsetY:0,
        u_wrinkleSize:.5,u_crumples:0,u_crumpleCount:0,u_drops:0
      },undefined,0,0,1,1500000);
      $('fiber').querySelector('canvas').addEventListener('webglcontextlost',flat,{once:true});
      $('paperState').textContent='实时纸纹 · 仅在参数变化时重绘';paperColor();
    } catch {flat();}
  }
  $('grain').oninput=paperColor;
  $('annotation').onclick=()=>{
    const hide=!$('inkNote').hidden;
    $('inkNote').hidden=hide;
    $('pencil').style.display=hide?'none':'';
    $('annotation').textContent=hide?'显示批注':'隐藏批注';
    $('annotation').setAttribute('aria-pressed',String(!hide));
  };

  const sites=[
    ['北岬',[3,5,7,4,3,4],[6,8,9,8,5,7]],
    ['东灯塔',[5,7,6,5,8,4],[7,9,10,7,11,8]],
    ['白沙湾',[2,4,5,3,4,6],[4,6,8,5,6,8]]
  ];
  const hours=['08','09','10','11','12','13'];
  let point=0,type='line',sound=false;
  function choices() {
    const buttons=[];
    sites.forEach(([name],i)=>{
      if(!name.includes($('filter').value.trim())) return;
      const b=document.createElement('button');b.textContent=name;
      b.setAttribute('aria-pressed',String(i===point));
      b.onclick=()=>{
        point=i;
        buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
        render();
      };
      buttons.push(b);
    });
    $('choices').replaceChildren(...buttons);
    $('none').hidden=!!buttons.length;
  }
  function render() {
    const [name,avg,gust]=sites[point],bars=type==='bar';
    $('site').textContent=name;
    $('reading').textContent='13 时平均风速 '+avg[5]+' 米每秒，'+hours[gust.indexOf(Math.max(...gust))]+' 时阵风最强。';
    $('raw').replaceChildren();
    const tbody=document.createElement('tbody');
    hours.forEach((h,i)=>{
      const r=$('raw').insertRow();
      for(const cell of [h+':00',avg[i],gust[i]]) r.insertCell().textContent=cell;
      const row=tbody.insertRow(),th=document.createElement('th');
      th.scope='row';th.textContent=h+'时';row.appendChild(th);
      const td=row.insertCell();td.style.setProperty('--size',avg[i]/12);td.textContent=avg[i];
    });
    $('bars').replaceChildren(tbody);
    $('bars').hidden=!bars;$('plot').hidden=bars;
    if(bars) return;
    if(!plot) plot=echarts.init($('plot'),null,{renderer:'svg'});
    plot.resize();
    plot.setOption({
      animation:false,grid:{top:48,left:32,right:23,bottom:32},
      legend:{top:4,selectedMode:false},tooltip:{trigger:'axis',renderMode:'richText'},
      color:['#156456','#a74b23'],
      xAxis:{type:'category',data:hours.map(h=>h+'时'),boundaryGap:false},
      yAxis:{type:'value',min:0,max:12},
      series:[{name:'平均风',type:'line',data:avg,symbol:'circle',symbolSize:7},
        {name:'阵风',type:'line',data:gust,symbol:'diamond',symbolSize:9,lineStyle:{type:'dashed'}}]
    });
  }
  choices();$('filter').oninput=choices;
  new ResizeObserver(()=>{if(plot && $('plot').clientWidth) plot.resize();}).observe($('plot'));
  const prefs=$('preferences');
  $('options').onclick=()=>{$('chartType').value=type;$('sound').checked=sound;prefs.showModal();};
  $('back').onclick=()=>prefs.close();
  prefs.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    sound=$('sound').checked;type=$('chartType').value;
    if(sound) {
      const chime=$('chime');chime.volume=.28;chime.currentTime=0;
      chime.play().catch(()=>{$('reading').textContent+=' 当前浏览器未能播放提示音。';});
    }
    prefs.close();
    render();
  };
  reduced.addEventListener('change',()=>gallery?.reInit({duration:reduced.matches?0:22}));

  function line(tag,text) {
    const e=document.createElement(tag);e.textContent=text;return e;
  }
  function list() {
    const visible=StudyCatalog.filter(x=>!$('kind').value||x.kind===$('kind').value);
    $('count').textContent=visible.length+' 项';
    $('items').replaceChildren(...visible.map(item=>{
      const d=document.createElement('details'),s=document.createElement('summary');
      s.append(line('span',item.kind),line('strong',item.name),line('span',item.title));
      d.append(s,line('p',item.use),line('p',item.limit),line('p',item.license+' · '+item.mode),
        line('p',item.files.map(f=>f.file).join(' · ')),
        line('pre','node scripts/compose-ui.cjs --take '+item.id+' --output ./'+item.id));
      if(item.site){
        const a=line('a','查看原始来源 ↗');a.href=item.site;a.rel='noreferrer';a.target='_blank';d.append(a);
      }
      return d;
    }));
  }
  for(const k of new Set(StudyCatalog.map(x=>x.kind))) $('kind').add(new Option(k,k));
  $('kind').onchange=list;list();
})();
