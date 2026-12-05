const $=s=>document.querySelector(s), main=$('main'),canvas=$('canvas'),c=canvas.getContext('2d'),dialog=$('dialog')
const rand=Math.random,sin=Math.sin,cos=Math.cos,clamp=x=>Math.max(0,Math.min(1,x))
const cards=[[1,-.05,.20,8,33],[2,.126,.337,-8,50],[5,-.18,.458,8,43],[4,.208,.558,-9,46],[3,-.272,.715,6,0],[6,.265,.766,-5,72]].map(([id,x,y,r,pos])=>{
 const el=document.createElement('button'),img=new Image()
 img.src='photos/0'+id+(id===4?'.png':'.jpg');img.alt='合照 '+id
 img.style.objectPosition='50% '+pos+'%';el.className='photo';el.style.setProperty('--r',r+'deg')
 el.append(img);main.insertBefore(el,$('#music'))
 el.onclick=()=>{dialog.firstElementChild.src=img.src;dialog.showModal()}
 return {el,x,y}
})
dialog.onclick=()=>dialog.close()
const player=$('audio'),music=$('#music')
function fade(){
 const t=player.currentTime, remaining=player.duration-t
 player.volume=.82*clamp(Math.min(t/1.5,Number.isFinite(remaining)?remaining/4:1))
}
function status(){
 music.textContent=player.paused?'▷　背景音乐　♫':'Ⅱ　背景音乐　♫'
 music.setAttribute('aria-pressed',String(!player.paused))
}
player.onplay=player.onpause=status
player.ontimeupdate=fade
player.volume=0
let autoStart=true
function startMusic(){
 if(!player.paused)return
 player.play().catch(()=>{
  if(player.error)music.textContent='音乐加载失败'
  else status()
 })
}
function tryAutoStart(e){
 if(!autoStart || document.hidden || music.contains(e?.target))return
 startMusic()
}
player.addEventListener('playing',()=>{autoStart=false},{once:true})
music.onclick=()=>{
 autoStart=false
 if(player.paused)startMusic()
 else player.pause()
}
for(const type of ['WeixinJSBridgeReady','visibilitychange','touchend','pointerup','click','keydown']){
 document.addEventListener(type,tryAutoStart,{capture:true,passive:true})
}
window.addEventListener('pageshow',tryAutoStart)
player.addEventListener('canplay',()=>tryAutoStart(),{once:true})
tryAutoStart()
let W,H,h,topY,base,wide
function resize(){
 W=innerWidth;H=main.clientHeight
 const mobile=W<=H,d=Math.min(devicePixelRatio,1.6)
 canvas.width=W*d;canvas.height=H*d;c.setTransform(d,0,0,d,0,0)
 h=Math.min(H*(mobile?.62:.8),W*(mobile?1.54:.64))
 wide=Math.min(h,W*.975);base=mobile?H*.555+h*.5:H*.49+h*.5;topY=base-h
 main.style.setProperty('--h',wide+'px');main.style.setProperty('--floor',base-h*.06+'px')
 for(const {el,x,y} of cards){el.style.left=W/2+x*wide+'px';el.style.top=topY+y*h+'px'}
}
onresize=resize;resize()
const flakes=Array.from({length:420},()=>[rand(),rand(),rand(),rand()*7])
const dust=Array.from({length:3800},()=>[rand(),rand()**2,rand()*7])
const points=Array.from({length:20500},()=>{
 const u=rand()**.68,a=rand()*6.283,side=rand()**.36
 const radius=(.009+.47*u)*side*(.87+.13*sin(44*u+.5*sin(5*a))) 
 return [u,a,radius,rand()**4,rand()*7]
})
function glow(color){
 const b=document.createElement('canvas');b.width=b.height=64
 const g=b.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32)
 grad.addColorStop(0,'#fffde5');grad.addColorStop(.09,color);grad.addColorStop(.32,color+'55');grad.addColorStop(1,color+'00')
 g.fillStyle=grad;g.fillRect(0,0,64,64);return b
}
const gold=glow('#ffae45'),pink=glow('#ff477a')
function light(b,x,y,r){c.drawImage(b,x-r,y-r,r*2,r*2)}
function spark(x,y,r){
 c.fillStyle='#fff6c8';c.beginPath()
 for(let j=0;j<8;j++){let a=j*Math.PI/4,s=j%2?r*.105:r;c.lineTo(x+cos(a)*s,y+sin(a)*s)}
 c.fill();light(gold,x,y,r*1.6)
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,start=performance.now()
function draw(now){
 if(!player.paused)fade()
 const t=reduced?10:(now-start)/1000,p=clamp(t/6.6),spin=t*.235+1.2*(1-p)**2
 c.clearRect(0,0,W,H);c.globalCompositeOperation='lighter'
 for(const [x,y,s,a] of flakes){
 c.globalAlpha=.2+.6*s;c.fillStyle='#ffece9'
 c.beginPath();c.arc(x*W+10*sin(a+t*.35),((y+t*(.009+s*.029))%1)*H,.35+s**4*1.65,0,7);c.fill()
 }
 for(const [x,y,a] of dust){
 const X=x*W,Y=base+(y-.25)*H*.125+sin(x*11)*9
 c.globalAlpha=.36+.29*sin(a+t*1.5)
 light(gold,X,Y,a>6.92?16:1+a*.36)
 }
 c.save();c.translate(W/2,topY);c.scale(wide/800,h/800)
 for(const [u,a,r,s,f] of points){
 const k=clamp((p*1.22+u-1)*5);if(!k)continue
 const angle=a+spin+2*(1-k),z=sin(angle),x=800*r*cos(angle)*(1+.5*(1-k)),y=800*(u+.116*r*z+.08*(1-k)) + 5*sin(a*6+u*32)
 const blink=.56+.44*sin(f+t*(1+s*3))
 c.globalAlpha=k*(.38+.75*blink)*(.76+.24*z)
 if(s>.997)spark(x,y,4+blink*10)
 else if(s>.6)light(f>4.9?gold:pink,x,y,4+s*blink*8)
 else{c.fillStyle=f>5?'#ffd17b':f>2?'#ff719c':'#ffc5cf';const size=.7+2.3*s;c.fillRect(x,y,size,size)}
 }
 for(let i=0;i<2600;i++){
 const v=i/2600;if(v>p)break
 const u=1-v,a=v*31-spin,r=410*u+14,x=cos(a)*r,y=u*800+sin(a)*r*.17
 c.globalAlpha=.53+.38*sin(a)
 light(gold,x,y,6);c.fillStyle='#fff4bc';c.fillRect(x,y,1.7,1.7)
 light(gold,x+sin(i*71)*13,y+cos(i*31)*9,2+2*sin(i+t))
 if(i%101===0)spark(x,y,9+6*sin(t*3+i))
 }
 c.scale(1,wide/h);c.globalAlpha=clamp((t-6.25)*1.8)
 light(gold,0,0,108+10*sin(2*t))
 for(let i=0;i<10;i++){
 const xy=j=>{let a=j*Math.PI/5-Math.PI/2,r=j%2?21:50;return [cos(a)*r,sin(a)*r]}
 c.beginPath();c.moveTo(0,0);c.lineTo(...xy(i));c.lineTo(...xy(i+1));c.closePath()
 c.fillStyle=i%2?'#ffb84e':'#fff7c9';c.fill();c.strokeStyle='#fff4c9';c.stroke()
 }
 c.restore()
 for(const {el,y} of cards){
 const k=clamp((p*1.18+y-1)*6);el.style.opacity=k;el.style.visibility=k?'visible':'hidden'
 el.style.translate='0 '+((1-k)*35+sin(t*1.2+10*y)*2)+'px'
 }
 if(!reduced)requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
if(reduced)addEventListener('resize',draw)



const giftCard=$('#card'), unwrap=$('#unwrap'), dismiss=$('#dismiss'), giftImage=$('#card img')
$('#gift').onclick=()=>{
 unwrap.hidden=false
 giftImage.hidden=dismiss.hidden=true
 giftCard.showModal()
}
unwrap.onclick=()=>{
 unwrap.hidden=true
 giftImage.hidden=dismiss.hidden=false
 dismiss.focus()
}
dismiss.onclick=()=>giftCard.close()
giftCard.onclick=e=>{if(e.target===giftCard)giftCard.close()}
