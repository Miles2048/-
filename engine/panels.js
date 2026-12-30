/* 退潮之前 · 导航、剧情树、回看与收藏 */
(() => {
  'use strict';
  const {$,$$,icon,label,esc,human,src,two,pref,preferences,storage,update,ask}=UI;
  const panel=$('#panel'),content=$('#content'),act=$('#panelActions'),foot=$('#panelFooter'),picture=$('#picture');
  const G=Game, B=VN, A=ART;
  const section={
    settings:['放映设置','OPTIONS'],tree:['剧情树','ROUTES'],cast:['人物志','THE CAST'],ends:['结局回廊','FINALES'],
    saves:['存读档','BOOKMARKS'],gallery:['剧照集','STILLS'],log:['对话记录','HISTORY'],clues:['调查笔记','EVIDENCE']
  };
  const path=()=>G.s?.path||G.slots.auto?.s.path||[];
  const current=()=>B.nodes[path().at(-1)?.id];
  const viewed=n=>n.lines.some(l=>G.seen.pages.has(n.id+'.'+l.index));
  const tag=(s='')=>'<span class="tag">'+label(s)+'</span>';
  const img=(id,attr='')=>'<img alt="" loading="lazy" decoding="async" src="'+src(id)+'" '+attr+'>';
  let name='',tab='',graphChapter='',graphY=0,pics=[],picIndex=0,showAll=false,castMember='d',endingSpoilers=false;
  const tabs=(items,key,prop='tab')=>'<nav class="tabs">'+items.map(([id,text])=>'<button data-'+prop+'="'+esc(id)+'" class="'+(String(key)===String(id)?'active':'')+'">'+label(text)+'</button>').join('')+'</nav>';
  const btn=(title,attr,ic='')=>'<button class="secondary" '+attr+'>'+(ic?icon(ic):'')+label(title)+'</button>';
  function show(id,opts={}){
    if(!section[id])return;
    if(!panel.open)panel.showModal();
    panel.className=id;name=id;tab=opts.tab||'';
    const [cn,en]=section[id];$('#heading').textContent=cn;$('#eyebrow').textContent=en;
    content.replaceChildren();content.scrollTop=0;act.replaceChildren();foot.replaceChildren();
    if(id==='tree'){graphY=0;tree(opts.chapter||current()?.ch.id||B.first[0])}
    if(id==='settings')settings();
    if(id==='saves')saves();
    if(id==='cast')cast(opts.code||castMember);
    if(id==='ends')ends();
    if(id==='clues')notes();
    if(id==='gallery')gallery(tab||'all');
    if(id==='log')log();
  }
  function tree(chid,restore=false){
    graphChapter=chid;
    const ch=B.chapters.find(c=>c.id===chid)||B.chapters[0];
    const active=current(),route=path().map(p=>p.id);
    const rows=[];
    for(const n of ch.nodes){(rows[n.depth]||=[]).push(n)}
    // 同层分出的子节点从左到右与现场的按钮顺序一致。
    for(const row of rows){
      const parents=new Set(row.flatMap(n=>n.from.filter(f=>f.edge.kind==='choice').map(f=>f.node)));
      for(const parent of parents){
        const idx=row.flatMap((n,i)=>parent.choices.some(e=>e.to===n.id)?[i]:[]);
        const dest=parent.choices.map(e=>B.nodes[e.to]).filter(n=>row.includes(n));
        if(idx.length===dest.length)idx.forEach((v,i)=>row[v]=dest[i]);
      }
    }
    const cols=Math.max(2,...rows.map(r=>r.length));
    const selected=B.chapters.findIndex(c=>c===ch);
    const p=B.chapters[selected-1],q=B.chapters[selected+1];
    const count=B.list.filter(viewed).length;
    act.innerHTML='<small class="counter">已看 '+count+' / '+B.list.length+' 节</small>'+
      btn('查找','data-search','search')+(active?btn('定位当前','data-locate','pin'):'')+btn('结局','data-panel="ends"','diamond');
    const rail='<nav class="rail">'+B.chapters.map(c=>{
      const have=c.nodes.filter(viewed).length;
      return '<button data-ch="'+c.id+'" class="'+(c===ch?'active ':'')+(c===active?.ch?'reading':'')+'"><small>'+esc(c.number)+'<em>'+have+' / '+c.nodes.length+'</em></small><b>'+label(c.title)+'</b></button>';
    }).join('')+'</nav>';
    const preview={a02:'green',a03:'v_bed',a04:'m_close',b11:'d_music',b13:'m_work',c04:'j_monitor',c10:'j_secret',
      d05:'d_glass',d13:'j_fear',d14:'hd_chase',e06:'ij_piano',e10:'j_confess',e02:'dj_map',e11:'d_whisper',e14:'dj_care',e15:'h_shh',
      f02:'kitchen',f03:'hi_photo',f04:'i_propose',f07:'h_contract',f08:'m_sign',f10:'h_tank',f11:'hi_pact',f14:'hi_joke',f15:'h_stage',f16:'i_signal',g03:'n_wait',g08:'h_debut',g11:'h_camera',
      g18:'h_swing',h11:'d_soaked',h16:'m_close',i09:'switchboard',i12:'d_peek',i15:'j_piano',j03:'h_mic',j12:'h_truth',
      k12:'h_letter',k15:'flood',l02:'pier',l05:'d_pier',l07:'n_tower',l16:'dj_tower',m04:'n_storm',m12:'h_fury',m16:'h_sun',z11:'d_desk'};
    function nodeCard(n){
      const onroute=route.includes(n.id),read=viewed(n),here=active===n;
      const options=n.from.filter(a=>a.edge.kind==='choice'),chosen=options.find(a=>route.includes(a.node.id))||options[0];
      let lo=n.end?.kind||({choice:n.choices.length+' 个选择',puzzle:'互动调查',next:n.checks.length?'条件分支':n.lines.length+' 页'})[n.kind];
      if(here)lo='阅读位置';
      const title=n.end?n.end.title:n.name;
      const marker=options.length>1&&!options.some(a=>route.includes(a.node.id))
        ?options.map(a=>a.node.id.toUpperCase()+' · '+two(B.buttonFor(a.node,a.edge.index)+1)).join('  /  ')
        :chosen?.edge.text||'';
      const detail=options.map(a=>a.node.id.toUpperCase()+' · '+two(B.buttonFor(a.node,a.edge.index)+1)+'  '+a.edge.text).join(' ／ ');
      const actn=n.kind==='puzzle'?'直接调查':n.kind==='choice'?'直接选择':n.kind==='end'?'查看结局':'';
      const note=marker?'<span class="via" title="'+esc(detail)+'">'+label(marker)+'</span>':'';
      return '<article data-node="'+n.id+'" class="knot '+(here?'here ':'')+(read?'seen ':'')+(onroute?'route ':'')+(n.end?'final ':'')+'">'+note+
        '<button class="node-jump" data-jump="'+n.id+'" title="跳到本节 · '+esc(title)+'">'+img(preview[n.id]||n.art)+
        '<span class="node-title"><small>'+esc(n.id.toUpperCase())+'　'+label(lo)+'</small><b>'+label(title)+'</b></span></button>'+
        '<div class="node-tools"><button data-pages="'+n.id+'">'+icon('list')+'逐页跳转</button>'+
        (actn?'<button data-jump="'+n.id+'" data-phase="'+n.kind+'">'+actn+icon('right')+'</button>':'<time>'+esc(n.time)+'</time>')+
        '</div></article>';
    }
    const nav=n=>n?'<button class="adjacent" data-ch="'+n.id+'">'+label(n.number+' · '+n.title)+icon('right')+'</button>':'';
    const graph='<div class="routes-scroll"><div class="routes" style="--cols:'+cols+'"><svg id="threads" aria-hidden="true"></svg>'+
      '<div class="chart-head">'+nav(p)+'<span>'+label(ch.number+'　'+ch.title)+'　'+label(human(ch.pov))+'</span></div>'+
      rows.map(row=>'<div class="level">'+row.map(nodeCard).join('')+'</div>').join('')+'<div class="chart-foot">'+nav(q)+'</div></div></div>';
    content.innerHTML='<div class="tree-frame">'+rail+graph+'</div>';
    foot.innerHTML='<span>点缩略图跳到该节，未读也可跳转。跳转前的位置会保留在存读档里。</span><span class="legend"><i></i>当前路径<i></i>已读<i></i>未读</span>';
    const map=$('.routes-scroll');
    $('.rail .active')?.scrollIntoView({block:'nearest',inline:'center'});
    connect();
    map.scrollLeft=(map.scrollWidth-map.clientWidth)/2;
    if(restore)map.scrollTop=graphY;
    else if(active?.ch===ch&&$('.knot.here')){
      const target=$('.knot.here').getBoundingClientRect(),frame=map.getBoundingClientRect();
      map.scrollTop+=target.top-frame.top+(target.height-map.clientHeight)*.5;
      map.scrollLeft+=target.left-frame.left+(target.width-map.clientWidth)*.5;
    }
  }
  function connect(){
    const root=$('.routes'),svg=$('#threads');
    if(!root||!svg)return;
    const active=path().map(p=>p.id);
    const bounds=root.getBoundingClientRect();
    const point=(el,top)=>{
      const r=el.getBoundingClientRect();
      return [r.left-bounds.left+r.width/2,(top?r.top:r.bottom)-bounds.top];
    };
    const lines=[];
    for(const box of $$('.knot')){
      const n=B.nodes[box.dataset.node];
      const [x,y]=point(box,false);
      for(const edge of n.edges){
        const dest=$('[data-node="'+edge.to+'"]');if(!dest)continue;
        const [dx,dy]=point(dest,true),i=active.indexOf(n.id),lit=i!==-1&&active[i+1]===edge.to;
        let d;
        if(B.nodes[edge.to].depth>n.depth+1){
          const elbow=x<bounds.width/2?Math.max(8,Math.min(x,dx)-box.offsetWidth*.59):Math.min(bounds.width-8,Math.max(x,dx)+box.offsetWidth*.59);
          d='M'+x+' '+y+' V'+(y+12)+' H'+elbow+' V'+(dy-20)+' H'+dx+' V'+dy;
        }else d='M'+x+' '+y+' V'+(y+(dy-y)*.38)+' H'+dx+' V'+dy;
        lines.push('<path d="'+d+'" class="'+(lit?'used':'')+'"/>');
      }
    }
    svg.setAttribute('width',bounds.width);svg.setAttribute('height',bounds.height);
    svg.innerHTML=lines.join('');
  }
  new ResizeObserver(connect).observe(content);
  function pages(id){
    const n=B.nodes[id];graphY=$('.routes-scroll')?.scrollTop||0;
    act.innerHTML=btn('回到分支图','data-redraw','back')+btn('从节首开始','data-jump="'+id+'"','play');
    const now=G.s||G.slots.auto?.s;
    content.innerHTML='<div class="paper scroll"><div class="section-info"><small>'+esc(n.ch.number)+'　·　'+esc(n.time)+'</small><h3>'+label(n.name)+'</h3></div><div class="lines">'+
      n.lines.map(l=>'<button class="entry '+(now?.path.at(-1)?.id===id&&l.index===now.line?'focus':'')+'" data-jump="'+id+'" data-line="'+l.index+'"><small>'+two(l.index+1)+'</small>'+img(l.pic)+
      '<span><em>'+label(human(l.who)||'旁白')+(l.test?'　·　分支页':'')+'</em>'+label(l.text)+'</span>'+icon('right')+'</button>').join('')+'</div></div>';
    foot.innerHTML='<span>选取任意一页继续。分支页会自动带入一条满足条件的路线。</span>';
    if($('.entry.focus'))$('.entry.focus').scrollIntoView({block:'center'});
  }
  let galleryBack=null;
  function returnGallery(){
    const {id,which,offset}=galleryBack;
    gallery(which);$('#content .scroll').scrollTop=offset;
    view(id);
  }
  function findPage(art=''){
    if(art)galleryBack={id:art,which:tab,offset:$('#content .scroll').scrollTop};
    else graphY=$('.routes-scroll').scrollTop;
    act.innerHTML=art?btn('返回剧照','data-back-art','back'):btn('回到分支图','data-redraw','back');
    content.innerHTML='<div class="stack"><div class="finder"><label for="query">'+icon('search')+
      '<input id="query" type="text" maxlength="80" autocomplete="off" spellcheck="false" aria-label="查找剧情" placeholder="查台词、人名、地点或节号"></label>'+
      '<output id="found" for="query" aria-live="polite"></output></div><div class="scroll paper results"><div class="lines" id="matches"></div></div></div>';
    foot.innerHTML='<span>点结果直接跳转。输入 F01 查看整节，F01.03 定位到第 3 页。清空搜索可看全部互动。</span>';
    const field=$('#query'),box=$('#matches'),count=$('#found'),scroll=$('.results');
    const entries=[];
    for(const n of B.list){
      const mark=n.ch.number+'　·　'+n.name+'　·　'+n.place;
      const place=[n.ch.title,n.time,n.place,n.name].join('\n').toLowerCase();
      for(const l of n.lines){
        const by=human(l.who)||'旁白';
        entries.push({n,l,mark,by,body:(by+'\n'+l.text).toLowerCase(),place:l.index===0?place:''});
      }
      if(n.puzzle||n.choices.length||n.end){
        const title=n.end?n.end.id+'　'+n.end.title:n.puzzle?'互动调查':n.choices.map(e=>e.text).join('　／　');
        entries.push({n,mark,title,body:title.toLowerCase(),by:n.end?'直达结局':n.puzzle?'直接调查':'直接选择'});
      }
    }
    function render(){
      const q=field.value.trim().normalize('NFKC').toLowerCase(),num=q.match(/^([a-mz]\d{2})[.·/\-](\d{1,2})$/);
      const rows=entries.filter(({n,l,body,place})=>{
        if(art)return l?.pic===art;
        if(!q)return !l&&!n.end;
        if(num)return n.id===num[1]&&l?.index===+num[2]-1;
        if(B.nodes[q])return n.id===q;
        if(q[0]==='#')return !l&&n.end?.id.toLowerCase()===q.slice(1);
        return body.includes(q)||l&&(place.includes(q)||l.pic===q);
      });
      count.textContent=rows.length+(q?' 条结果':' 处互动');
      scroll.scrollTop=0;box.replaceChildren();
      if(!rows.length){box.innerHTML='<p class="no-match">没有找到对应片段，试试更短的词。</p>';return}
      let offset=0;
      function more(){
        const batch=rows.slice(offset,offset+48);
        box.insertAdjacentHTML('beforeend',batch.map(({n,l,mark,by,title})=>
          '<button class="entry" data-jump="'+n.id+'" '+(l?'data-line="'+l.index+'"':'data-phase="'+n.kind+'"')+'>'+
          '<small>'+n.id.toUpperCase()+(l?'.'+two(l.index+1):'')+'</small>'+img(l?.pic||n.art)+
          '<span><em>'+label(mark)+'　·　'+label(by)+(l?.test?'　·　分支页':'')+'</em>'+label(l?.text||title)+'</span>'+icon('right')+'</button>').join(''));
        offset+=batch.length;
        if(offset<rows.length){
          box.insertAdjacentHTML('beforeend',btn('继续查看　'+offset+' / '+rows.length,'data-more'));
          const next=$('[data-more]');next.onclick=()=>{next.remove();more()};
        }
      }
      more();
    }
    if(art){
      field.value=art;render();
      $('.finder label').innerHTML=icon('gallery')+'<span>'+label(A.images[art].title)+'</span>';
      foot.innerHTML='<span>下列正文含剧透，点任意一页进入故事。原位置保存在「跳转前」。</span>';
    }else{
      field.oninput=render;render();field.focus({preventScroll:true});
    }
  }
  function log(){
    if(!G.ctx)return;
    const frames=G.ctx.frames;
    const markup=[];
    for(const [i,frame] of frames.entries()){
      const n=frame.node;
      if(i){
        const edge=frames[i-1].node.edges[frame.step.via];
        if(edge.text)markup.push('<div class="decision">'+icon('tree')+label(edge.text)+'</div>');
      }
      markup.push('<div class="logmark">'+label(n.ch.number+'　'+n.name)+'　·　'+esc(n.time)+'</div>');
      for(const l of frame.lines){
        if(i===frames.length-1&&l.index>G.s.line)break;
        markup.push('<button class="logline" data-jump="'+n.id+'" data-line="'+l.index+'"><b>'+label(human(l.who)||'旁白')+'</b><span>'+label(l.text)+'</span>'+icon('right')+'</button>');
      }
    }
    content.innerHTML='<div class="paper scroll"><div class="log-lines">'+markup.join('')+'</div></div>';
    const sc=$('.scroll');sc.scrollTop=sc.scrollHeight;
    foot.innerHTML='<span>这里是当前路线的上下文。点击任意一句可以回到那一页。</span>';
  }
  function notes(){
    const items=[...G.ctx.flags].map(id=>B.clues[id]).filter(Boolean).reverse();
    act.innerHTML=btn('剧情树','data-panel="tree"','tree');
    const info='<div class="empty-note"><img src="engine/shell.svg" alt=""><h3>前台还没收到留言</h3><p>调查房间、与人交谈后，线索会自动记在这里。</p></div>';
    content.innerHTML='<div class="scroll paper">'+(items.length?'<div class="clue-grid">'+items.map((c,i)=>{
      const n=c.node;return '<article class="note"><header>'+img(n.lines[c.line].pic)+'<div><small>'+two(items.length-i)+'　/　'+esc(n.time)+'</small><h3>'+label(c.title)+'</h3></div></header><p>'+label(c.text)+'</p><button data-jump="'+n.id+'" data-line="'+c.line+'">'+label(n.ch.number+' · '+n.name)+icon('right')+'</button></article>'
    }).join('')+'</div>':info)+'</div>';
    foot.innerHTML='<span>当前路线有 '+items.length+' 条笔记。回退或跳转后，证据会依路线重新整理。</span>';
  }
  function gallery(which){
    tab=which;
    const all=Object.values(A.images);
    const visible=all.filter(a=>(which==='all'||(which==='scene'?!a.people:which==='portrait'?a.portrait:which==='pair'?a.people.length>1:which==='support'?/[imnv]/.test(a.people):a.people.includes(which))));
    pics=visible.filter(a=>showAll||G.seen.images.has(a.id)).map(a=>a.id);
    act.innerHTML='<small class="counter">已看 '+all.filter(a=>G.seen.images.has(a.id)).length+' / '+all.length+'</small>'+btn(showAll?'隐藏未读':'显示未读','data-reveal',showAll?'eye':'lock');
    content.innerHTML='<div class="stack">'+tabs([['all','全部'],['d','Diana'],['j','Jill'],['h','Harley Quinn'],['support','配角'],['pair','同框'],['portrait','写真'],['scene','场景']],which)+
      '<div class="scroll"><div class="photo-grid">'+visible.map((a,i)=>{
        const open=G.seen.images.has(a.id);
        const pic=showAll||open;
        return '<button class="print'+(a.portrait?' tall':'')+(pic?'':' locked')+'" '+(pic?'data-pic="'+a.id+'"':'disabled')+'>'+
          (pic?img(a.id):icon('lock'))+'<span><small>'+two(i+1)+'</small>'+(pic?label(a.title):'未解锁')+'</span></button>';
      }).join('')+'</div></div></div>';
    foot.innerHTML='<span>大图可用左右键翻页，点画面隐藏控件。点「相关剧情」可查看剧照出现的位置。</span><span>'+visible.length+' 张</span>';
  }
  function cast(code){
    castMember=code;
    const [person,age,role,art,desc,quote]=A.cast[code];
    const chapters={d:'b01',j:'c01',h:'f01'};
    const start=chapters[code];
    const images=Object.values(A.images).filter(a=>a.people.includes(code)&&a.people.length===1);
    pics=images.filter(a=>a.id===art||G.seen.images.has(a.id)).map(a=>a.id);
    const extras=window.LETTERS?.[code];
    act.innerHTML=btn('剧照集','data-open-gallery="'+(/[hjd]/.test(code)?code:'support')+'"','gallery');
    content.innerHTML='<div class="cast-layout"><div class="cast-rail">'+Object.entries(A.cast).map(([k,[nick,,,poster]])=>'<button class="'+(k===code?'active':'')+'" data-actor="'+k+'">'+img(poster)+label(nick)+'</button>').join('')+'</div>'+
      '<div class="cast-view"><button class="cast-art" data-pic="'+art+'">'+img(art)+icon('zoom')+'</button><article class="cast-prose"><small>'+esc(age)+' 岁　 / 　'+esc(role)+'</small><h3>'+label(person)+'</h3><p>'+label(desc)+'</p><blockquote>'+label(quote)+'</blockquote>'+
      '<div class="cast-actions">'+(start?btn(code==='h'?'进入起源篇':'进入个人视角','data-jump="'+start+'"','play'):'')+
      (extras?btn('番外 · '+extras[0],'data-letter="'+code+'"','book'):'')+'</div></article></div></div>';
    foot.innerHTML='<span>人物侧写　/　'+two(Object.keys(A.cast).indexOf(code)+1)+'　·　07</span><span>番外可独立阅读，含人物过往。</span>';
    $('.cast-rail .active')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function letter(code){
    const [heading,...paragraphs]=window.LETTERS[code],person=A.cast[code][0];
    const art={d:'d_maps',j:'ij_piano',h:'boat',i:'kitchen',m:'m_wire',v:'vj_argue',n:'ni_pier'}[code];
    pics=[art];
    act.innerHTML=btn('返回人物志','data-actor="'+code+'"','back');
    content.innerHTML='<div class="scroll"><article class="letter"><button class="letter-art" data-pic="'+art+'">'+img(art)+'</button><div class="letter-body"><small>番外　/　'+label(person)+'</small><h3>'+label(heading)+'</h3>'+
      paragraphs.map(t=>'<p>'+label(t)+'</p>').join('')+'<div class="signoff">'+label(person)+'</div></div></article></div>';
    foot.innerHTML='<span>番外不改变主线存档。</span>'+btn('返回人物志','data-actor="'+code+'"','back');
  }
  function view(id){
    if(!pics.includes(id))pics=[id];picIndex=pics.indexOf(id);
    const a=A.images[id];
    $('#still').src=src(id);$('#still').alt=a?.title||'剧照';
    const related=name==='gallery'&&id!=='cover';
    $('#caption').innerHTML='<span>'+two(picIndex+1)+' / '+two(pics.length)+'　'+label(a?.title)+'</span>'+
      (related?'<button id="related" title="查看本张剧照的出场页，含剧透">'+icon('book')+'相关剧情</button>':'');
    if(related)$('#related').onclick=()=>{picture.close();findPage(id)};
    $('#prevPic').hidden=$('#nextPic').hidden=pics.length<=1;
    if(!picture.open){picture.classList.remove('bare');picture.showModal()}
  }
  function flip(step){if(pics.length)view(pics[(picIndex+pics.length+step)%pics.length])}
  const hints={
    "D01": "在三楼走廊留意电梯。门开得正是时候，谁都想第一个挤进去。",
    "D02": "录音室有两条出路。想想正门外等着你的人，能不能比她快一步。",
    "D03": "剧院的舞台上有一双谢幕留下的脚印。那是通往底层最近的路。",
    "D04": "怀表停在第四十七秒。手上有办法打破玻璃，还要不要把镜头拍完？",
    "D05": "如果两只手只能抓住一样东西，想清楚是一盒磁带，还是一个人。",
    "D06": "分清邮筒的上口和下口。门外的人等着你开门，水也是。",
    "D07": "把一双手调去指路，再看看留在堤面的人经不经得起等待。",
    "E01": "等到堤岸的风最急时，谁有权决定那根绳子还要不要系着？",
    "E02": "让绳子把人送回来。轮到你离开时，再想一想，把手里的东西藏好能去哪里。",
    "E03": "从那个没在前台说出口的身份开始。在泵房和灯塔之间，试着每一次都先保住电话那头的声音。",
    "E04": "给堤上的人留一双帮手，等他把道歉说完，再把证据交出去。",
    "E05": "迟到的营救也有回声。玻璃房里等过一次，走到堤岸时别再等。",
    "E06": "回信寄到了白礁。看看那位把每一道门都画在纸上的人后来成了谁。",
    "E07": "玻璃房和堤岸都有人及时伸手，最后去听一场规模很小的演出。",
    "E08": "别让表走完那一圈。把绳子收回来，把证词留下，再跟她去一次船厂。",
    "S01": "有些东西要原样留下。谱子、没有剪过的录像、一百多封信，还有一个肯用自己的名字说话的人。"
};
  let endingY=0;
  function hint(id){
    const e=B.endings.find(e=>e.id===id);
    endingY=$('#content .scroll').scrollTop;
    act.innerHTML=btn('回到结局回廊','data-return-ends','back');
    const steps=B.solve(e.node.id);
    let list='';
    for(let i=0;i<steps.length-1;i++){
      const n=B.nodes[steps[i].id],j=B.buttonFor(n,steps[i+1].via);
      if(n.kind!=='choice')continue;
      list+='<button class="hint-step" data-walk="'+e.node.id+'" data-stop="'+n.id+'">'+
        '<span>'+n.id.toUpperCase()+'</span><span><small>'+label(n.ch.number+'　·　'+n.name)+'</small>'+
        two(j+1)+'　'+label(n.choices[j].text)+'</span>'+icon('right')+'</button>';
    }
    const show=endingSpoilers||G.seen.ends.has(id);
    content.innerHTML='<div class="scroll paper"><article class="hint-sheet"><small>路线提示　/　'+two(e.index+1)+'</small><h3>'+label(show?e.title:e.node.ch.number+' · '+e.node.ch.title)+'</h3>'+
      '<p>'+label(hints[id])+'</p><details><summary>展开一条完整走法（含剧透）</summary>'+
      '<p>点任意一行，会按这条走法补齐之前的选择，并停在这个抉择。继续按列出的选项走，就能抵达对应结局。调查可以自行解开，也可以跳过。</p>'+
      list+'</details></article></div>';
    foot.innerHTML='<span>查看提示不改变存档。跳转前的位置会保留在存读档里。</span>';
  }
  function returnEnds(){ends();$('#content .scroll').scrollTop=endingY}
  function ends(){
    act.innerHTML='<small class="counter">已达成 '+B.endings.filter(e=>G.seen.ends.has(e.id)).length+' / '+B.endings.length+'</small>'+btn(endingSpoilers?'隐藏未读':'显示未读','data-spoil','eye')+btn('剧情树','data-panel="tree"','tree');
    content.innerHTML='<div class="scroll paper"><div class="end-grid">'+B.endings.map(e=>{
      const got=G.seen.ends.has(e.id),reveal=got||endingSpoilers;
      const n=e.node;
      return '<article class="end-item '+(got?'seen':'')+'">'+
        '<div class="end-img">'+(reveal?img(n.lines.at(-1).pic):icon('diamond'))+'</div>'+
        '<div class="end-copy"><small>'+two(e.index+1)+'　/　'+label(e.kind)+'</small><h3>'+label(reveal?e.title:'尚未抵达')+'</h3>'+
        '<p>'+label(reveal?e.desc:n.ch.number+' · '+n.ch.title)+'</p></div>'+
        '<div class="button-row">'+'<button class="secondary hint-key" data-hint="'+e.id+'" title="路线提示">提示</button>'+btn('读分支','data-jump="'+(e.id==='S01'?'z15':n.id)+'"')+btn('直达结局','data-jump="'+n.id+'" data-phase="end"','right')+'</div></article>';
    }).join('')+'</div></div>';
    foot.innerHTML='<span>直接跳转会按所选分支补全前置选择，结局也会计入收藏。</span>';
  }
  function saves(){
    const special={auto:'自动保存',jump:'跳转前',previous:'上一次开局'};
    act.innerHTML=btn('导出存档','data-export','save')+btn('导入存档','data-import','plus')+'<input type="file" id="saveFile" accept=".json,application/json" hidden>';
    const tiles=Object.keys(special).concat(['1','2','3','4','5','6']).map(k=>{
      const manual=!special[k],title=special[k]||'手动存档 '+two(k),slot=G.slots[k];
      const data=slot?.s,valid=B.validState(data);
      const n=valid?B.nodes[data.path.at(-1).id]:null;
      const text=valid?n.ch.number+' · '+n.name:slot?'版本不兼容':'空位';
      const progress=valid?'<small>'+esc(new Date(slot.time).toLocaleString('zh-CN',{hour12:false}))+'</small>':'';
      const disabled=!valid?'disabled':'';
      const write=manual&&G.s?'<button data-write="'+k+'">'+icon('save')+'保存</button>':'';
      return '<article class="slot '+(manual?'':'special')+'"><button class="slot-top" data-read="'+k+'" '+disabled+'>'+
       (valid?img(n.lines[data.line].pic):'<span class="ghost">'+icon('save')+'</span>')+
       '<span class="slot-info"><small>'+title+'</small><b>'+label(text)+'</b>'+progress+'</span></button>'+
       '<div class="slot-actions">'+write+'<button data-read="'+k+'" '+disabled+'>'+icon('resume')+'读取</button></div></article>';
    });
    content.innerHTML='<div class="scroll paper"><div class="slots">'+tiles.join('')+'</div><div class="save-hint" role="status"></div></div>';
    $('#saveFile').onchange=async e=>{
      const file=e.target.files[0];if(!file)return;
      try{
        if(file.size>2e6)throw Error('文件过大');
        const apply=G.importData(JSON.parse(await file.text()));
        ask('导入整套存档','将替换现在的存档位。已看的图片和结局会合并保留。','导入',apply);
      }catch{$('.save-hint').textContent='无法读取存档，请选择本作导出的 JSON 文件。'}
    };
    foot.innerHTML='<span>'+(storage.local?'进度保存在当前浏览器。换浏览器或移动游戏文件前，请先导出存档。':'浏览器未允许本地存储，关闭前请导出存档。')+'</span>';
  }
  function settings(){
    const settings=[
      ['type','文字显示',[[true,'逐字'],[false,'整句']]],
      ['speed','逐字速度',[[55,'慢'],[32,'标准'],[15,'快']]],
      ['delay','自动阅读',[[1.6,'慢'],[1,'标准'],[.56,'快']]],
      ['scale','正文大小',[[.9,'小'],[1,'标准'],[1.16,'大']]],
      ['fx','镜头过渡',[[true,'淡入'],[false,'关']]],
      ['intros','章节片头',[[true,'开'],[false,'关']]],
      ['sound','游戏声音',[[true,'开'],[false,'关']]]
    ];
    const keys=[['空格 / ↵','补全或继续'],['← / →','回退或前进'],['1 · 2 · 3','选择分支'],['H','隐藏界面'],['T','切换文字'],['A','自动阅读'],['K','跳过已读'],['L','对话记录'],['M','剧情树'],['B','调查笔记'],['S','存读档'],['V','开关声音'],['F','全屏'],['Esc','设置或返回']];
    const scroll=$('.settings .scroll')?.scrollTop||0;
    act.innerHTML=btn('恢复默认','data-defaults','back');
    const toggle=settings.map(([id,n,ops])=>'<div class="setting-row"><span>'+n+'</span><div class="switch">'+ops.map(([value,txt])=>
      '<button data-setting="'+id+'" data-value="'+value+'" aria-pressed="'+(value===pref[id])+'" class="'+(value===pref[id]?'active':'')+'">'+txt+'</button>').join('')+'</div></div>').join('');
    const sliders=[['volume','配乐与环境'],['sfx','动作音效']].map(([id,k])=>'<label class="setting-row"><span>'+k+'</span><input type="range" min="0" max="100" step="1" value="'+Math.round(pref[id]*100)+'" data-track="'+id+'"><output>'+Math.round(pref[id]*100)+'</output></label>').join('');
    content.innerHTML='<div class="scroll paper"><div class="prefs"><div>'+toggle+sliders+'</div><div class="quick"><h3>快捷键</h3><dl>'+keys.map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+b+'</dd></div>').join('')+'</dl><p>轻点画面补完当前句，再点继续。隐藏界面后轻点恢复。自动阅读会在抉择和调查前暂停。跳已读还会在新内容前停下。</p></div></div></div>';
    $('.scroll').scrollTop=scroll;
    foot.innerHTML='<span>含追逐、溺水与心理惊悚情节。建议使用耳机，并根据需要调整音量。</span>';
  }
  panel.addEventListener('click',e=>{
    if(e.target===panel&&(!panel.matches(':hover')||e.clientX<panel.getBoundingClientRect().left||e.clientY<panel.getBoundingClientRect().top)){panel.close();return}
    const t=e.target.closest('button');
    if(!t||t.disabled)return;
    const d=t.dataset;
    if(d.jump){G.jump(d.jump,d.line===undefined?-1:Number(d.line),d.phase||'text');return}
    if(d.hint){hint(d.hint);return}
    if('returnEnds' in d){returnEnds();return}
    if(d.walk){G.jump(d.stop,-1,'choice',B.solve(d.walk));return}
    if(d.ch){tree(d.ch);return}
    if('backArt' in d){returnGallery();return}
    if('search' in d){findPage();return}
    if(d.pages){pages(d.pages);return}
    if('redraw' in d){tree(graphChapter,true);return}
    if('locate' in d){tree(current()?.ch.id||B.first[0]);return}
    if(d.actor){cast(d.actor);return}
    if(d.letter){letter(d.letter);return}
    if(d.pic){view(d.pic);return}
    if(d.openGallery){show('gallery',{tab:d.openGallery});return}
    if('reveal' in d){showAll=!showAll;gallery(tab);return}
    if('spoil' in d){endingSpoilers=!endingSpoilers;ends();return}
    if(d.tab&&name==='gallery'){gallery(d.tab);return}
    if('export' in d){
      if(!Object.keys(G.slots).length){$('.save-hint').textContent='尚无存档，请在阅读后再试。';return}
      G.exportData();return;
    }
    if('import' in d){$('#saveFile').click();return}
    if(d.write){
      const write=()=>{G.save(d.write);saves();$('.save-hint').textContent='已保存至手动存档 '+two(d.write)};
      if(G.slots[d.write])ask('替换存档','确定用当前进度替换这个存档位吗？','替换',write);else write();
      return;
    }
    if(d.read){G.resumeSlot(d.read);return}
    if(d.setting){
      pref[d.setting]=JSON.parse(d.value);preferences();update();settings();
      return;
    }
    if('defaults' in d){
      Object.assign(pref,{type:true,speed:32,delay:1,scale:1,fx:true,volume:.48,sfx:.5,sound:true,intros:true});
      preferences();update();settings();
    }
  });
  panel.addEventListener('input',e=>{
    const t=e.target;if(!t.dataset.track)return;
    pref[t.dataset.track]=Number(t.value)/100;t.parentElement.querySelector('output').value=t.value;
    preferences();update();
  });
  panel.addEventListener('change',e=>{if(e.target.dataset.track==='sfx')UI.cue('lock')});
  function panelBack(e){
    if(!e.cancelable||picture.open||$('#confirm').open)return;
    if($('.hint-sheet')){e.preventDefault();returnEnds();return}
    if($('[data-back-art]')){e.preventDefault();returnGallery();return}
    if($('.letter')||$('.lines')){
      e.preventDefault();if($('.lines'))tree(graphChapter,true);else cast(castMember);
    }
  }
  panel.addEventListener('cancel',panelBack);
  document.addEventListener('keydown',e=>{if(panel.open&&e.key==='Escape'&&!e.isComposing)panelBack(e)});
  panel.addEventListener('close',()=>{if(!panel.open){content.replaceChildren();act.replaceChildren();G.schedule()}});
  $('#close').onclick=()=>panel.close();$('#exitPic').onclick=()=>picture.close();
  $('#prevPic').onclick=()=>flip(-1);$('#nextPic').onclick=()=>flip(1);
  $('#still').onclick=()=>picture.classList.toggle('bare');
  picture.addEventListener('click',e=>{if(e.target===picture)picture.close()});
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||$('#confirm').open)return;
    if(picture.open){
      if(e.key==='ArrowRight')flip(1);
      if(e.key==='ArrowLeft')flip(-1);
      if(e.key.toLowerCase()==='h')picture.classList.toggle('bare');
    }else if(panel.open&&!e.target.matches('input,select,textarea')){
      const target=({m:'tree',l:'log',b:'clues',s:'saves'})[e.key.toLowerCase()];
      if(target&&G.renderNo>=0){
        if(name===target)panel.close();
        else if(G.ctx||!['log','clues'].includes(target))show(target);
      }
    }
  });
  globalThis.Panels={show,connect,view,tree};
})();
