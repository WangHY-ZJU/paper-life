// The game and saved image use the same full-resolution card. Artwork is provided by
// the three 2×4 scene atlases. The canvas sets live Chinese text and interface trim.
const posterSize=[1080,1620]
const cardFonts='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Hiragino Sans GB",sans-serif'
function posterLayout(c,s,atlas,logo){
  const [W,H]=posterSize, gold='#ffcf45', cream='#fff4d8', dark='#141136', navy='#1b1847', mint='#94f4dc', rose='#ae3e37', purple='#4d4781'
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const style=(size,bold=700)=>{c.font=bold+' '+size+'px '+cardFonts}
  function write(str,x,y,size,color,align='left',bold=700,maxWidth=950){
    style(size,bold)
    while(c.measureText(str).width>maxWidth && size>25){style(--size,bold)}
    c.fillStyle=color
    c.textAlign=align
    c.textBaseline='middle'
    c.fillText(str,Math.round(x),Math.round(y))
    return size
  }
  // Wrap at Chinese clause boundaries where possible. Keep numbers, English
  // words and closing quotation marks together, and avoid orphaned punctuation.
  function paragraph(str,y,lines,sz,lead,bold=500){
    const units=str.match(/[A-Za-z0-9.]+%?|./gu)
    let result
    const max=930
    for(;sz>=36;sz--){
      style(sz,bold)
      const widths=[0]
      for(const u of units)widths.push(widths[widths.length-1]+c.measureText(u).width)
      const n=units.length
      for(let count=Math.ceil(widths[n]/max);count<=lines;count++){
        const target=widths[n]/count
        let states=new Map([[0,{score:0,rows:[]}]])
        for(let k=0;k<count;k++){
          const next=new Map()
          for(const [i,state] of states){
            for(let j=i+1;j<=n&&widths[j]-widths[i]<=max;j++){
              if((k===count-1)!==(j===n))continue
              if(/^[，。！？；、：”’）％」》]/.test(units[j]||'')||/[（“‘《「 ]$/.test(units[j-1]))continue
              const clean=/[，。？！；：、”」]/.test(units[j-1])
              const score=state.score+((widths[j]-widths[i]-target)/sz)**2+(clean?0:30)+(j<n&&units[j]===' '?5:0)
              if(!next.has(j)||score<next.get(j).score){
                next.set(j,{score,rows:state.rows.concat(units.slice(i,j).join('').trim())})
              }
            }
          }
          states=next
        }
        if(states.has(n)){result=states.get(n).rows;break}
      }
      if(result)break
    }
    if(!result)throw new Error('Text does not fit the result card')
    const start=y-(result.length-1)*lead/2
    result.forEach((r,i)=>write(r,75,start+i*lead,sz,dark,'left',bold,max))
    return [sz,result.length]
  }
  function glint(x,y,q,color){
    rect(x-q,y-4*q,q*2,q*8,color);rect(x-4*q,y-q,q*8,q*2,color);rect(x-2*q,y-2*q,4*q,4*q,color)
  }
  const [name,quote,review]=s.personality
  const art=s.id%8, aw=atlas.width/2, ah=atlas.height/4
  c.save()
  c.imageSmoothingEnabled=false
  rect(0,0,W,H,'#0a0924')
  rect(8,8,W-16,H-16,'#7e71bd')
  rect(15,15,W-30,H-30,'#383060')
  rect(22,22,W-44,H-44,navy)
  c.drawImage(atlas,Math.round((art%2)*aw)+3,Math.round(Math.floor(2)*ah)+3,Math.floor(aw)-6,Math.floor(ah)-6,24,24,1032,514)
  rect(24,538,1032,7,'#0b0a27')
  // The game title and the ending illustration remain distinct at phone size.
  for(let side of [0,1]){
    const x=side?978:66, y=26
    rect(x-8,y+505,58,8,gold)
    rect(x+15,y+493,12,32,gold)
  }
  const tint=['#ffa1b4','#ffdb73',mint,'#bbb5ff'][[2,1,0,3,1,3,1,0,3,2,1,2,3,0,2,1,0,2,3,1,0,1,2,3][s.id]]
  rect(210,607,135,4,'#8178ad');rect(735,607,135,4,'#8178ad')
  glint(376,609,4,tint);glint(704,609,4,tint)
  write('科 研 人 格',540,605,43,tint,'center')
  style(106,900)
  const size=Math.min(106, Math.floor(875/c.measureText(name).width*106))
  write(name,545,713,size,'#080720','center',900)
  write(name,540,707,size,'#975434','center',900)
  write(name,540,698,size,gold,'center',900)
  write('“'+quote+'”',540,803,48,'#fff9e6','center',600,963)
  rect(30,866,1020,598,'#0b0b2a')
  rect(30,857,1020,598,'#f4d59b')
  rect(30,857,1020,587,cream)
  for(let i=0;i<34;i++){
    rect(30+i*30,857,15,8,navy)
    rect(30+i*30,1447,15,8,navy)
  }
  const num=String(s.id+1).padStart(2,'0')
  rect(73,904,202,72,rose)
  write('结局 '+num,174,937,42,'#fff9e7','center',800,190)
  write(s.ending[0],306,935,61,dark,'left',900,700)
  const body=paragraph(epigram(s),1064,2,46,62)
  for(let x=75;x<1003;x+=28)rect(x,1162,15,4,'#bcb293')
  rect(76,1196,12,42,'#7061af')
  write('审稿人 #2',112,1215,45,purple,'left',800)
  const comment=paragraph(review,1338,3,45,59)
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality='high'
  c.drawImage(logo,53,1472,233,117)
  write(ROLES[s.role].name+' · '+ROLES[s.role].year,337,1532,39,'#dedbfc','left',700)
  const code=routeCode(s)
  for(let i=0;i<8;i++){
    const x=627+i*47+(i>3?9:0)
    rect(x,1510,42,52,'#3c3669')
    write(code[i],x+21,1534,34,i===7?gold:cream,'center',800)
  }
  c.restore()
  return {size,body,comment}
}

const artImages=new Map()
function fetchArt(file){
  if(!artImages.has(file))artImages.set(file,new Promise((ok,no)=>{
    const img=new Image()
    img.onload=()=>ok(img)
    img.onerror=()=>{artImages.delete(file);no(new Error(file))}
    img.src=''+file+(file==='logo'?'.png':'.jpg')
  }))
  return artImages.get(file)
}
const atlasFile=id=>['ending-a','ending-b','ending-c'][Math.floor(id/8)]
function readyArt(id){return Promise.all([fetchArt(atlasFile(id)),fetchArt('logo')])}
function warmArt(){
  const names=state.edition===3&&!state.has('audit')&&!state.has('math')&&!state.has('self')?['ending-c','ending-b']:['ending-a','ending-b']
  for(const file of names)fetchArt(file).catch(()=>{})
}
function posterBlob(s){
  return readyArt(s.id).then(async([atlas,logo])=>{
    if(document.fonts)await document.fonts.ready
    const board=document.createElement('canvas')
    ;[board.width,board.height]=posterSize
    posterLayout(board.getContext('2d'),s,atlas,logo)
    return new Promise((ok,no)=>board.toBlob(b=>b?ok(b):no(new Error('PNG')),'image/png'))
  })
}
