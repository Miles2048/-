/* 只使用本地文件。所有对话、按钮、地图与手记共用一套人名排版。 */
(() => {
  'use strict';
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const esc=txt=>String(txt??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
  const parts=txt=>String(txt??'').split(/(Harley Quinn|Harley|Quinn|Diana|Jill|Vera|Iris|Mina|Noel)/g);
  const label=txt=>parts(txt).map((s,i)=>i%2?'<span class="signature">'+esc(s)+'</span>':esc(s)).join('');
  const human=code=>VN.names[code]??code;
  const src=key=>'assets/'+key+'.png';
  const two=x=>String(x).padStart(2,'0');
  const sections={
    play:'<path d="M6.5 4 20 12 6.5 20Z" fill="currentColor"/>',
    resume:'<path d="M4.6 4.5 16 12 4.6 19.5Z" fill="currentColor"/><path d="M19.5 4v16"/>',
    cast:'<path d="M2.5 20c0-4 3-7 7-7s7 3 7 7M15 13c4 0 6.5 3 6.5 7m-6-17a4 4 0 1 1 0 8"/><circle cx="9.5" cy="7" r="4"/>',
    gallery:'<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 16 6-6 7 9m-3-3 4-4 4 4"/><circle cx="16" cy="9" r="1.25"/>',
    diamond:'<path d="M12 2.5 16 8l-4 5.5L8 8ZM5.5 10 10 16l-4.5 6L1 16Zm13 0 4.5 6-4.5 6L14 16Z"/>',
    gear:'<path d="M3 6h4m4 0h10M3 12h11m4 0h3M3 18h3m4 0h11"/><circle cx="9" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
    full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
    small:'<path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/>',
    x:'<path d="m5 5 14 14m0-14L5 19"/>',
    back:'<path d="M9 5 2 12l7 7M3 12h12a6 6 0 0 1 6 6"/>',
    history:'<path d="M4 5v5h5m-5 0a8.6 8.6 0 1 1 1.5 8M12 7v5l3 2"/>',
    right:'<path d="m9 4 8 8-8 8"/>',
    fast:'<path d="M3 5l8 7-8 7zm9 0 8 7-8 7z" fill="currentColor"/><path d="M21.5 5v14"/>',
    eye:'<path d="M2 12c5-9 15-9 20 0-5 9-15 9-20 0Z"/><circle cx="12" cy="12" r="3.1"/>',
    type:'<path d="M3 7V4h12v3M9 4v16m-4 0h8M17 11h5m-2.5 0v9m-2.5 0h5"/>',
    home:'<path d="M3 10 12 3l9 7v11h-7v-7h-4v7H3Z"/>',
    tree:'<rect x="9" y="2" width="6" height="5" rx=".7"/><path d="M12 7v4M5 16v-5h14v5"/><rect x="2" y="16" width="6" height="5" rx=".7"/><rect x="16" y="16" width="6" height="5" rx=".7"/>',
    save:'<path d="M4 3h12l4 4v14H4ZM8 3v6h8V3m-8 18v-8h8v8"/>',
    auto:'<path d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Z"/><path d="M10 8v8l6-4Z" fill="currentColor"/>',
    book:'<path d="M6 3h13v18H6a2 2 0 0 1 0-4h13M4 19V5q0-2 2-2m3 0v14m3-10h4"/>',
    sound:'<path d="M3 9h4l5-5v16l-5-5H3Zm12-1q4 4 0 8M18 5q7 7 0 14"/>',
    mute:'<path d="M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    plus:'<path d="M12 3v18M3 12h18"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6m-14-11h6m-3-3v6"/>',
    list:'<path d="M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
    pin:'<circle cx="12" cy="10" r="3"/><path d="M12 22c1-1 8-8 8-12A8 8 0 0 0 4 10c0 4 7 11 8 12Z"/>'
  };
  const icon=key=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(sections[key]||'')+'</svg>';
  $$('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  let notice;
  function toast(txt,time=2100){
    const t=$('#toast');t.hidden=false;t.innerHTML=label(txt);clearTimeout(notice);
    notice=setTimeout(()=>{t.hidden=true},time);
  }
  function ask(head,msg,ok,cb){
    const d=$('#confirm');$('#askTitle').textContent=head;$('#question').innerHTML=label(msg);
    $('#no').onclick=()=>d.close();
    $('#yes').textContent=ok;
    $('#yes').onclick=()=>{d.close();cb()};
    d.showModal();
  }
  const storeKey='before-low-tide.v1.';
  const transient=new Map();
  const storage={
    local:true,
    read(key,def=null){
      try{
        const s=transient.get(key)??localStorage.getItem(storeKey+key);
        return s?JSON.parse(s):def;
      }catch{this.local=false;return def}
    },
    write(key,obj){
      const s=JSON.stringify(obj);
      try{localStorage.setItem(storeKey+key,s);transient.delete(key)}
      catch{if(this.local)toast('浏览器未允许本地存储，本次进度可在存读档中导出。',4300);this.local=false;transient.set(key,s)}
    }
  };
  const pref=Object.assign({type:true,speed:32,delay:1,scale:1,fx:true,volume:0.48,sfx:0.5,sound:true,intros:true},storage.read('prefs',{}));
  function preferences(){
    document.body.classList.toggle('still',!pref.fx);
    document.documentElement.style.setProperty('--reading',pref.scale);
    $('#audioKey').innerHTML=icon(pref.sound?'sound':'mute');
    $('#audioKey').setAttribute('aria-pressed',String(pref.sound));
    $('#mode span').textContent=pref.type?'逐字':'整句';
    storage.write('prefs',pref);
  }
  // 本地 MP3 使用两个独立的音量通道，章节切换采用淡出淡入。
  let unlocked=false,current='',timer=0;
  const tracks=new Map(), effects=new Set();
  function track(id,loop){
    const a=new Audio('audio/'+id+'.mp3');
    a.loop=loop;a.volume=0;
    return a;
  }
  function update(){
    clearTimeout(timer);
    let more=false;
    for(const [id,a] of tracks){
      const target=unlocked&&id===current&&pref.sound&&!document.hidden?Number(pref.volume):0;
      if(target>0&&a.paused&&!a._attempt){
        a._attempt=true;
        a.play().catch(()=>{unlocked=false}).finally(()=>{a._attempt=false});
      }
      const d=target-a.volume;
      if(Math.abs(d)<.003){a.volume=target;if(!target&&!a.paused)a.pause()}
      else{a.volume=Math.max(0,Math.min(1,a.volume+.145*d));more=true}
    }
    for(const s of effects)s.volume=pref.sound&&!document.hidden?Number(pref.sfx):0;
    if(more)timer=setTimeout(update,40);
  }
  function music(id){
    if(id===current)return;
    current=id;
    if(id&&id!=='silent'&&!tracks.has(id))tracks.set(id,track(id,true));
    update();
  }
  function cue(id){
    if(!id||!pref.sound||!unlocked||document.hidden)return;
    for(const old of effects)if(old._cue===id){old.pause();effects.delete(old)}
    const a=track(id,false);a._cue=id;a.volume=Number(pref.sfx);effects.add(a);
    a.onended=()=>effects.delete(a);a.play().catch(()=>effects.delete(a));
  }
  function activate(){
    if(!unlocked){unlocked=true;update()}
  }
  document.addEventListener('pointerdown',activate,true);
  document.addEventListener('keydown',activate,true);
  document.addEventListener('visibilitychange',update);
  $('#audioKey').onclick=()=>{pref.sound=!pref.sound;preferences();update()};
  $('#full').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{toast('浏览器未允许全屏，可试试 F11。')}
  };
  document.addEventListener('fullscreenchange',()=>$('#full').innerHTML=icon(document.fullscreenElement?'small':'full'));
  preferences();
  globalThis.UI={$, $$, esc,parts,label,human,src,two,icon,toast,ask,pref,preferences,storage,music,cue,update,activate};
})();
