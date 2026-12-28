'use strict'
const $=s=>document.querySelector(s)
const app=$('#app'),dialog=$('#dialog'),toolbar=$('#tools')
const icons={
  save:'M10 2h4v9h4v2h-2v2h-2v2h-4v-2H8v-2H6v-2h4zM3 16h3v4h12v-4h3v6H3z',
  share:'M16 2h6v6h-6V7h-2v1h-2v1h-2v1H8v4h2v1h2v1h2v1h2v-1h6v6h-6v-3h-3v-1h-2v-1H9v-1H7v-1H2V9h5V8h2V7h2V6h2V5h3z',
  play:'M4 2h3v2h4v2h4v2h4v2h3v4h-3v2h-4v2h-4v2H7v2H4z',
  book:'M1 3h8v1h2v1h2V4h2V3h8v17h-8v1h-2v1h-2v-1H9v-1H1zm2 2v13h6v1h2V7H9V6H8V5zm18 0h-5v1h-1v1h-2v12h2v-1h6z',
  home:'M10 2h4v2h2v2h2v2h2v2h2v3h-3v9h-5v-7h-4v7H5v-9H2v-3h2V8h2V6h2V4h2z',
  audio:'M2 9h4V7h2V5h2V3h3v18h-3v-2H8v-2H6v-2H2zm13-2h2v2h2v6h-2v2h-2v-3h2v-4h-2zm4-3h2v2h1v2h1v8h-1v2h-1v2h-2v-3h1v-2h1V9h-1V7h-1z',
  muted:'M1 9h4V7h2V5h2V3h3v18H9v-2H7v-2H5v-2H1zm13-1h3v2h1v1h1v-1h1V8h3v3h-2v2h2v3h-3v-2h-3v2h-3v-3h2v-2h-2z',
  help:'M7 2h10v2h2v7h-2v2h-3v3h-4v-5h3V9h2V5H9v3H5V4h2zm3 16h4v4h-4z',
  close:'M4 3h3v2h2v2h2v2h2V7h2V5h2V3h3v4h-2v2h-2v2h-2v2h2v2h2v2h2v4h-3v-2h-2v-2h-2v-2h-2v2H9v2H7v2H4v-4h2v-2h2v-2h2v-2H8V9H6V7H4z',
  undo:'M8 3h3v5h7v2h3v3h1v5h-2v2H9v-3h9v-1h1v-2h-1v-2h-7v5H8v-2H6v-2H4v-2H2V9h2V7h2V5h2z',
  lock:'M8 2h8v2h2v6h2v12H4V10h2V4h2zm1 3v5h6V5zm2 9v4h2v-4z',
  heart:'M4 4h6v2h4V4h6v2h2v8h-2v2h-3v2h-2v2h-2v2h-2v-2H9v-2H7v-2H4v-2H2V6h2z',
  file:'M5 2h11v2h2v2h2v16H4V2zm2 4v2h6V6zm0 5v2h10v-2zm0 5v2h10v-2z',
  star:'M11 1h2v2h1v3h1v2h8v2h-2v2h-2v2h-2v3h1v3h1v2h-3v-2h-3v-2h-2v2H8v2H5v-2h1v-3h1v-3H5v-2H3v-2H1V8h8V6h1V3h1z',
  copy:'M8 2h13v16h-4v4H3V6h5zm2 2v2h7v10h2V4zM5 8v12h10V8z'
}
function icon(name){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" fill-rule="evenodd"><path d="'+icons[name]+'"/></svg>'}
const artLabels=['背着书包走进秋日校园','咖啡和亮了一夜的显示器','师兄捧起学术新星奖杯','笑着的 AI 和漫天的数学手稿','两张一模一样的实验曲线','和小满边吃边聊','三位等待回答的老师','夕阳下抛起学位帽的毕业生','趴在键盘上的橘猫','两人观察模型区分视频的结果','小满在校稿','直播间里的问号','对照两张猫的照片','仔细批注论文的教授','食堂和红烧茄子','AI 助手分发邮件','和小满讨论黑板上的难题','晚霞下的校园']
function picture(id){return '<div class="picture" role="img" aria-label="'+artLabels[id]+'" style="--sheet:url('+(id>=9?'episodes':'chapters')+'.jpg);--x:'+id%3*50+'%;--y:'+Math.floor((id%9)/3)*50+'%"></div>'}
const key='paper-life-v1'
let db={run:null,archive:{},personas:{},sound:true},saved=true,screen='home',state=null,mode='',toastTimer,ctx
// 未标注版本的本地存档沿用旧剧本，避免把过去的选项字母套到不同问题上。
function fromSave(run){return play(run.role,run.moves,run.edition===3?3:2)}
function isValid(run) {
  if(!run||!['ug','grad'].includes(run.role)||!Array.isArray(run.moves)||run.moves.length>8||!run.moves.every(i=>Number.isInteger(i)&&i>=0&&i<=3))return false
  try{return fromSave(run).history.length===run.moves.length}catch{return false}
}
try{
  const item=JSON.parse(localStorage.getItem(key))
  if(item){
    db.sound=item.sound!==false
    if(isValid(item.run))db.run=item.run
    for(const [id,entry] of Object.entries(item.archive||{})){
      if(isValid(entry)&&fromSave(entry).id===Number(id))db.archive[id]=entry
    }
    for(const old of [...Object.values(db.archive),...Object.values(item.personas||{})])remember(old)
  }
}catch{saved=false}
function save(){
  try{localStorage.setItem(key,JSON.stringify(db)); saved=true}
  catch{if(saved)notice('浏览器限制了存档，本局只能在当前页面保留。');saved=false}
}
function notice(msg){
  $('#toast').textContent=msg;$('#toast').classList.add('visible')
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),2200)
}
// Single short UI effects. No soundtrack or network calls.
function tick(type='click'){
  if(!db.sound)return
  try{
    if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)()
    if(ctx.state==='suspended')ctx.resume()
    const a=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime
    a.type='square'
    const [f,q,len]=type==='end'?[360,1100,.21]:type==='back'?[420,260,.075]:[580,760,.055]
    a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(q,t+len)
    v.gain.setValueAtTime(.022,t);v.gain.exponentialRampToValueAtTime(.0001,t+len)
    a.connect(v);v.connect(ctx.destination);a.start(t);a.stop(t+len)
  }catch{}
}
const count=()=>Object.keys(db.archive).length
const pad=v=>String(v).padStart(2,'0')
function tool(act,ic,label){return '<button class="tool" data-act="'+act+'" aria-label="'+label+'" title="'+label+'">'+icon(ic)+'</button>'}
function tools(){
  toolbar.innerHTML=(screen!=='home'?tool('home','home','返回主菜单'):'')+
    tool('sound',db.sound?'audio':'muted',db.sound?'关闭音效':'打开音效')+tool('help','help','游戏说明')
}
function paint(next,html){
  if(next!=='ending'){flip=null;branch=null;clearCard('main')}
  screen=next;document.body.dataset.screen=screen
  tools()
  app.innerHTML=html
  window.scrollTo(0,0)
  app.focus({preventScroll:true})
}
function home(){
  const playing=db.run && db.run.moves.length<8
  paint('home',`<section class="menu">
    <h1><img src="logo.png" alt="论文人生" width="1774" height="887" fetchpriority="high"></h1>
    <p>在 AI 时代，写完你的第一篇论文。</p>
    <nav class="actions">
      <button type="button" class="pixel primary" data-act="${playing?'resume':'new'}">${icon('play')}${playing?'继续游戏':'开始游戏'}</button>
      <button type="button" class="pixel secondary" data-act="gallery">${icon('book')}结局图鉴 <small>${count()}/${ENDINGS.length}</small></button>
      ${playing?'<button class="newgame" data-act="new">开始新游戏</button>':db.run&&db.run.moves.length===8?'<button class="newgame" data-act="resume">上次结局</button>':''}
    </nav>
  </section>
  <p class="disclaimer">故事纯属虚构</p>`)
}
function chooseRole(prior=null){
  paint('choose',`<section class="select stage">
    ${prior?.ending?ticket(prior)+'<h2 class="again">选择身份，重新开学</h2>':'<h1>选择你的身份</h1>'}
    <div class="rolelist">${Object.entries(ROLES).map(([id,r])=>`
      <button class="role" data-act="start" data-id="${id}">${picture(r.art)}
        <span class="role-name">${r.name}<small>${r.year}</small></span>
        <span class="mission">${r.mission}</span>
        ${stats(...r.init)}
      </button>`).join('')}
    </div>
    <p class="caption">${db.run&&db.run.moves.length<8?'选择身份后将替换本局存档，已收集的结局会保留。':'选择身份开始游戏 · 每局 8 次选择'}</p>
  </section>`)
}
function stats(n,e,h){
  return '<span class="stats">'+[n,e,h].map((v,i)=>`<span>${icon(['heart','file','star'][i])}${METRICS[i]} <b>${v}</b></span>`).join('')+'</span>'
}
function changes(d){
  return d.map((v,i)=>v?`<span class="delta ${v>0?'up':'down'}">${METRICS[i]} ${v>0?'+':''}${v}</span>`:'').join('')
}
function begin(role){
  flip=null
  db.run={role,moves:[],edition:3};save();renderPlay()
}
function pick(i){
  if(screen!=='story'||!state.node.options[i])return
  db.run.moves.push(i);save();renderPlay()
}
function renderPlay(){
  state=fromSave(db.run)
  const s=state
  if(s.ending){
    const base=db.run.original
    if(!flip&&Array.isArray(base)&&isValid({role:s.role,moves:base,edition:s.edition})&&base.length===8){
      const candidate=alternate(play(s.role,base,s.edition))
      if(candidate&&candidate.moves.join('')===s.moves.join(''))flip={...candidate,original:base.slice()}
    }
    const fresh=!db.archive[s.id],newType=!db.personas[s.personality[3]]
    remember(db.run)
    db.archive[s.id]={role:db.run.role,moves:[...db.run.moves],edition:s.edition}
    save()
    showEnding(s,fresh,newType)
    return
  }
  if(s.history.length===3||s.history.length===7)warmArt()
  const k=s.history.length,n=s.node,r=ROLES[s.role],prev=s.history[s.history.length-1]
  const prevHtml=prev?`<div class="receipt"><div><strong>上回选择</strong>${changes(prev.diff)}</div><p>${prev.reply}</p></div>`:
    `<div class="receipt"><div><strong>本学年目标</strong></div><p>${r.mission}</p></div>`
  paint('story',`<section class="stage playing">
    <div class="progress"><span>${r.name} · ${r.year}</span>
      <div aria-hidden="true">${MONTHS.map((m,j)=>'<i class="'+(j<=k?'on':'')+'"></i>').join('')}</div>
      <b>${pad(k+1)} <span>/ 08</span></b></div>
    <div class="board">
      <aside class="illustration">${picture(n.art)}${stats(s.n,s.e,s.h)}${prevHtml}${prev?.note?draftStrip(prev.note):""}</aside>
      <article class="chapter">
        <div class="month">${MONTHS[k]}</div>
        <h1>${n.title}</h1>
        <div class="storycopy">${n.body.split('\n').map(p=>'<p>'+p+'</p>').join('')}</div>
        <div class="answers">${n.options.map((o,i)=>`<button class="answer" data-act="pick" data-id="${i}"><b>${'ABCD'[i]}</b><span>${o.text}</span></button>`).join('')}</div>
      </article>
    </div>
    <footer><button class="flat" data-act="history">${icon('book')}科研手记</button>
    <button class="flat" data-act="undo" ${k===0?'disabled':''}>${icon('undo')}上一步</button></footer>
  </section>`)
}
function goBack(k){
  if(!db.run||k<0||k>=db.run.moves.length)return
  delete db.run.original;flip=null;db.run.moves=db.run.moves.slice(0,k);save();renderPlay()
}
function modal(kind,title,html){
  if(mode==='detail')clearCard('saved')
  mode=kind
  dialog.className=kind
  dialog.innerHTML=`<div class="modalhead"><h2 id="dialog-title">${title}</h2>${tool('close','close','关闭')}</div><div class="modalbody">${html}</div>`
  if(!dialog.open){
    if(typeof dialog.showModal==='function')dialog.showModal()
    else dialog.setAttribute('open','')
  }
  dialog.querySelector('.modalbody').scrollTop=0
  dialog.querySelector('[data-act="close"]').focus({preventScroll:true})
}
if(typeof dialog.close!=='function')dialog.close=()=>{dialog.removeAttribute('open');clearCard('saved')}
dialog.addEventListener('close',()=>clearCard('saved'))
function help(){
  modal('help','玩法说明',`<div class="instructions">
  <p>选一个身份，走过八次选择。你会交出一篇什么样的论文，又会成为怎样的研究者？</p>
  <div>${icon('heart')}<p><b>精力</b>　熬夜会消耗精力。耗尽后仍能继续，最后一晚可能有意外来客。</p></div>
  <div>${icon('file')}<p><b>证据</b>　原稿、日志和复现实验，决定你的说法能否经得起核验。</p></div>
  <div>${icon('star')}<p><b>热度</b>　围观的人越多，你越容易获得关注和提名。</p></div>
  <p>署名、合作和核验记录也会影响结局。打开「科研手记」可回到任一选择。结局卡下方的字母记录本局八次选择。保存图片或长按卡片即可收藏。图鉴分开记录结局和人格，每个条目会保留最近一次达成的卡片。</p>
  <p class="fine">${saved?'进度与图鉴自动保存在本机浏览器中。':'本机浏览器限制了存档，刷新后进度可能丢失。'}支持按 A / B / C / D 选择，Esc 关闭弹窗。</p>
  <p class="fine">本作是虚构的校园喜剧。学生、学校、论文争议、JEPA 实验和数学突破均为剧情设定。科研人格仅供娱乐。</p>
  </div>`)
}
function historyPanel(){
  const s=state
  modal('history','科研手记',`<p class="hint">${s.history.length?'回到某一步重新选择，会改写后续经历。已解锁的结局会保留。':'你的每次选择和它带来的变化都会记在这里。'}</p>
    ${s.history.map((m,i)=>`<div class="record"><div><b>${MONTHS[i]} · ${m.title}</b><button class="flat" data-act="rewind" data-id="${i}">重选</button></div><strong>${m.text}</strong><p>${m.reply}</p>${m.note?draftStrip(m.note):""}${changes(m.diff)}</div>`).join('')}`)
}
const actions={
  parallel,storyend:readEnding,savecard:saveCard,sendcard:sendCard,retrycard:retryCard,types:()=>gallery('persona'),
  home,help,restart:retryLife,close:()=>dialog.close(),gallery,entry,new:()=>chooseRole(),start:begin,resume:renderPlay,
  sound:()=>{db.sound=!db.sound;save();tools();notice(db.sound?'音效已开启':'音效已关闭')},
  pick,undo:()=>goBack(state.history.length-1),history:historyPanel,
  rewind:i=>{dialog.close();goBack(i)},copy:copyResult
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]')
  if(!button||button.disabled)return
  const {act,id}=button.dataset
  if(!Object.prototype.hasOwnProperty.call(actions,act))return
  actions[act](act==='start'?id:Number(id))
  tick(act==='pick'&&screen==='ending'?'end':['close','home','undo','rewind'].includes(act)?'back':'click')
})
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return
  const b=dialog.getBoundingClientRect()
  if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)dialog.close()
})
document.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||dialog.open||screen!=='story')return
  const i=['a','b','c','d'].indexOf(e.key.toLowerCase())
  if(i>=0)app.querySelectorAll('.answer')[i]?.click()
})
home()
const preload=new Image()
preload.src='chapters.jpg'
