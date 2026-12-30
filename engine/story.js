/* 退潮之前 · 无网络依赖的章节读取器与路线计算。 */
(() => {
  "use strict";
  const names = {d:'Diana',j:'Jill',h:'Harley Quinn',q:'Quinn',v:'Vera',n:'Noel',i:'Iris',m:'Mina',u:'未知来电','-':''};
  const book = {names, chapters:[], nodes:Object.create(null), clues:Object.create(null), endings:[], list:[], warnings:[]};
  const eq = (v,code) => v.includes(code);
  const tokens = exp => (exp || '').match(/[a-zA-Z0-9_]+/g) || [];
  const matches = (exp,flags) => !exp || exp.split('/').some(group => group.split('&').every(k =>
    k.startsWith('!') ? !flags.has(k.slice(1)) : flags.has(k)));
  const chapter = (id,number,title,pov,source) => {
    const ch = {id,number,title,pov,nodes:[],index:book.chapters.length};
    book.chapters.push(ch);
    let node;
    for (let row of source.trim().split(/\r?\n/)) {
      row = row.trim();
      if (!row || row.startsWith('//')) continue;
      const [a,b,c,d,e,f] = row.slice(1).split('|').map(x=>x.trim());
      const mark = row[0];
      if (mark==='@') {
        if (book.nodes[a]) throw Error('节点重复 '+a);
        node = {id:a,name:b,time:c,place:d,music:e,pov:f||pov,ch,lines:[],edges:[],from:[],clues:[],checks:[],index:book.list.length};
        book.list.push(node);
        book.nodes[a]=node;
        ch.nodes.push(node);
      } else if (mark==='?') {
        node.edges.push({text:a,to:b,flag:c,kind:'choice'});
      } else if (mark==='^') {
        node.edges.push({test:a,to:b,kind:'condition'});
      } else if (mark==='>') {
        node.edges.push({to:a,kind:'next'});
      } else if (mark==='!') {
        node.puzzle=a;
        node.edges.push({to:b,kind:'puzzle'});
      } else if (mark==='=') {
        node.end={id:a,title:b,desc:c,kind:d||'结局',node};
        book.endings.push(node.end);
      } else if (mark==='+') {
        if(book.clues[a])book.warnings.push('证据重复 '+a);
        const clue={id:a,title:b,text:c,node,line:node.lines.length-1};
        book.clues[a]=clue;
        node.clues.push(clue);
        node.lines.at(-1).clues.push(clue);
      } else {
        const parts = row.match(/^(?:\[([^\]]+)\])?([^|]+)\|([^|]+)\|([^|]+)(?:\|([^|]*))?$/);
        if (!parts) throw Error((node?.id||id)+' 行格式错误 '+row);
        const [,test,pic,who,text,sound]=parts;
        node.lines.push({pic:pic.trim(),who:who.trim(),text:text.trim(),sound:sound?.trim(),test,clues:[],index:node.lines.length});
      }
    }
  };
  // 旧存档的 via 指向剧本边号。按钮顺序单独编排，避免总把某类选择放在同一边。
  const reverseChoices=new Set('b10 c02 c10 d06 d13 e08 f02 f12 g09 h02 i04 j03 j12 j15 k17 l14 l19 m15'.split(' '));
  function buttonFor(node,via){return node.choices.findIndex(e=>e.index===via)}
  function compile() {
    book.first=book.list[0].id;
    book.ordered=[];
    for(const n of book.list){
      n.from=[];
      n.checks=[...new Set(n.edges.flatMap(e=>tokens(e.test)))];
      n.choices=n.edges.filter(e=>e.kind==='choice');
      if(reverseChoices.has(n.id))n.choices.reverse();
      n.kind=n.end?'end':n.puzzle?'puzzle':n.choices.length?'choice':'next';
      n.art=n.lines.find(l=>!l.test).pic;
    }
    for(const n of book.list){
      n.edges.forEach((e,i)=>{
        const dest=book.nodes[e.to];
        if(!dest)throw Error('去向不存在 '+n.id+' → '+e.to);
        e.index=i;
        dest.from.push({node:n,edge:e});
      });
    }
    const count=new Map(book.list.map(n=>[n.id,n.from.length]));
    const work=book.list.filter(n=>!n.from.length);
    for(let i=0;i<work.length;i++){
      const n=work[i]; book.ordered.push(n);
      n.depth=Math.max(-1,...n.from.filter(s=>s.node.ch===n.ch).map(s=>s.node.depth))+1;
      for(const e of n.edges){
        count.set(e.to,count.get(e.to)-1);
        if(count.get(e.to)===0)work.push(book.nodes[e.to]);
      }
    }
    if(work.length!==book.list.length)throw Error('剧情树内出现循环，请检查去向');
    book.endings.sort((a,b)=>a.id.localeCompare(b.id,'en',{numeric:true}));
    for(const [i,end] of book.endings.entries())end.index=i;
    return book;
  }
  function next(n,flags) {
    if(n.choices.length)return n.edges;
    const edge=n.edges.find(e=>matches(e.test,flags));
    return edge?[edge]:[];
  }
  function addClues(node, flags, limit=Infinity) {
    for(const clue of node.clues) if(clue.line<=limit&&matches(node.lines[clue.line].test,flags))flags.add(clue.id);
    return flags;
  }
  // 上一节点的选项序号保存在下一项里，两个按钮即使去向相同也不会混淆。
  function trace(path, limit=Infinity, validate=false) {
    const flags=new Set(), frames=[];
    if(!Array.isArray(path)||!path.length||path.length>book.list.length||path[0].id!==book.first)throw Error('起点无效');
    let prior=null;
    for(let p=0;p<path.length;p++){
      const step=path[p];
      const node=book.nodes[step.id];
      if(!node)throw Error('章节不存在');
      if(prior){
        const edge=prior.edges[step.via];
        if(!edge||edge.to!==node.id||(validate&&!next(prior,flags).includes(edge)))throw Error('无效分支 '+node.id);
        if(edge.flag)flags.add(edge.flag);
      }
      const lines=node.lines.filter(l=>matches(l.test,flags));
      frames.push({node,lines,step});
      addClues(node,flags,p===path.length-1?limit:Infinity);
      prior=node;
    }
    const last=frames.at(-1);
    return {flags,frames,node:last.node,lines:last.lines};
  }
  function solve(id, preferred=[], line=-1) {
    // DAG 逆向裁剪，只关心通向目标期间会读取的标记。优先延续玩家已经做过的选择。
    const goal=book.nodes[id];
    if(!goal)return null;
    const test=goal.lines[line]?.test;
    const deps=new Map([[id,new Set(tokens(test))]]);
    for(let i=book.ordered.length-1;i>=0;i--){
      const n=book.ordered[i];
      if(n===goal)continue;
      const viable=n.edges.filter(e=>deps.has(e.to));
      if(!viable.length)continue;
      const set=new Set(n.checks);
      for(const e of viable)for(const k of deps.get(e.to))set.add(k);
      deps.set(n.id,set);
    }
    const tried=new Set();
    const fav=new Map(preferred.slice(1).map((s,i)=>[preferred[i].id,s.via]));
    const path=[];
    function search(node,via,flags) {
      if(!deps.has(node.id))return false;
      const key=node.id+'#'+[...deps.get(node.id)].filter(k=>flags.has(k)).join(',');
      if(tried.has(key))return false;
      tried.add(key);
      path.push({id:node.id,via});
      if(node===goal && matches(test,flags))return true;
      if(node!==goal){
        addClues(node,flags);
        const options=next(node,flags).filter(e=>deps.has(e.to));
        const first=options.findIndex(e=>e.index===fav.get(node.id));
        if(first>0)options.unshift(options.splice(first,1)[0]);
        for(const e of options){
          const copy=new Set(flags);
          if(e.flag)copy.add(e.flag);
          if(search(book.nodes[e.to],e.index,copy))return true;
        }
      }
      path.pop();
      return false;
    }
    return search(book.nodes[book.first],0,new Set())?path:null;
  }
  function validState(s){
    if(!s||!Array.isArray(s.path)||!Number.isInteger(s.line)||!['text','choice','puzzle','end'].includes(s.phase))return false;
    try{
      const ctx=trace(s.path,s.line,true);
      if(!ctx.lines.some(l=>l.index===s.line))return false;
      if(s.phase!=='text'&&(s.phase!==ctx.node.kind||ctx.lines.at(-1).index!==s.line))return false;
      return true;
    } catch {return false}
  }
  Object.assign(book,{chapter,compile,matches,tokens,trace,solve,next,buttonFor,addClues,validState});
  globalThis.VN=book;
  globalThis.chapter=chapter;
})();
