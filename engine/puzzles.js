/* 退潮之前 · 七次现场调查。每次 play 创建独立容器，退出后不在文档上保留监听器。 */
(() => {
  'use strict';
  const {label, esc, icon, src, two} = UI;
  const btn = (act,v,html,cls='',attrs='') =>
    `<button type="button" class="${cls}" data-action="${act}" data-value="${esc(v)}" ${attrs}>${html}</button>`;
  const toggle = (act,v,html,on,cls='pz-option',attrs='') =>
    btn(act,v,html,cls+(on?' selected':''),`aria-pressed="${!!on}" ${attrs}`);
  const cap = txt => `<div class="pz-cap">${label(txt)}</div>`;
  const stack = html => `<div class="pz-stack">${html}</div>`;
  const cols = (work,notes) => `<div class="pz-cols">${work}<aside class="pz-notes">${notes}</aside></div>`;
  const line = txt => `<p>${label(txt)}</p>`;
  const grid = choices => `<div class="pz-controls">${choices.join('')}</div>`;
  const select = (act,value,choices) => grid(choices.map(([v,title])=>toggle(act,v,label(title),value===v)));
  const count = (n,total) => `<span class="pz-count">${two(n)}<i>/</i>${two(total)}</span>`;

  // 307 · 坐标相对于完整底片，而非画面裁切后的背景。
  const spots = {
    door:[18.5,35,'门内的锁链','扣链的一面朝里。剪开之前，门最多只能推开两指宽。'],
    phone:[14.8,56.5,'绿色电话','机座紧固在桌上。听筒的线却绕到床头，里面还盘着好长一截。'],
    salt:[56,58,'床单下沿','翻起床单，木框上留了一道平直的白线。指腹一搓，沾满湿盐。'],
    carpet:[65,78,'黄铜围框','我把纸贴在框外的地毯上。松手，纸上连一小块水印都没有。'],
    window:[86.5,38,'面海的窗','雨水顺着玻璃外侧往下淌。整片玻璃封在窗框里，没有把手。']
  };
  const suite = {
    image:'suite', title:'三〇七的水从哪来', task:'点亮五处疑点，找出曾经移动的东西。',
    hints:[
      '先看房门和海窗。再沿着听筒的线，一直摸到床头。',
      '床框上的盐线很平，黄铜线外却是干的。海水真的进过这间房吗？',
      '门链、电话、床沿、地毯、海窗都看过以后，选「整张床」。'
    ],
    done:'房门一直扣着，海水也没流进来。整张床曾经离开房间，连同那根被拉长的电话线，一起回到了原处。',
    check:'确认推断',
    start:()=>({seen:[],spot:'',answer:''}),
    draw(s){
      const current=spots[s.spot];
      const pins=Object.entries(spots).map(([id,[x,y,name]],i)=>{
        const seen=s.seen.includes(id);
        return toggle('spot',id,seen?icon('check'):two(i+1),s.spot===id,'pz-point'+(seen?' visited':''),
          `style="left:${x}%;top:${y}%" title="${name}" aria-label="${name}${seen?'，已查看':''}"`);
      }).join('');
      const photo=`<div class="pz-room"><img src="${src('suite')}" alt="左侧客房门、电话，中央大床、黄铜边和右侧海窗">${pins}</div>`;
      const view=current?
        `<figure class="pz-loupe" style="background-image:url('${src(s.spot==='door'?'chain':'suite')}');background-position:${s.spot==='door'?'center':current[0]+'% '+current[1]+'%'};background-size:${s.spot==='door'?'cover':'240% auto'}"></figure>`:
        `<figure class="pz-loupe pz-search">${icon('zoom')}</figure>`;
      return cols(photo,view+stack(`<div class="pz-meta">${cap(current?current[2]:'现场勘查')}${count(s.seen.length,5)}</div>`+
        line(current?current[3]:'逐处查看房内的金色标记。点过的地方可以重新检查。'))+
        stack(cap('什么曾离开原位？')+select('answer',s.answer,[['bed','整张床'],['window','海窗'],['phone','电话机座']])));
    },
    act(s,a,v){
      if(a==='spot'){
        s.spot=v;
        if(!s.seen.includes(v))s.seen.push(v);
      }
      if(a==='answer')s.answer=v;
      if(a!=='verify')return;
      if(s.seen.length!==5)return '还有 '+(5-s.seen.length)+' 处没有看过，留意还带数字的金色光点。';
      if(!s.answer)return '水没有漫过地毯。哪件东西能独自沾到海水？';
      if(s.answer==='window')return '窗框没有缝隙。再看看湿盐留在什么地方。';
      if(s.answer==='phone')return '能拉走的是听筒。桌上的机座仍牢牢固定着。';
      return true;
    }
  };

  const cuts={
    A:'Iris 试音。钢琴和曲子是我的。现在请写词的人报个名。',
    B:'Jill，词和演唱。等等，你看柜子上那个黑的——',
    C:'黑心！停演！Noel，开柜！',
    D:'别开，Jill，再唱一遍副歌。四十七秒，拍完了再说。'
  };
  const reel=`<svg class="pz-reel" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#152c31" stroke="currentColor"/><circle cx="32" cy="32" r="27" fill="none" stroke="#ad9374"/>
    ${[0,120,240].map(a=>`<path d="M25 13Q32 8 39 13L35 24H29Z" transform="rotate(${a} 32 32)" fill="currentColor"/>`).join('')}
    <circle cx="32" cy="32" r="5" stroke="currentColor" fill="#071116"/></svg>`;
  const tape = {
    image:'tape', title:'断开的四段声音', task:'依次点两段交换位置，也可以用箭头逐段移动。',
    hints:[
      '别急着听命令。录音的开头，有人把麦克风交给了另一个人。',
      '把提问和回答接在一起。找一找，有谁把一个没说完的「黑」字喊完整了？',
      '从上到下依次是「Iris 试音」「Jill，词和演唱」「黑心！停演！」「别开」。'
    ],
    done:'试音时，Iris 和 Jill 都报了自己的名字。叫停声后面紧接着的是 Vera 的声音。她要再录四十七秒。',
    check:'拼接回放',
    start:()=>({order:['C','A','D','B'],cut:''}),
    draw(s){
      const rows=s.order.map((id,i)=>{
        const text=`<span class="pz-index">${two(i+1)}</span><span>${label(cuts[id])}</span>`;
        const mover=(act,disabled,name)=>btn(act,id,icon('right'),'pz-edge '+act,
          `aria-label="第${i+1}段${name}" ${disabled?'disabled':''}`);
        return `<div class="pz-track">${toggle('cut',id,text,s.cut===id,'pz-strip')}${mover('up',i===0,'上移')}${mover('down',i===3,'下移')}</div>`;
      });
      return `<div class="pz-spools">${reel}<div class="pz-reelband">${s.cut?'再选一段 · 交换位置':'开盘录音 · 从上到下'}</div>${reel}</div>
        <div class="pz-tracks">${rows.join('')}</div>`;
    },
    act(s,a,v){
      const index=s.order.indexOf(v);
      if(a==='verify'){
        const first=s.order.findIndex((id,i)=>id!=='ABCD'[i]);
        return first===-1?true:['先找试音的开场。','有人请作词人报名字。她的回答在哪里？','那一声停演还没喊出来。'][first];
      }
      if(index<0)return;
      if(a==='cut'&&!s.cut){s.cut=v;return}
      const other=a==='up'?index-1:a==='down'?index+1:s.order.indexOf(s.cut);
      if(other>=0&&other<s.order.length)[s.order[index],s.order[other]]=[s.order[other],s.order[index]];
      s.cut='';
    }
  };

  // 从顶部凹口向任意方向描一周，每段保留蜡笔圆弧。
  const heart=[[160,58],[91,23],[31,81],[66,151],[160,216],[254,151],[289,81],[229,23]];
  const arcs=['C139 28 120 22 91 23','C53 24 31 51 31 81','C31 109 45 131 66 151',
    'C93 175 130 195 160 216','C187 194 228 179 254 151','C275 130 289 109 289 81',
    'C289 51 266 23 229 23','C200 22 180 32 160 58'];
  const contour='M160 58'+arcs.join('')+'Z';
  const glass = {
    image:'h_tank', title:'玻璃上的约定', task:'从上方凹口起笔，沿轮廓逐点描出暗号，再选台灯。',
    hints:[
      '黑蜡笔从金色的「起」字落下，紧挨着的左边或右边都能走。',
      '沿着同一方向绕过下方的尖角，点满八颗。还在笑的人也可能要你救她。',
      '从「起」向左上、最左、左下、底端、右下、最右、右上依次点完。选红灯，立刻停演。'
    ],
    done:'黑心一出现，就该亮红灯，停止演出。即使她还在微笑，即使蓝灯没灭，也要立刻开柜救人。',
    check:'给出信号',
    start:()=>({path:[],lamp:''}),
    draw(s){
      const n=s.path.length,closed=n===8;
      const traces=s.path.slice(1).map((b,i)=>{
        const a=s.path[i],k=(b-a+8)%8===1?a:b;
        return `<path d="M${heart[k].join(' ')}${arcs[k]}"/>`;
      }).join('');
      const names=['起笔，顶部凹口','左上','最左','左下','底端','右下','最右','右上'];
      const dots=closed?'':heart.map(([x,y],i)=>{
        const had=s.path.includes(i);
        return btn('trace',i,had?icon('check'):i===0?'起':'','pz-dot'+(had?' marked':i?'':' origin'),
          `style="left:${x/3.2}%;top:${y/2.4}%" aria-label="${names[i]}${had?'，已描过':''}" ${had?'disabled':''}`);
      }).join('');
      const pane=`<div class="pz-pane"><div class="pz-glass">
        <svg viewBox="0 0 320 240" aria-hidden="true">
          <path d="${contour}" fill="${closed?'#091417':'none'}" stroke="#fffbea9c" stroke-dasharray="3 5" stroke-width="1.5"/>
          <g fill="none" stroke="#091417" stroke-width="8" stroke-linecap="round">${traces}</g>
        </svg>${dots}</div></div>`;
      return cols(pane,stack(`<div class="pz-meta">${cap('黑蜡笔')}${count(n,8)}</div>`+
        line(closed?'她还在对着你笑。握住开关，该亮哪盏灯？':'隔着厚玻璃，Iris 的手掌正贴着我的手掌。')+
        btn('undo','',icon('back')+'退一笔','pz-undo',n?'':'disabled'))+
        stack(cap('台侧开关')+grid([['red','红灯'],['blue','蓝灯']].map(([color,title])=>toggle('lamp',color,
          `<i class="pz-bulb ${color}"></i>${title}`,s.lamp===color,'pz-option pz-lamp')))));
    },
    act(s,a,v){
      if(a==='lamp')s.lamp=v;
      if(a==='undo')s.path.pop();
      if(a==='trace'){
        const i=+v,n=s.path.length;
        if(!n&&i!==0)return '从顶端凹口标了「起」的地方开始。';
        if(n===1&&i!==1&&i!==7)return '先向左上或右上，沿着圆弧慢慢画。';
        if(n>1&&i!==(s.path[1]===1?n:8-n))return '别跳过相邻的点。沿着原来的方向再走一步。';
        s.path.push(i);
      }
      if(a!=='verify')return;
      if(s.path.length!==8)return '再继续描几笔，黑心还没有合上。';
      if(!s.lamp)return '暗号已经画好。请选择台侧的灯。';
      return s.lamp==='red'||'蓝灯代表继续演出。她已经求救了，换一盏。';
    }
  };

  const floors=[['3F','suite','客房'],['1F','theatre','舞台'],['B1','pool','浴池']];
  const keys=[['round','圆孔'],['moon','月牙孔']];
  const shaft = {
    image:'shaft', title:'看不见的楼层', task:'从上到下选定三层空间，再按控制台分配钥匙。',
    hints:[
      '床原本在三楼。表演从一楼谢幕。发生溺水的地点，还得往下走。',
      '圆钥匙装在台口，只能往返地面以上。月牙钥匙可以放开止挡，把床继续往下送。',
      '从上到下选客房、舞台、浴池。第一次选圆孔，越过止挡和回到三楼都选月牙孔。'
    ],
    done:'圆钥匙先把床从三楼送到一楼。要越过止挡沉进海水，随后直升回客房，必须有人在 B1 操作月牙钥匙。',
    check:'核对剖面',
    start:()=>({rooms:{},locks:{}}),
    draw(s){
      const plan=floors.map(([level])=>{
        const id=s.rooms[level];
        return `<div class="pz-floor"><strong>${level}</strong>
          <div class="pz-planpic">${id?`<img alt="" src="${src(id)}">`:'◇'}</div>
          ${grid(floors.map(([_,val,title])=>toggle('room',level+'-'+val,label(title),id===val,'pz-option',`aria-label="${level} ${title}"`)))}</div>`;
      }).join('');
      const controls=[['21:02','3F → 1F'],['21:06','1F → B1'],['21:13','B1 → 3F']].map(([time,path],i)=>
        `<div class="pz-keyrow"><span class="pz-leg"><b>${time}</b> ${path}</span>`+
        grid(keys.map(([v,title])=>toggle('key',i+'-'+v,`<i class="pz-punch ${v}"></i>${title}`,s.locks[i]===v,'pz-option',`aria-label="${time} ${title}"`)))+'</div>').join('');
      return `<div class="pz-elevation"><div class="pz-plan">${cap('白礁饭店　·　纵剖面')}${plan}</div>
        <div class="pz-keybox">${cap('按打孔时间还原行程')}${controls}</div></div>
        <div class="pz-rule">台口控制台打圆孔，限于地面以上。潜水控制台打月牙孔，能释放止挡，也能直升。</div>`;
    },
    act(s,a,v){
      if(a==='room'||a==='key'){
        const [k,value]=v.split('-');
        if(a==='room'){
          for(const level of Object.keys(s.rooms))if(s.rooms[level]===value)delete s.rooms[level];
          s.rooms[k]=value;
        }else s.locks[k]=value;
      }
      if(a!=='verify')return;
      if(floors.some(([l])=>!s.rooms[l]))return '三层都要有对应的房间。同一处空间只能放在一层。';
      if(floors.some(([l,id])=>s.rooms[l]!==id))return '把床的起点放在三楼。它要经过谢幕的位置，才能继续沉入水里。';
      if(Object.keys(s.locks).length<3)return '对照时间，给三次行程各选一把钥匙。钥匙可以重复使用。';
      if(s.locks[0]!=='round')return '第一次的目的地是舞台，动用的是台口控制台。';
      return (s.locks[1]==='moon'&&s.locks[2]==='moon')||'最后两次都经过地下，不能用台口那把。';
    }
  };

  const ports=[['b1','B1 值守'],['suite','客房 307'],['front','前台'],['pump','排水泵房'],['tower','灯塔']];
  const wire = {
    image:'switchboard', title:'还有人在听', task:'点两枚插孔接起求救，再按听筒里的线索排除故障。',
    hints:[
      '左边的急灯闪个不停。Mina 在 B1 值守线上，要把她接到你手里的听筒。',
      '你站在排水泵房。接通后留意水究竟往哪儿流。',
      '点「B1 值守」和「排水泵房」，按「接通」。故障选「排水回流」，再重启排水泵。'
    ],
    done:'排水泵重新转了起来。连线那头，Mina 在配线室后面等你。水退下去还要一点时间。',
    check:s=>s.connected?'重启排水泵':'接通',
    start:()=>({ports:[],connected:false,fault:''}),
    draw(s){
      if(s.connected){
        const pane=`<div class="pz-intercom"><img alt="" src="${src('m_trap')}"><div>
          ${cap('B1 值守　·　Mina')}${line('我就在配线室后面，脚底开始返水。把排水泵重新打开！')}</div></div>`;
        return cols(pane,stack(cap('泵房状态')+line('电源灯亮，马达停转。沟里的纸屑正往值班室里漂。'))+
          stack(cap('故障判断')+select('fault',s.fault,[['power','断电'],['backflow','排水回流'],['dry','水已排空']])));
      }
      const buttons=ports.map(([id,title])=>{
        const used=s.ports.includes(id);
        return toggle('port',id,`<i class="pz-pilot"></i><span>${title}</span><b class="pz-jack"></b>`,used,'pz-port'+(id==='b1'?' calling':''));
      }).join('');
      const cords=s.ports.map((id,i)=>{
        const x=ports.findIndex(p=>p[0]===id)*100+50;
        const path=`M${x} 1 C${x} 72 ${150+i*200} 42 ${224+i*52} 103`;
        return `<path d="${path}" stroke="#091418" stroke-width="8"/><path d="${path}" stroke="#c87952" stroke-width="4"/>`;
      }).join('');
      const names=s.ports.map(id=>ports.find(([key])=>key===id)[1]);
      return `<div class="pz-switch">
        <div class="pz-ports">${buttons}</div>
        <svg class="pz-wires" viewBox="0 0 500 100" preserveAspectRatio="none" fill="none" aria-hidden="true">${cords}</svg>
        <div class="pz-connected">${names[0]||'待接'}<i></i>${names[1]||'待接'}</div></div>
        <div class="pz-rule">急灯是来电。接线绳的两头各插一孔，点亮的插孔可再点拔出。</div>`;
    },
    act(s,a,v){
      if(a==='fault')s.fault=v;
      if(a==='port'){
        if(s.ports.includes(v))s.ports=s.ports.filter(k=>k!==v);
        else {if(s.ports.length===2)s.ports.shift();s.ports.push(v)}
      }
      if(a!=='verify')return;
      if(!s.connected){
        if(s.ports.length!==2)return '接线绳有两个头，还得分别找到来电和接听的插孔。';
        if(!s.ports.includes('b1'))return '听筒里只有电流声。B1 值守的急灯还在闪。';
        if(!s.ports.includes('pump'))return '来电送去了别处。把另一头接到你所在的排水泵房。';
        s.connected=true;
        return;
      }
      if(!s.fault)return '按下开关前，先看水沟，确认故障。';
      return s.fault==='backflow'||'电源灯还亮着，积水正从排水沟往屋里涌。';
    }
  };

  const statements=[
    ['vera','Vera','20:48','我亲自扣了房门。','v_ruby'],
    ['harley','Harley Quinn','21:02 → 21:11','我让她下到一层。再回来，井里已经空了。','h_queen'],
    ['noel','Noel','21:05 → 21:16','我一直在灯塔，已经发过报了。','n_rescue']
  ];
  const exhibits=[
    ['noel','潜水台与灯塔','21:06 和 21:13 都是月牙孔。灯塔电源在 21:00 后中断。'],
    ['vera','三楼的入口','防盗链从内侧扣上，海窗封死。床湿了，周围的地毯却是干的。'],
    ['harley','台口的纸带','21:02 只有一个圆孔。台口钥匙无法越过一楼的止挡。']
  ];
  const deduction = {
    image:'pool',title:'对不上的七分钟',task:'先选一个人，再选对应的物证。三组配好后，指出谁说了谎。',
    hints:[
      '看地点和时间。门链说明房间如何锁上，台口的钥匙只能把人带到一层。',
      '把潜水台和灯塔的记录留给声称一直在塔上的人。两次月牙孔之间恰好相隔七分钟。',
      'Vera 配三楼的入口，Harley Quinn 配台口的纸带，Noel 配潜水台与灯塔。与记录矛盾的是 Noel。'
    ],
    done:'两次月牙孔都由地下的潜水台打出。试潜表上的签名、橙色衣袖和断电记录一起指向了 Noel。他的灯塔证词站不住脚。',
    check:s=>s.matched?'指出矛盾':'核对配对',
    start:()=>({links:{},person:'',matched:false,lie:''}),
    draw(s,ctx){
      if(s.matched){
        const log=`<div class="pz-proof">${cap('重新读一遍 · 21:05 至 21:16')}
          ${line('Noel 声称这段时间一直在灯塔。塔上发报机从 21:00 起就没有供电。')}
          ${line('试潜表的签名把月牙钥匙交到了 Noel 手里。21:06 放床入水，21:13 亲自复位。两次操作都得在 B1。')}
          ${line(ctx?.flags?.has('aliveM')?'Jill 在台口瞥见橙色反光。后来，Mina 在配线室也见过橙色衣袖。':'床向下降时，Jill 在台口瞥见过橙色的反光。')}
        </div>`;
        return cols(log,stack(cap('谁的说法与物证冲突？')+
          `<div class="pz-who">${statements.map(([id,name,,,pic])=>toggle('lie',id,`<img alt="" src="${src(pic)}">${label(name)}`,s.lie===id)).join('')}</div>`));
      }
      const people=statements.map(([id,name,time,msg,pic],i)=>toggle('person',id,
        `<img alt="" src="${src(pic)}"><span><strong>${label(name)}</strong><small>${time}</small><span>${label(msg)}</span></span>`+
        `<i>${String.fromCharCode(65+i)}</i>`,s.person===id,'pz-statement'+(s.links[id]?' bound':''))).join('');
      const boxes=exhibits.map(([id,title,msg])=>{
        const who=statements.findIndex(([person])=>s.links[person]===id);
        return btn('exhibit',id,`<i>${who<0?'◇':String.fromCharCode(65+who)}</i><span><strong>${title}</strong>${label(msg)}</span>`,'pz-exhibit'+(who>=0?' bound':''));
      }).join('');
      const wires=statements.map(([id],i)=>{
        const j=exhibits.findIndex(([key])=>key===s.links[id]);
        return j<0?'':`<path d="M0 ${i*100+50} C60 ${i*100+50} 40 ${j*100+50} 100 ${j*100+50}"/>`;
      }).join('');
      return `<div class="pz-board"><div>${people}</div><svg aria-hidden="true" viewBox="0 0 100 300" preserveAspectRatio="none" fill="none">${wires}</svg><div>${boxes}</div></div>
        <div class="pz-rule">${s.person?'为 '+label(statements.find(([key])=>key===s.person)[1])+' 选择一份对应的证物。':'证词与证物　·　已配对 '+Object.keys(s.links).length+' / 3　·　重新点选可以改线'}</div>`;
    },
    act(s,a,v){
      if(a==='person')s.person=s.person===v?'':v;
      if(a==='exhibit'){
        if(!s.person)return '先在左侧选中一份陈述，再点右侧证物连线。';
        for(const who of Object.keys(s.links))if(s.links[who]===v)delete s.links[who];
        s.links[s.person]=v;s.person='';
      }
      if(a==='lie')s.lie=v;
      if(a!=='verify')return;
      if(!s.matched){
        if(Object.keys(s.links).length!==3)return '还有陈述没连上。已配对的两端应有相同字母。';
        if(s.links.vera!=='vera')return '先看房门。链条从哪一侧扣住，和谁的说法有关？';
        if(s.links.harley!=='harley')return '对照 21:02 这次行动。哪一份记录能反映台口的权限？';
        s.matched=true;return;
      }
      if(!s.lie)return '选择一位说法与证物不符的人。';
      return s.lie==='noel'||'要找的是不可能在灯塔发报的人。再看供电时间、月牙孔和试潜表。';
    }
  };

  // 只在用户实际按键时发一个短促的等频电报码音，无计时要求。
  let tone;
  function ping(long){
    if(!UI.pref.sound||!UI.pref.sfx||document.hidden||!window.AudioContext)return;
    try{
      tone??=new AudioContext();
      if(tone.state==='suspended')tone.resume().catch(()=>{});
      const t=tone.currentTime, end=t+(long ? .18 : .06), o=tone.createOscillator(), gain=tone.createGain();
      o.frequency.value=670;
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(.068*UI.pref.sfx,t+.008);
      gain.gain.setValueAtTime(.068*UI.pref.sfx,end-.01);
      gain.gain.linearRampToValueAtTime(0,end);
      o.connect(gain);gain.connect(tone.destination);o.start();o.stop(end+.01);
      o.onended=()=>{o.disconnect();gain.disconnect()};
    }catch{ /* 没有音频设备时仍可看屏幕操作。 */ }
  }
  const beacon = {
    image:'tower', title:'有人听见吗', task:'照着求救牌，用长短两个电键打出三组信号。',
    hints:[
      '牌上的圆点表示短按，横线表示长按。点一下按钮就够了，无需按住。',
      '两端都是 S，中间一个 O。每个字母有三格，电台自动分组。',
      '依次点短、短、短，长、长、长，短、短、短。最后按「发送求救」。'
    ],
    done:'三组脉冲依次送出。指针停了一瞬，越过零点，朝海峡另一边摆过去了。',
    check:'发送求救',
    start:()=>({code:''}),
    draw(s){
      const n=s.code.length;
      const groups=['S','O','S'].map((letter,i)=>{
        const slots=[0,1,2].map(j=>{
          const k=i*3+j,signal=s.code[k];
          return `<i class="${k===n?'cursor':''}">${signal?signal==='.'?'·':'−':''}</i>`;
        }).join('');
        return `<div><span>${letter}</span><div>${slots}</div></div>`;
      }).join('');
      let plot='M0 29';
      for(let i=0;i<9;i++){
        const key=s.code[i];
        if(!key)break;
        const x=12+i*48+Math.floor(i/3)*22;
        plot+=' H'+x+' v-18 h'+(key==='.'?9:30)+' v18';
      }
      return `<div class="pz-radio"><div class="pz-plate">求救信号
          <span>S　· · ·</span><span>O　− − −</span><span>S　· · ·</span></div>
        <div class="pz-scope"><svg viewBox="0 0 480 36" preserveAspectRatio="none" aria-hidden="true"><path d="${plot} H480"/></svg>
          <div class="pz-groups" role="img" aria-label="已输入${s.code.replaceAll('.','短').replaceAll('-','长')}">${groups}</div></div>
        <div class="pz-keys">
          ${btn('pulse','short','<i>·</i>短','pz-knob',n>=9?'disabled':'')}
          ${btn('pulse','long','<i>−</i>长','pz-knob',n>=9?'disabled':'')}
          ${btn('undo','',icon('back')+'退一格','pz-option',n?'':'disabled')}
        </div></div>`;
    },
    act(s,a,v){
      if(a==='pulse'&&s.code.length<9){
        s.code+=v==='short'?'.':'-';ping(v==='long');
      }
      if(a==='undo')s.code=s.code.slice(0,-1);
      if(a!=='verify')return;
      if(s.code.length!==9)return '还差 '+(9-s.code.length)+' 格。每按一次就记下一格。';
      const first=[...s.code].findIndex((ch,i)=>ch!=='...---...'[i]);
      return first===-1||'第 '+(Math.floor(first/3)+1)+' 组与求救牌不同。用「退一格」改到第 '+(first+1)+' 格。';
    }
  };

  const items={suite,tape,glass,shaft,wire,case:deduction,beacon};
  function play(id,container,finish,ctx){
    const game=items[id];
    const panel=document.createElement('section');
    panel.className='pz';
    panel.dataset.puzzle=id;
    panel.setAttribute('aria-label',game.title);
    container.replaceChildren(panel);
    container.scrollTop=0;
    const serial=two(Object.keys(items).indexOf(id)+1);
    let s=game.start(),hint=0,solved=false,closed=false;
    const stage=()=>s.connected||s.matched?2:1;
    const action=(key,title,symbol)=>btn(key,'',(symbol?icon(symbol):'')+title,'pz-tool');
    function end(result){
      if(closed||panel.parentNode!==container)return;
      closed=true;panel.onclick=null;
      finish(result);
    }
    function render(message='',clicked=null,showTop=false){
      const pos=container.scrollTop;
      panel.dataset.step=solved?'solved':String(stage());
      if(solved){
        panel.innerHTML=`<article class="pz-solved" role="status">
          <img src="engine/shell.svg" alt="">
          <div class="pz-kicker">调查完成　/　${serial}</div>
          <h2>${game.title}</h2>${line(game.done)}
          ${btn('continue','', '继续'+icon('right'),'primary pz-primary')}</article>`;
        container.scrollTop=0;
        if(document.body.classList.contains('keynav'))panel.querySelector('button').focus({preventScroll:true});
        return;
      }
      const check=typeof game.check==='function'?game.check(s):game.check;
      const tip=hint?`<div class="pz-hint" role="status"><span>${hint===3?'答案':'提示 '+hint}</span>${line(game.hints[hint-1])}</div>`:'';
      // 复用已经解码的底片，连续连线或移动楼层时不闪白。
      const fragment=document.createElement('template');
      fragment.innerHTML=`
        <header class="pz-head">
          <div class="pz-title"><span>${serial}</span><h2>${game.title}</h2></div>
          <div class="pz-tools">
            ${action('reset','重置','history')}
            ${action('hint',['提示','下一条','看答案','收起'][hint],'eye')}
            ${action('skip','跳过','right')}
          </div>
          ${line(game.task)}
        </header>
        ${tip}<div class="pz-work">${game.draw(s,ctx)}</div>
        <footer class="pz-foot">
          <div class="pz-feedback" role="status" aria-live="polite">${message?icon('pin')+line(message):''}</div>
          ${btn('verify','',check+icon('right'),'primary pz-primary')}
        </footer>`;
      const existing=new Map([...panel.querySelectorAll('img')].map(img=>[img.getAttribute('src'),img]));
      for(const img of fragment.content.querySelectorAll('img')){
        const old=existing.get(img.getAttribute('src'));
        if(old)img.replaceWith(old);
      }
      panel.replaceChildren(fragment.content);
      container.scrollTop=showTop?0:pos;
      if(message)container.scrollTop=container.scrollHeight;
      if(clicked&&document.body.classList.contains('keynav')){
        const same=[...panel.querySelectorAll('button:enabled')].find(button=>button.dataset.action===clicked.action&&button.dataset.value===clicked.value);
        const focus=same||panel.querySelector('.pz-work button:enabled')||panel.querySelector('[data-action="verify"]');
        focus.focus({preventScroll:true});
      }
    }
    panel.onclick=event=>{
      const target=event.target.closest('button[data-action]');
      if(!target||target.disabled||closed||!panel.contains(target)||panel.parentNode!==container)return;
      const {action:a,value:v}=target.dataset;
      if(solved){if(a==='continue')end('solved');return}
      if(a==='skip'){end('skip');return}
      if(a==='reset'){s=game.start();hint=0;render('',target.dataset,true);return}
      if(a==='hint'){hint=(hint+1)%4;render('',target.dataset,true);return}
      const step=stage(),result=game.act(s,a,v);
      solved=result===true;
      render(typeof result==='string'?result:'',target.dataset,step!==stage());
    };
    render();
  }
  globalThis.Puzzles={items,play};
})();

