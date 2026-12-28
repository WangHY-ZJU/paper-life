// The postcard is kept as a real PNG so it can also be saved by long press.
const posters=new Map()
let flip=null,branch=null,collection='ending'
function clearCard(target){
  const old=posters.get(target)
  if(old?.url)URL.revokeObjectURL(old.url)
  posters.delete(target)
}
function activeCard(){return dialog.open&&mode==='detail'?'saved':'main'}
function cardMarkup(s,id) {
  return `<div class="postcard" id="${id}Card">
    <div class="loading-art" role="status">正在生成结局卡…</div>
    <img class="cardimg" width="1080" height="1620" alt="${shareCopy(s).replaceAll('"','&quot;')}" hidden>
  </div>`
}
function drawCard(target,s){
  clearCard(target)
  const frame=$('#'+target+'Card')
  const img=frame.querySelector('img')
  const owner={s,frame}
  posters.set(target,owner)
  const button=frame.closest('.result,.saved-layout').querySelector('[data-act="savecard"]')
  button.disabled=true
  posterBlob(s).then(blob=>{
    if(posters.get(target)!==owner)return
    owner.blob=blob
    owner.url=URL.createObjectURL(blob)
    owner.file='论文人生_'+s.personality[0].replaceAll(' ','')+'_'+routeCode(s)+'.png'
    img.onload=()=>{
      img.hidden=false
      frame.querySelector('.loading-art')?.remove()
      button.disabled=false
    }
    const failed=()=>{
      if(posters.get(target)!==owner)return
      frame.innerHTML='<div class="textcard"><h2>'+s.personality[0]+'</h2><p>'+shareCopy(s)+'</p><button class="flat" data-act="retrycard">重新生成图片</button></div>'
    }
    img.onerror=failed
    if(/MicroMessenger/i.test(navigator.userAgent)&&typeof FileReader!=='undefined'){
      const reader=new FileReader()
      reader.onload=()=>{if(posters.get(target)===owner)img.src=reader.result}
      reader.onerror=()=>{img.src=owner.url}
      reader.readAsDataURL(blob)
    }else img.src=owner.url
  }).catch(()=>{
    if(posters.get(target)!==owner)return
    frame.innerHTML='<div class="textcard"><h2>'+s.personality[0]+'</h2><p>'+shareCopy(s)+'</p><button class="flat" data-act="retrycard">重新生成图片</button></div>'
  })
}
function retryCard(){
  const id=activeCard(),current=posters.get(id)
  if(current){current.frame.outerHTML=cardMarkup(current.s,id);drawCard(id,current.s)}
}
function saveCard(){
  const active=posters.get(activeCard())
  if(!active?.url)return
  if(/MicroMessenger/i.test(navigator.userAgent)){
    const tip='请长按结局卡保存，或截屏分享'
    if(dialog.open)dialog.querySelector('.save-message').textContent=tip
    else notice(tip)
    return
  }
  const a=document.createElement('a')
  a.href=active.url
  a.download=active.file
  document.body.appendChild(a)
  a.click()
  a.remove()
  if(dialog.open)dialog.querySelector('.save-message').textContent='已请求下载。手机上也可长按图片保存。'
  else notice('已请求下载，手机也可长按图片保存')
}
function buttons(){
  const share=typeof navigator.share==='function' && typeof navigator.canShare==='function'
  return `<div class="export-actions">
    <button class="pixel primary" data-act="savecard" disabled>${icon('save')}保存结局卡</button>
    <button class="copy-btn" data-act="${share?'sendcard':'copy'}">${icon(share?'share':'copy')}${share?'分享图片':'复制文案'}</button>
  </div>`
}
async function sendCard(){
  const a=posters.get(activeCard())
  if(!a?.blob)return
  try{
    const file=new File([a.blob],a.file,{type:'image/png'})
    if(navigator.canShare({files:[file]}))return await navigator.share({files:[file]})
  }catch(err){if(err.name==='AbortError')return}
  if(dialog.open)dialog.querySelector('.save-message').textContent='当前浏览器不支持直接分享图片，请保存后分享。'
  else notice('当前浏览器不支持图片分享，请先保存')
}
async function copyResult(){
  const s=posters.get(activeCard())?.s||state
  const txt=shareCopy(s)
  try{
    await navigator.clipboard.writeText(txt)
    if(dialog.open&&dialog.querySelector('.save-message'))dialog.querySelector('.save-message').textContent='结果文案已复制'
    else notice('结果文案已复制')
  } catch {
    modal('manual','选中后复制','<textarea aria-label="游戏结果" readonly>'+txt+'</textarea>')
    dialog.querySelector('textarea').select()
  }
}
function showEnding(s,fresh,newType){
  const pass=afterword(s).split(' · ')
  branch=flip?null:alternate(s)
  const trial=flip||branch
  const change=trial?`<div class="fork">
      <div class="fork-head">${icon('undo')}${flip?'平行结局':'如果当时……'}<small>${MONTHS[trial.k]}</small></div>
      <div class="fork-line"><span>${flip?'原来':'本局'}</span><p>${trial.from}</p></div>
      <div class="fork-line alt"><span>${flip?'现在':'改成'}</span><p>${trial.to}</p></div>
      <button class="switch" data-act="parallel">${flip?'回到原来的结局':'只改这一步，看看结局'}</button>
    </div>`:''
  paint('ending',`<section class="result">
    <h1 class="visually-hidden">科研人格 · ${s.personality[0]}，结局 · ${s.ending[0]}</h1>
    ${cardMarkup(s,'main')}
    <div class="summary">
      <div class="end-state">${icon('star')}${fresh?'解锁新结局':newType?'发现新人格':flip?'平行人生':'结局达成'}<small>${!fresh&&newType?Object.keys(db.personas).length:count()} / ${!fresh&&newType?PERSONAS.length:ENDINGS.length}</small></div>
      <div class="dest"><b>${pass[0]}</b><p>${pass[1]}</p><button class="flat" data-act="storyend">后日谈</button></div>
      ${stats(s.n,s.e,s.h)}
      ${s.edition===3?'<p class="last-beat">'+s.history[s.history.length-1].reply+'</p>':''}
    </div>
    ${buttons()}
    ${change}
    <nav class="end-menu">
      <button data-act="history">${icon('undo')}回看选择</button>
      <button data-act="gallery">${icon('book')}我的图鉴</button>
      <button data-act="restart">${icon('play')}申请重来</button>
    </nav>
  </section>`)
  drawCard('main',s)
}
function readEnding(){
  const s=state
  modal('epilogue',s.ending[0],`${closingLine(s)}<p>${s.ending[2]}</p><p>${s.ending[3]}</p>
    <div class="where">${afterword(s)}</div>
    <button data-act="copy" class="flat">${icon('copy')}复制结果文案</button><div class="save-message" role="status"></div>`)
}
function parallel(){
  if(screen!=='ending')return
  if(flip){
    db.run.moves=flip.original
    delete db.run.original
    flip=null
  }else if(branch){
    flip={...branch,original:[...db.run.moves]}
    db.run.original=flip.original.slice()
    db.run.moves=[...branch.moves]
  }else return
  renderPlay()
}
function remember(run){
  if(!isValid(run)||run.moves.length!==8)return
  const s=fromSave(run)
  db.personas[s.personality[3]]={role:s.role,moves:s.moves,edition:s.edition}
}
function endingArt(id){
  return `<span class="ending-thumb" aria-hidden="true" style="--illus:url('${atlasFile(id)}.jpg');--column:${id%2*100}%;--row:${Math.floor((id%8)/2)*100/3}%"></span>`
}
function gallery(kind){
  collection=kind==='persona'?'persona':'ending'
  const byType=collection==='persona'
  const group=byType?PERSONAS:ENDINGS
  const savedList=byType?db.personas:db.archive
  modal('gallery','我的图鉴',`<div class="tabs">
    <button data-act="gallery" aria-pressed="${!byType}">结局 ${count()}/${ENDINGS.length}</button>
    <button data-act="types" aria-pressed="${byType}">科研人格 ${Object.keys(db.personas).length}/${PERSONAS.length}</button>
    </div>
    <p class="hint">点亮的卡片可以回看和保存，点锁查看线索。</p>
    <div class="shelves">${group.map(([name],id)=>{
      const run=savedList[id]
      const found=run?fromSave(run):null
      return `<button data-act="entry" data-id="${id}" class="entry ${found?'found':''}">${found?endingArt(found.id):icon('lock')}<span class="num">${pad(id+1)}</span><b>${found?name:'未解锁'}</b></button>`
    }).join('')}</div>`)
}
function entry(id){
  const byType=collection==='persona'
  const run=(byType?db.personas:db.archive)[id]
  const back=`<button data-act="${byType?'types':'gallery'}" class="flat">${icon('book')}返回图鉴</button>`
  if(!run){
    modal('hintbox',(byType?'人格 ':'结局 ')+pad(id+1)+' · 线索',`<p>${byType?PERSONAS[id][2]:ENDINGS[id][4]}</p>${back}`)
    return
  }
  const s=fromSave(run)
  modal('detail',byType?s.personality[0]:s.ending[0],`<div class="saved-layout">
    ${cardMarkup(s,'saved')}
    <div class="saved-content">${buttons()}<div class="save-message" role="status"></div>
      <div class="inside"><h3>后日谈</h3>${closingLine(s)}<p>${s.ending[2]}</p><p>${s.ending[3]}</p></div>
      <div class="where">${afterword(s)}</div>${stats(s.n,s.e,s.h)}${back}
    </div></div>`)
  drawCard('saved',s)
}
