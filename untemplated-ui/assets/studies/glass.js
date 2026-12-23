'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const stage = document.querySelector('.stage');
  const track = document.querySelector('.track');
  const photo = $('photo'), seek = $('seek'), play = $('play'), loop = $('loop');
  const finishes = [...document.querySelectorAll('#finish input')];
  const scenes = [...document.querySelectorAll('#scenes input')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const opaque = matchMedia('(prefers-reduced-transparency: reduce)');
  const forced = matchMedia('(forced-colors: active)');
  const hints = {
    coast:'暗海上用浅色图标。高光集中在外圈，中心留给播放符号。选中态同时改变字重和轮廓。',
    amber:'亮色上用深棕图标。把下方的文字放在稳定的深色承托层，避免它掠过光带时忽明忽暗。',
    leaf:'叶脉细节密，试试柔雾。若玻璃边缘干扰进度判断，切到实色，保留轨道、位置和数字。'
  };
  const tones = {coast:[.04,.24,.32], amber:[1,.78,.55], leaf:[.70,.96,.77]};
  const views = [], slides = [];
  let engine = null, finish = 'clear', scene = 'coast', lost = false;
  let ticking = 0, elapsed = 4320, last = 0, dragging = null;
  const duration = 12000;
  const tempo = () => $('slow').checked ? .38 : 1;
  let systemSolid=false;
  const still = () => $('still').checked;
  const usable = () => engine && !lost && finish !== 'solid' && !systemSolid;
  const looping = () => loop.getAttribute('aria-checked') === 'true';
  const color = key => getComputedStyle(stage).getPropertyValue('--'+key).trim();
  function invalidate(id) {
    for (const v of views) if (!id || id===v.canvas.parentElement.id) v.dirty = v.repaint = true;
    if (usable()) engine.wake();
  }
  function redraw() {
    const enabled = Boolean(usable());
    $('slow').disabled=still();
    stage.classList.toggle('gpu',enabled);
    views.forEach(v => v.visible = enabled);
    for (const i of finishes) i.disabled = !engine || lost || systemSolid;
    finishes.forEach(i => i.checked = i.value===(enabled ? finish : 'solid'));
    $('status').textContent = (enabled ? '实时折射 · WebGL 2' :
      (!engine || lost ? '实色 · 无可用的 WebGL 2' : systemSolid ? '实色 · 跟随系统' : '实色 · 保留操作')) +
      (still() ? ' · 减少动态' : '');
    invalidate();
  }
  // The same cover geometry drives the DOM image and every local lens sampler.
  function backdrop(c,box,id) {
    const r=stage.getBoundingClientRect(), w=photo.naturalWidth, h=photo.naturalHeight;
    if (!w || !h || !photo.complete) return;
    const scale=Math.max(r.width/w,r.height/h);
    c.drawImage(photo,r.x-box.x+(r.width-scale*w)/2,r.y-box.y+(r.height-scale*h)/2,w*scale,h*scale);
    if (id==='thumb') {
      const t=track.querySelector('.rail').getBoundingClientRect(), x=t.x-box.x, y=t.y-box.y;
      c.fillStyle='#061d29bd'; c.fillRect(x,y,t.width,t.height);
      c.fillStyle=color('accent'); c.fillRect(x,y,t.width*Number(seek.value)/100,t.height);
    }
    if (id==='knob' || id==='tab') {
      c.globalAlpha=id==='tab'?.68:.38;
      c.fillStyle=id==='tab'?color('shade'):looping()?color('accent'):'#15282e';
      c.fillRect(0,0,box.width,box.height);
      c.globalAlpha=1;
    }
  }
  function mount(host) {
    const id=host.id, canvas=host.querySelector('canvas');
    const spring={x:0,v:0};
    const view={
      canvas,ctx:canvas.getContext('2d'),visible:false,dirty:true,
      step(dt,quiet) {
        const target=host.classList.contains('held') ? 1 : 0;
        if (!this.visible || quiet || still()) {
          const changed=spring.x!==target;
          spring.x=target; spring.v=0;
          return changed;
        }
        const moved=study_engine.stepSpring(spring,target,{omega:29,zeta:.64},dt*tempo());
        if (!moved && this.animating) this.dirty=true;
        this.animating=moved;
        return moved;
      },
      lens() {
        if (!photo.complete || !photo.naturalWidth) return null;
        const r=host.getBoundingClientRect(), w=host.offsetWidth, h=host.offsetHeight, d=Math.min(w,h), press=spring.x;
        const small=id==='thumb'||id==='knob', mist=finish==='mist', tab=id==='tab';
        const tint=tab?[.05,.18,.21]:id==='knob'?[.95,1,1]:tones[scene];
        const cut=1+(small?0:Math.max(0,press)*d*.025);
        return {
          top:0,left:0,width:w,height:h,unit:d/120,cx:w/2,cy:h/2,hx:w/2-cut,hy:h/2-cut,
          radius:d/2-cut,bodyX:0,bevel:22,shadow:.08,shadowSoftness:10,shadowOffset:2,
          strength:1,color:tint,surface:tones[scene],edgeClear:.68,border:[1,1,1],
          borderAlpha:small?.85:.62,borderWidth:1.1,pointerLight:false,cursorLight:false,
          screenX:r.left+w/2,screenY:r.top+h/2,
          refraction:{
            paint(back) { back.save();back.scale(w/r.width,h/r.height);backdrop(back,r,id);back.restore(); },
            refract:16,magnify:1.04,dispersion:.06,blurCenter:0,blurEdge:0,
            frost:tab?.44:small?.23:mist?.57:.22,blur:mist?(small?2.4:6):.55,
            bezel:{depth:d*(small?.4:.21),bend:d*(.26+.11*press),zoom:1.035+.1*press,split:.078,shine:.96}
          }
        };
      },
      drawn() { host.classList.add('ready'); },
      lost() { if(!lost){ lost=true; redraw(); } }
    };
    views.push(view); engine.add(view);
  }
  function slide(id,to,immediate=false) {
    const el=$(id);
    let item=slides.find(s=>s.el===el);
    if (!item) {item={el,x:to,v:0,to,frame:0};slides.push(item);}
    item.to=to;
    cancelAnimationFrame(item.frame);
    let prev=performance.now();
    function advance(now) {
      const moving=!immediate && !still() && window.study_engine &&
        study_engine.stepSpring(item,item.to,{omega:22,zeta:.76},Math.max(.001,Math.min(.05,(now-prev)/1000))*tempo());
      prev=now;
      if (!moving) {item.x=item.to;item.v=0;}
      // Stretch briefly along travel. Keep the native target and hit area stationary.
      const stretch=moving ? Math.min(.20,Math.abs(item.v)/(id==='tab'?7000:2400)) : 0;
      el.style.transform='translateX('+item.x+'px) scale('+(1+stretch)+','+(1-stretch*.42)+')';
      invalidate(id);
      if(moving) item.frame=requestAnimationFrame(advance);
    }
    advance(prev);
  }
  function position(reset=false) {
    slide('knob',looping()?27:-1,reset);
    slide('tab',scenes.findIndex(s=>s.checked)*($('scenes').clientWidth-10)/3,reset);
  }
  function selectScene() {
    const i=scenes.findIndex(s=>s.checked), input=scenes[i];
    scene=stage.dataset.scene=input.value;
    $('sceneTitle').textContent=input.nextElementSibling.textContent;
    $('hint').textContent=hints[scene]; $('number').textContent='0'+(i+1)+' / 03';
    $('download').href=photo.src=StudyPhotos[scene];
    $('download').download=scene+'.png';
    position(); invalidate();
  }
  function progress(ms) {
    elapsed=Math.max(0,Math.min(duration,ms));
    const value=Math.round(elapsed*100/duration);
    seek.value=value; $('progress').textContent=value+'%';
    seek.setAttribute('aria-valuetext',value+'%');
    track.style.setProperty('--fraction',elapsed/duration);
    invalidate('thumb');
  }
  function run(on) {
    cancelAnimationFrame(ticking); ticking=0;
    play.classList.toggle('playing',on);
    play.setAttribute('aria-label',on?'暂停演示':'播放演示');
    if (!on) return;
    if (elapsed>=duration) progress(0);
    last=performance.now();
    function move(time) {
      if (time-last >= (still()? 600:24)) {
        const ms=elapsed+(time-last);last=time;
        progress(looping()?ms%duration:ms);
        if (elapsed>=duration) {run(false);return;}
      }
      ticking=requestAnimationFrame(move);
    }
    ticking=requestAnimationFrame(move);
  }
  function hold(id,on) { $(id).classList.toggle('held',on);invalidate(id); }
  function end(cancel, pointerId) {
    if (dragging && pointerId!==undefined && dragging.id!==pointerId) return;
    for(const id of ['thumb','play','knob','tab']) hold(id,false);
    if (dragging && (cancel || dragging.cancelled)) progress(dragging.start);
    dragging=null;
  }
  for(const [el,id] of [[play,'play'],[loop,'knob'],[$('scenes'),'tab']]) {
    el.addEventListener('pointerdown',()=>hold(id,true));
    el.addEventListener('keydown',e=>{if(e.key===' ' || e.key==='Enter') hold(id,true);});
    el.addEventListener('keyup',()=>hold(id,false));
    el.addEventListener('focusout',()=>hold(id,false));
  }
  seek.addEventListener('pointerdown',e=>{
    if (e.button!==0 || !e.isPrimary) return;
    run(false); dragging={id:e.pointerId,start:elapsed,cancelled:false};hold('thumb',true);
  });
  seek.addEventListener('input',()=>{
    run(false);
    // Native range inputs may continue producing events while the mouse is held after Escape.
    progress(dragging?.cancelled ? dragging.start : +seek.value*duration/100);
  });
  window.addEventListener('pointerup',e=>end(false,e.pointerId));
  window.addEventListener('pointercancel',e=>end(true,e.pointerId));
  window.addEventListener('blur',()=>end(true));
  window.addEventListener('keydown',e=>{
    if(e.key!=='Escape') return;
    if(dragging) {
      dragging.cancelled=true;
      progress(dragging.start);
      hold('thumb',false);
    }
    release(e);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){end(true);run(false);}});
  play.onclick=()=>run(!ticking);
  loop.onclick=()=>{
    loop.setAttribute('aria-checked',String(!looping()));
    $('loopState').textContent=looping()?'循环开':'循环关';
    position();
  };
  const strip=$('scenes');
  strip.onchange=selectScene;
  // Keep native radio semantics for taps and keys. Only capture a horizontal drag.
  let swipe=null, swallow=false;
  strip.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    swallow=false;
    swipe={id:e.pointerId,x:e.clientX,y:e.clientY,index:scenes.findIndex(el=>el.checked),active:false};
  });
  strip.addEventListener('pointermove',e=>{
    if(!swipe || swipe.id!==e.pointerId) return;
    const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
    if(!swipe.active && Math.abs(dy)>Math.abs(dx) && Math.abs(dy)>7) {swipe=null;return;}
    if(!swipe.active && Math.abs(dx)>7) {
      strip.setPointerCapture(e.pointerId);
      swipe.active=true;
    }
    if(!swipe.active) return;
    const width=(strip.clientWidth-10)/3;
    const offset=Math.max(0,Math.min(2,swipe.index+dx/width));
    swipe.next=Math.round(offset);
    slide('tab',width*offset,true);
  });
  strip.addEventListener('click',e=>{
    if(swallow && e.detail) {e.preventDefault();swallow=false;}
  },true);
  function release(e) {
    const drag=swipe;
    if(!drag || (e.pointerId!==undefined && e.pointerId!==drag.id)) return;
    swipe=null;
    if(!drag.active) return;
    hold('tab',false);
    swallow=true;
    if(e.type==='pointerup') {
      scenes[drag.next].checked=true;
      scenes[drag.next].focus({preventScroll:true});
      selectScene();
    } else position();
  }
  for(const event of ['pointerup','pointercancel','blur']) window.addEventListener(event,release);
  // Touch starts with implicit capture on the label's child. Its bubbled loss
  // during the handoff to the strip must not cancel a valid horizontal drag.
  strip.addEventListener('lostpointercapture',e=>{if(e.target===strip) release(e);});
  $('finish').onchange=e=>{finish=e.target.value;redraw();};
  let manualStill=false;
  $('still').onchange=()=>{manualStill=$('still').checked;position(true);redraw();};
  function media() {
    systemSolid=opaque.matches || forced.matches;
    $('still').disabled=reduce.matches;
    $('still').checked=reduce.matches || manualStill;
    position(true);redraw();
  }
  for (const mq of [reduce,opaque,forced]) mq.addEventListener('change',media);
  photo.onload=()=>invalidate();
  photo.onerror=()=>{lost=true;redraw();$('status').textContent='底景未载入 · 实色控件';};
  const requested=document.body.dataset;
  const firstScene=scenes.find(s=>s.value===requested.scene);
  if(firstScene) firstScene.checked=true;
  if(finishes.some(f=>f.value===requested.finish)) finish=requested.finish;
  selectScene();
  try { engine=window.study_engine?.getGlassEngine(); } catch { engine=null; }
  if(engine) stage.querySelectorAll('.lens').forEach(mount);
  new ResizeObserver(()=>{position(true);invalidate();}).observe(stage);
  media(); progress(elapsed);
})();
