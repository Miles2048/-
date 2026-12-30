/* 退潮之前 · 播放器。阅读位置用完整的分支路径和原始行号表示，回退与跳转都能重建笔记。 */
(() => {
  'use strict';
  const {$,$$,icon,label,parts,src,two,human,esc,toast,ask,pref,preferences,storage,music,cue}=UI;
  const book=VN.compile(), stage=$('#stage'), scene=$('#scene'), talk=$('#talk'), panel=$('#panel');
  let s=null,ctx=null,atHome=true,auto=false,typing=0,autoTimer=0,cardTimer=0,noticeTimer=0,renderNo=0;
  let finishType=null, lastArt='', stillNo=0, epoch=0;
  let metrics=storage.read('seen',{pages:[],images:[],ends:[],solved:[]});
  const seen={};
  for(const key of ['pages','images','ends','solved'])seen[key]=new Set(metrics[key]||[]);
  seen.images.add('cover');
  const flush=()=>storage.write('seen',Object.fromEntries(Object.entries(seen).map(([k,v])=>[k,[...v]])));
  let slots=storage.read('slots',{});
  const recent=()=>slots.auto?.s;
  function save(key='auto',state=s){
    if(!state)return;
    slots[key]={s:structuredClone(state),time:Date.now()};
    storage.write('slots',slots);
  }
  function importData(source){
    if(source?.title!=='before-low-tide'||source.format!==1||!source.slots)throw Error('存档版本不符');
    const incoming={};
    for(const k of ['auto','jump','previous','1','2','3','4','5','6']){
      const slot=source.slots[k];
      if(!slot)continue;
      if(!book.validState(slot.s))throw Error('分支损坏');
      const st=slot.s;
      incoming[k]={s:{path:st.path.map(({id,via})=>({id,via})),phase:st.phase,line:st.line},time:Number(slot.time)||Date.now()};
    }
    if(!Object.keys(incoming).length)throw Error('没有阅读记录');
    return ()=>{
      for(const key of Object.keys(seen))if(Array.isArray(source.seen?.[key]))for(const v of source.seen[key])if(typeof v==='string'&&v.length<64)seen[key].add(v);
      slots=incoming;storage.write('slots',slots);flush();title();
    };
  }
  function exportData(){
    const obj={title:'before-low-tide',format:1,slots,seen:Object.fromEntries(Object.entries(seen).map(([k,v])=>[k,[...v]]))};
    const url=URL.createObjectURL(new Blob([JSON.stringify(obj)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='退潮之前-存档-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  function stop(){
    ++epoch;clearTimeout(typing);clearTimeout(autoTimer);clearTimeout(cardTimer);clearTimeout(noticeTimer);
    finishType=null;
    $('#card').hidden=true;$('#newClue').hidden=true;$('#toast').hidden=true;
  }
  function autoplay(on){
    auto=!!on;
    $('#auto').classList.toggle('on',auto);$('#auto').setAttribute('aria-pressed',String(auto));
    schedule();
  }
  function schedule(){
    clearTimeout(autoTimer);
    if(auto&&!atHome&&!document.hidden&&!$('dialog[open]')&&s.phase==='text'&&!finishType&&$('#card').hidden&&!stage.classList.contains('clean')){
      const length=ctx.node.lines[s.line].text.length;
      autoTimer=setTimeout(()=>advance(true),Math.max(900,(880+length*(pref.type?62:118))*pref.delay));
    }
  }
  function title(){
    if(panel.open)panel.close();
    stop();atHome=true;autoplay(false);ctx=s=null;lastArt='';++stillNo;
    stage.className='home';$('#play').hidden=true;$('#home').hidden=false;
    scene.replaceChildren();$('#puzzle').replaceChildren();$('#choices').replaceChildren();
    const progress=recent(),canResume=book.validState(progress);
    $('#resume').hidden=!canResume;
    $('#start').classList.toggle('primary',!canResume);
    $('#start').lastChild.textContent=canResume?'新游戏':'开始游戏';
    $('#meter').textContent=two(book.endings.filter(e=>seen.ends.has(e.id)).length)+' / '+two(book.endings.length);
    music('tide');document.title='退潮之前 · Before Low Tide';
  }
  function enter(){
    if(panel.open)panel.close();
    stage.className='playing';$('#play').hidden=false;$('#home').hidden=true;
    atHome=false;autoplay(false);
  }
  function load(state){
    if(!book.validState(state)){toast('这份存档与故事版本不匹配。');return}
    enter();s=structuredClone(state);paint({silent:true,full:true});
  }
  function resumeSlot(k){if(slots[k])load(slots[k].s)}
  function restart(){
    if(recent())save('previous',recent());
    enter();s={path:[{id:book.first,via:0}],line:0,phase:'text'};
    paint({intro:false});
  }
  function jump(id,line=-1,phase='text',itinerary=null){
    const path=book.solve(id,itinerary||s?.path||recent()?.path||[],line);
    if(!path){toast('该页需要的路径不存在。');return false}
    const data=book.trace(path);
    if(recent())save('jump',recent());
    enter();
    const pick=line===-1?data.lines[0]:data.lines.find(l=>l.index===line);
    s={path,line:phase==='text'?pick.index:data.lines.at(-1).index,phase};
    paint({full:true,silent:phase!=='text'});
    return true;
  }
  function go(edge){
    if(!edge||!book.next(ctx.node,ctx.flags).includes(edge))return;
    const prev=ctx.node;
    s.path.push({id:edge.to,via:edge.index});
    s.phase='text';s.line=0;
    paint({intro:prev.ch!==book.nodes[edge.to].ch});
  }
  function pick(index){
    if(!atHome&&s.phase==='choice'){
      const edge=ctx.node.choices[index];
      if(edge)go(edge);
    }
  }
  function back(){
    if(atHome)return;
    if(stage.classList.contains('clean')){hide();return}
    if(!$('#card').hidden){releaseCard();return}
    autoplay(false);
    if(s.phase!=='text')s.phase='text';
    else {
      const earlier=ctx.lines.filter(l=>l.index<s.line);
      if(earlier.length)s.line=earlier.at(-1).index;
      else if(s.path.length>1){
        s.path.pop();
        const prev=book.trace(s.path);
        s.line=prev.lines.at(-1).index;
        s.phase=prev.node.kind==='choice'?'choice':'text';
      }else return;
    }
    paint({full:true,silent:true});
  }
  function rewind(){
    if(atHome)return;
    for(let i=s.path.length-2;i>=0;i--){
      const n=book.nodes[s.path[i].id];
      if(n.kind==='choice'){
        s.path=s.path.slice(0,i+1);s.line=book.trace(s.path).lines.at(-1).index;s.phase='choice';
        autoplay(false);paint({full:true,silent:true});return;
      }
    }
    back();
  }
  function advance(fromAuto=false){
    if(atHome||$('dialog[open]'))return;
    if(stage.classList.contains('clean')){hide();return}
    if(!$('#card').hidden){releaseCard();return}
    if(s.phase!=='text')return;
    if(finishType){finishType();return}
    if(!fromAuto&&auto)autoplay(false);
    const line=ctx.lines.find(x=>x.index>s.line);
    if(line){s.line=line.index;paint();return}
    if(ctx.node.kind==='next'){go(book.next(ctx.node,ctx.flags)[0]);return}
    s.phase=ctx.node.kind;
    autoplay(false);paint({silent:true,full:true});
  }
  // 只跨过实际读完的页。到未看过的条件句、调查或选项时停下，不替玩家作决定。
  function skipRead(){
    if(atHome||$('dialog[open]'))return;
    if(stage.classList.contains('clean')){hide();return}
    if(!$('#card').hidden){releaseCard();return}
    if(s.phase!=='text'){toast('请先处理当前的抉择或调查。',1500);return}
    autoplay(false);
    const read=seen.pages.has(ctx.node.id+'.'+s.line);
    if(finishType)finishType();
    if(!read){toast('这里是首次阅读。',1300);return}
    const target=structuredClone(s);
    let cursor=ctx,count=0;
    seek: while(cursor){
      for(const row of cursor.lines){
        if(row.index<target.line)continue;
        target.line=row.index;
        if(!seen.pages.has(cursor.node.id+'.'+row.index))break seek;
        count++;
      }
      if(cursor.node.kind!=='next'){target.phase=cursor.node.kind;break}
      const all=book.trace(target.path),edge=book.next(all.node,all.flags)[0];
      target.path.push({id:edge.to,via:edge.index});
      target.line=0;
      cursor=book.trace(target.path);
    }
    if(!count||!book.validState(target))return;
    save('jump',s);s=target;paint({silent:false,full:s.phase!=='text'});
    if(s.phase==='text'&&!ctx.lines.find(l=>l.index===s.line)?.clues.length)toast('跳过 '+count+' 页已读内容',1350);
  }
  function hide(){
    if(atHome)return;
    if(!$('#card').hidden)releaseCard();
    if(finishType)finishType();
    stage.classList.toggle('clean');
    if(stage.classList.contains('clean'))autoplay(false);
  }
  function mode(){
    pref.type=!pref.type;preferences();if(!pref.type&&finishType)finishType();
    toast(pref.type?'逐字显示':'整句显示',1000);
  }
  function words(line,full,done){
    const box=$('#dialogue');box.replaceChildren();$('#readout').textContent=line.text;
    const items=[];
    // 花体连续书写，名字作为整体出现，文字完整预排版避免逐字时跳行。
    for(const [k,part] of parts(line.text).entries()){
      if(!part)continue;
      for(const seg of (k%2?[part]:Array.from(part))){
        const span=document.createElement('span');span.textContent=seg;
        if(k%2)span.className='signature';
        if(!full&&pref.type)span.classList.add('soon');
        items.push(span);box.append(span);
      }
    }
    $('#next').classList.remove('waiting');
    if(full||!pref.type){done();return}
    const guard=epoch;
    let i=0;
    finishType=()=>{
      if(epoch!==guard)return;
      clearTimeout(typing);finishType=null;
      for(const item of items)item.classList.remove('soon');
      done();
    };
    function tick(){
      if(guard!==epoch||!finishType)return;
      const item=items[i++];item?.classList.remove('soon');
      if(i>=items.length){finishType();return}
      typing=setTimeout(tick,pref.speed*(/[，。？！……]/.test(item.textContent)?2:.98));
    }
    tick();
  }
  function seenLine(l,notify){
    const key=ctx.node.id+'.'+l.index;
    const first=!seen.pages.has(key);
    seen.pages.add(key);
    if(first)flush();
    if(notify&&l.clues.length){
      const a=$('#newClue');
      a.innerHTML=icon('book')+'<span>已记录　'+label(l.clues[0].title)+'</span>';a.hidden=false;
      noticeTimer=setTimeout(()=>a.hidden=true,3400);
    }
    $('#next').classList.add('waiting');schedule();
  }
  // 选项随构图避开面孔。双人近景横排，侧身人像留出一侧。
  const placement={h_truth:'right',h_wall:'right',h_rope:'right',d_dawn:'left',n_tower:'left',
    d_note:'low',d_radio:'low',hi_smile:'low',hj_rain:'low',vj_argue:'low',dj_sign:'low'};
  new ResizeObserver(entries=>{
    const height=entries[0]?.contentRect.height||0;
    stage.style.setProperty('--caption-height',height+'px');
  }).observe(talk);
  function shot(pic,node){
    const art=ART.images[pic];
    const bg=art?.portrait?ART.backdrop(node,pic):'';
    const key=pic+'|'+bg;
    stage.classList.toggle('portrait',!!bg);
    stage.dataset.placement=placement[pic]||'';
    stage.dataset.finale=({h_future:'right',j_dawn:'right',dj_sign:'low',hj_encore:'low',hdj_boat:'low'})[pic]||'';
    if(key===lastArt)return;
    lastArt=key;const no=++stillNo;
    const layer=document.createElement('div');layer.className='frame'+(bg?' portrait-shot':'');
    if(!bg)layer.style.setProperty('--letterbox','url("../'+src(pic)+'")');
    if(bg){
      const room=new Image();room.className='room';room.alt='';room.src=src(bg);layer.append(room);
      const edge=document.createElement('div');edge.className='edge';layer.append(edge);
    }
    const photo=new Image();photo.alt=art?.title||'';photo.className='photo';photo.src=src(pic);layer.append(photo);
    function commit(){
      if(no!==stillNo)return;
      const prev=[...scene.children];scene.append(layer);
      const delay=pref.fx&&prev.length?410:0;
      if(!delay)prev.forEach(el=>el.remove());
      else{layer.classList.add('cross');setTimeout(()=>prev.forEach(el=>el.remove()),delay)}
    }
    if(photo.complete&&photo.naturalWidth)commit();else photo.onload=commit;
    photo.onerror=()=>{if(no===stillNo){toast('找不到本地剧照 '+pic);photo.onerror=null;photo.src=src('island')}};
  }
  let cache=[];
  function prepare(){
    const pics=ctx.lines.filter(l=>l.index>s.line).map(l=>l.pic);
    for(const e of book.next(ctx.node,ctx.flags))pics.push(book.nodes[e.to].art);
    const ids=[...new Set(pics)].slice(0,3);
    cache=ids.map(pic=>cache.find(x=>x.id===pic)||Object.assign(new Image(),{src:src(pic),id:pic}));
  }
  function releaseCard(){
    clearTimeout(cardTimer);$('#card').hidden=true;
    if(cardCallback){let fn=cardCallback;cardCallback=null;fn()}
  }
  let cardCallback=null;
  function paint({intro=false,full=false,silent=false}={}){
    stop();cardCallback=null;
    ctx=book.trace(s.path,s.line);
    const {node,lines}=ctx;
    let line=lines.find(l=>l.index===s.line);
    if(!line){line=lines[0];s.line=line.index}
    const phase=s.phase;
    stage.dataset.phase=phase;
    stage.classList.remove('clean');
    $('#clock').textContent=node.time;
    $('#place').textContent=node.place;
    $('#part').innerHTML=label(node.ch.number+' · '+node.ch.title);
    $('#pov').innerHTML=label(human(node.pov));
    $('#back').disabled=s.path.length===1&&s.line===0&&phase==='text';
    $('#speaker').innerHTML=label(human(line.who));
    talk.classList.toggle('narrating',line.who==='-');
    talk.hidden=!['text','choice'].includes(phase);
    for(const [sel,key] of [['#choices','choice'],['#puzzle','puzzle'],['#ending','end']]){
      const el=$(sel);el.hidden=phase!==key;el.replaceChildren();
    }
    const artid=phase==='puzzle'?Puzzles.items[node.puzzle].image:line.pic;
    shot(artid,node);seen.images.add(artid);
    music(node.music);prepare();save();
    if(phase==='end'){
      const e=node.end;seen.ends.add(e.id);flush();
      $('#ending').innerHTML='<div class="overline">'+label(e.kind)+'　/　'+two(e.index+1)+'　·　'+two(book.endings.length)+'</div><h2>'+label(e.title)+'</h2><p>'+label(e.desc)+'</p><div class="button-row"><button id="rewind" class="primary">'+icon('back')+'回到抉择</button><button data-panel="tree">'+icon('tree')+'剧情树</button><button data-panel="ends">结局回廊</button><button id="toTitle">主菜单</button></div>';
      $('#rewind').onclick=rewind;$('#toTitle').onclick=title;
    }else if(phase==='puzzle'){
      flush();
      const session=epoch;
      Puzzles.play(node.puzzle,$('#puzzle'),result=>{
        if(epoch!==session||s.phase!=='puzzle')return;
        if(result==='solved'){seen.solved.add(node.puzzle);flush()}
        go(node.edges[0]);
      },ctx);
    }else if(phase==='choice'){
      words(line,true,()=>{});
      $('#choices').innerHTML=node.choices.map((e,i)=>'<button data-pick="'+i+'"><small>'+two(i+1)+'</small><span>'+label(e.text)+'</span>'+icon('right')+'</button>').join('');
    }else{
      const speak=()=>{
        if(!silent&&line.sound)cue(line.sound);
        words(line,full,()=>seenLine(line,!silent));
      };
      if(intro&&pref.intros){
        const c=$('#card');c.hidden=false;
        c.innerHTML='<img src="engine/shell.svg" alt=""><span class="overline">'+esc(node.ch.number)+'</span><h2>'+label(node.ch.title)+'</h2><div>'+label(human(node.pov))+'</div>';
        cardCallback=speak;cardTimer=setTimeout(releaseCard,pref.fx?1980:1100);
      }else speak();
    }
    document.title=node.ch.number+' · '+node.ch.title+' ─ 退潮之前';renderNo++;
  }
  function openPanel(id){
    if(stage.classList.contains('clean'))hide();
    if(finishType)finishType();
    if(!$('#card').hidden)releaseCard();
    if(finishType)finishType();
    autoplay(false);Panels.show(id);
  }
  $('#start').onclick=restart;$('#resume').onclick=()=>resumeSlot('auto');$('#homeKey').onclick=title;
  $('#back').onclick=back;$('#auto').onclick=()=>{
    if(s?.phase!=='text'){toast('请先完成这次抉择或调查。');return}
    autoplay(!auto);
  };
  $('#hide').onclick=hide;$('#mode').onclick=mode;$('#skipRead').onclick=skipRead;
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(button?.dataset.panel){openPanel(button.dataset.panel);return}
    if(button?.dataset.pick!=null){pick(+button.dataset.pick);return}
    if(atHome||button?.id==='hide'||!stage.contains(e.target))return;
    if(stage.classList.contains('clean')){hide();return}
    if(button&&button.id!=='next')return;
    if(e.target.closest('#toolbar,#system,.slate,#puzzle,#ending,#choices'))return;
    advance();
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
    const k=e.key.toLowerCase();
    if($('dialog[open]'))return;
    if(k==='tab')return;
    if(e.target.matches('input,textarea,select'))return;
    if(e.target.closest('button:focus-visible')&&['enter',' '].includes(k)&&document.body.classList.contains('keynav'))return;
    if(e.repeat&&k!=='arrowright'){if([' ','enter','arrowleft'].includes(k))e.preventDefault();return}
    if(k==='f')$('#full').click();
    else if(k==='v')$('#audioKey').click();
    else if(k==='m')openPanel('tree');
    else if(k==='s')openPanel('saves');
    else if(k==='escape'){
      if(stage.classList.contains('clean'))hide();else openPanel('settings');
    }else if(atHome){
      if(k==='enter'||k===' '){if($('#resume').hidden)restart();else resumeSlot('auto')}else return;
    }else if(k==='h')hide();
    else if(stage.classList.contains('clean'))hide();
    else if(k==='l')openPanel('log');
    else if(k==='b')openPanel('clues');
    else if(k==='t')mode();
    else if(k==='k')skipRead();
    else if(k==='a')$('#auto').click();
    else if(k==='arrowleft'||k==='backspace')back();
    else if(k===' '||k==='enter'||k==='arrowright')advance();
    else if(/^[1-9]$/.test(k))pick(+k-1);
    else return;
    e.preventDefault();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Tab')document.body.classList.add('keynav')});
  document.addEventListener('pointerdown',()=>document.body.classList.remove('keynav'));
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('pagehide',flush);
  globalThis.Game={
    get s(){return s},get ctx(){return ctx},get home(){return atHome},get slots(){return slots},
    get renderNo(){return renderNo},get auto(){return auto},get typing(){return !!finishType},
    seen,save,load,resumeSlot,jump,title,restart,advance,back,rewind,pick,go,hide,skipRead,openPanel,exportData,importData,autoplay,schedule
  };
  title();
})();
