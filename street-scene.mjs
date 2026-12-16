// Orthographic street. All artwork is drawn locally, with photos loaded on demand.
export function mountStreet() {
const hero=document.querySelector('.studio-cover')
const headline=hero.querySelector('#companyHeadline')
const original=Array.from(headline.childNodes)
const anchor=document.createComment('Original heading position')
const root=document.createElement('div')
root.id='weco-street'
root.hidden=true
root.innerHTML=`<div class="ws-site">
    <div class="scene" data-lenis-prevent aria-label="위코 거리">
      <canvas aria-label="도면을 따라 골조와 외벽, 간판, 가로수가 차례로 들어서는 여섯 동의 입체 거리"></canvas>
      <div class="copy">
        <div class="eyebrow"><i></i> BRAND &amp; SPACE DESIGN</div>
        <span class="street-heading">브랜드가 생기고,<br>공간이 만들어지고,<br>거리가 달라집니다.</span>
      </div>
      <div class="spots"></div>
      <button type="button" class="closer" hidden>거리 확대　＋</button>
      <div class="zoomBar" hidden>
        <button type="button" class="backCity">↖　거리 전체</button>
        <div class="zoomNav"><button type="button" class="moveL" aria-label="왼쪽 건물">←</button><div><small class="district"></small><button type="button" class="zone"></button></div><button type="button" class="moveR" aria-label="오른쪽 건물">→</button></div>
      </div>
      <div class="meter"><b>01</b><span></span>05</div>
    </div>
    <div class="track">
      <button type="button" class="play" aria-label="재생"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 4L20 12L6 20Z"/></svg></button>
      <div class="rail">
        <input type="range" min="0" max="1000" value="0" aria-label="거리 완성 과정">
        <div class="steps"><button type="button">도면</button><button type="button">골조</button><button type="button">외벽</button><button type="button">브랜딩</button><button type="button">점등</button></div>
      </div>
      <div class="scroll"><span>↓</span> 스크롤</div>
    </div>
    <dialog class="room" hidden aria-label="공간 둘러보기" data-lenis-prevent>
      <div class="room-page">
        <div class="room-nav">
          <button type="button" class="out" aria-label="거리로 돌아가기" autofocus><span aria-hidden="true">←</span> 거리로 돌아가기</button>
          <div class="cycle">
            <button type="button" aria-label="이전 공간"><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button>
            <b></b>
            <button type="button" aria-label="다음 공간"><svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button>
          </div>
        </div>
        <div class="room-art" aria-busy="false"></div>
        <div class="street-project">
          <h2 aria-live="polite"></h2>
          <a class="guide">공간 가이드 ↗</a>
          <a class="ask" href="#contact" data-conversion="external_inquiry_form" data-consult-placement="street-detail" target="_blank" rel="noopener noreferrer">상담 신청 <span aria-hidden="true">↗</span></a>
        </div>
      </div>
    </dialog>
</div>`
const heading=root.querySelector('.street-heading')
const titleNodes=Array.from(heading.childNodes)
heading.remove()
const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s))
const canvas=q('canvas'),c=canvas.getContext('2d'),scene=q('.scene'),range=q('input[type=range]'),steps=all('.steps button'),play=q('.play'),room=q('.room')
const names=['고기집','와인바','쇼룸','미용실','사무실','주택']
const narrow=matchMedia('(prefers-reduced-motion: reduce)')
const compact=matchMedia('(max-width: 980px), (pointer: coarse)')
const startProgress=.081
const config={duration:10,angle:23,trees:true,night:true}
let W,H,D,S,ox,oy,ax,az,bx,bz,by,p=startProgress,target=p,night=0,sky,ink,turn=0,look=0,running=!narrow.matches,frame=0,last=0,view=-1,hover=-1,wait=0,visible=true,mounted=false
const PI=Math.PI,cl=x=>Math.min(1,Math.max(0,x)),mix=(x,y,a)=>x+(y-x)*a,sm=t=>t*t*(3-2*t),at=(a,b,t=p)=>sm(cl((t-a)/(b-a))),rgba=(r,g,b,a)=>'rgba('+r+','+g+','+b+','+a+')'
const rgbCache=new Map()
function rgb(a){if(!rgbCache.has(a)){let x=parseInt(a.substring(1),16);rgbCache.set(a,[x>>16,(x>>8)&255,x&255])}return rgbCache.get(a)}
function tint(a,b,t=night){if(t===0)return a;if(t===1)return b;let u=rgb(a),v=rgb(b);return 'rgb('+u.map((x,i)=>Math.round(mix(x,v[i],t))).join(',')+')'}
function paint(a,b){return tint(a,b||'#393c44',night*.83)}
function grad(x,y,u,v,...cols){let g=c.createLinearGradient(x,y,u,v);cols.forEach((a,i)=>g.addColorStop(i/(cols.length-1),a));return g}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.startsWith('rgba')?col.replace(/,[^,]+[)]$/,',0)'):col.startsWith('rgb')?col.replace('rgb(','rgba(').replace(')',',0)'):col.slice(0,7)+'00');disk(x,y,r,g)}
function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(points,fill,stroke,width=.7,close=true){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath()
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
const P=(x,y,z)=>[ox+ax*x+az*z,oy+bx*x-by*y+bz*z]
const poly=(pts,col,stroke,weight)=>path(pts.map(pt=>P(...pt)),col,stroke,weight)
const line=(a,b,col,w=.7)=>path([P(...a),P(...b)],null,col,w,false)
function plane(x,y,z,w,d,col,st,l){poly([[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]],col,st,l)}
function face(x,y,z,w,h,color){poly([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],color)}
function side(x,y,z,d,h,color){poly([[x,y,z],[x,y,z+d],[x,y+h,z+d],[x,y+h,z]],color)}
function box(x,y,z,w,h,d,f,s,t){
 if(h<=.001)return
 side(x,y,z,d,h,s||f);face(x,y,z+d,w,h,f);plane(x,y+h,z,w,d,t||f)
}
function local(x,y,z,fn){let [u,v]=P(x,y,z);c.save();c.transform(ax,bx,0,by,u,v);fn();c.restore()}
function fade(k,f){if(k<=.001)return;c.save();c.globalAlpha*=cl(k);f();c.restore()}
let seed=874
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const lots=[
 [-16,5.18,-.02,4.2,3.6,1,'#6c6659','#504b41','#39382f','#3d4137','炭 火'],
 [-10.54,4.48,.48,5.05,3.15,2,'#b05d44','#844530','#633124','#812e27','CAVE'],
 [-5.75,6.22,-.06,5.37,3.33,2,'#f0e8d7','#cbc3ae','#a29b87','#bd6236','ATELIER'],
 [.88,4.28,.36,4.38,3.86,1,'#d9d5c8','#b9baad','#969789','#89967c','HAIR'],
 [5.55,5.2,-.12,5.38,3,3,'#555b59','#404947','#303839','#45494b','STUDIO'],
 [11.54,4.37,-.74,4.4,2.7,2,'#ece6d9','#c9c5bf','#999895','#4a5052','']
]
const spots=lots.map((l,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<b aria-hidden="true">+</b><em>'+names[i]+'</em>';b.setAttribute('aria-label',names[i]+' 보기');q('.spots').append(b);b.onclick=()=>open(i);b.onpointerenter=()=>{hover=i;kick()};b.onpointerleave=()=>{hover=-1;kick()};return b})
let zoom=0,aim=0,lotIndex=2,siteX=-2.64,siteH=2.53,siteZ=0
const zoomBar=q('.zoomBar'),closer=q('.closer'),zone=q('.zone'),district=q('.district')
// Keep the return button below the fixed header when entering from a partial scroll.
function alignStreet(){
 if(root.getBoundingClientRect().top>=-1)return
 if(window.__lenis)window.__lenis.scrollTo(0,{immediate:true})
 else window.scrollTo({top:0,behavior:'instant'})
}
function centerOn(i){
 alignStreet()
 if(p<.82)p=target=.82
 lotIndex=(i+6)%6
 zone.textContent=names[lotIndex]+' 실내 보기 ↗'
 district.textContent='0'+(lotIndex+1)+' / 06'
 let [x,w,z,d,h,n]=lots[lotIndex]
 if(!aim){siteX=x+w/2;siteH=Math.min(3.1,h*n*.37);siteZ=z}
 aim=1;target=p;look=0;hover=-1
 if(narrow.matches){zoom=1;siteX=x+w/2;siteH=Math.min(3.1,h*n*.37);siteZ=z}
 icon();kick()
}
function resetZoom(){
 if(aim&&running)wait=Math.max(wait,2)
 aim=0
 if(narrow.matches)zoom=0
 kick()
}
closer.onclick=()=>centerOn(2)
zone.onclick=()=>open(lotIndex)
q('.backCity').onclick=()=>{alignStreet();resetZoom()}
q('.moveL').onclick=()=>centerOn(lotIndex-1)
q('.moveR').onclick=()=>centerOn(lotIndex+1)
function zoomFrame(dt){
 const l=lots[lotIndex],follow=1-Math.exp(-dt*7)
 const approach=(u,v)=>Math.abs(u-v)<.001?v:mix(u,v,follow)
 zoom=approach(zoom,aim);siteX=approach(siteX,l[0]+l[1]*.5);siteH=approach(siteH,Math.min(3.1,l[4]*l[5]*.37));siteZ=approach(siteZ,l[2])
 return zoom!==aim||(aim&&(siteX!==l[0]+l[1]*.5||siteH!==Math.min(3.1,l[4]*l[5]*.37)||siteZ!==l[2]))
}
function detailFacade(i,f,w,a){
 const saved=seed;seed=334+f+i
 if(i===1){
 for(let j=0;j<24;j++)for(let x=j%2?-.2:0;x<w;x+=.44){
 const u=Math.max(.006,x)
 rect(u,j*.13+.014,Math.min(x+.422,w)-u,.11,rand()>.55?'#69201233':'#ffaf7524')
 }
 }
 if(i===2||i===5){
 for(let y=.1;y<a;y+=.37){
 rect(0,y,w,.011,'#6a54432e')
 for(let x=y%.74>.36?.45:.06;x<w;x+=.92)rect(x,y,.012,Math.min(.37,a-y),'#6a54432e')
 }
 }
 if(i===4)for(let j=0;j<=4;j++){
 const x=(.08+(w-.16)*j/4)
 rect(x-.044,0,.115,a,'#292c2d')
 rect(x-.04,0,.025,a,'#9c9989')
 }
 seed=saved
}
function fixtures(i,k,x,w,z,a,h,back){
 if(k<=.002)return
 const saved=seed;seed=i+19
 const bronze=paint('#72583c','#665340'),edge=paint('#363833','#28262a')
 fade(k,()=>{
 if(i===0||i===1||i===2){
 let top=a+.07
 for(let j=0;j<3;j++){
 let X=x+w*(.22+j*.28)
 line([X,top,z],[X,top+.08,z+.3],edge,.038*S)
 box(X-.095,top-.02,z+.22,.19,.11,.17,edge,null,bronze)
 let [u,v]=P(X,top-.12,z+.25)
 if(night>.04){
 glow(u,v,S*.57,rgba(255,191,88,night*.42))
 poly([[X-.05,top,z+.11],[X+.05,top,z+.11],[X+.45,top-.64,z+.11],[X-.45,top-.64,z+.11]],rgba(255,211,117,.17*night))
 }}
 }
 if(i===1||i===2){
 for(let j=0;j<3;j++){
 let mid=x+w*.5+(w-(i===1?.2:.4))*(j-1)/3
 let size=(w-(i===1?.2:.36))/3-.2
 let Y=a+.19
 box(mid-size/2,Y,z,size,.09,.16,paint(i===1?'#632f26':'#ada491'),null,paint('#f1dcc0'))
 if(i===1)for(let l=0;l<13;l++){
 const angle=l/12*PI
 line([mid+Math.cos(angle)*.49,h-.74+Math.sin(angle)*.49,z+.02],[mid+Math.cos(angle)*.62,h-.74+Math.sin(angle)*.62,z+.02],'#723522a3',.026*S)
 }
 if(i===2&&j!==1){
 box(mid-.43,Y+.12,z+.21,.86,.21,.23,paint('#90684c'),paint('#674831'),paint('#4b4b32'))
 for(let l=0;l<19;l++){
 let [u,v]=P(mid-.39+rand()*.78,Y+.39+rand()*.12,z+.32)
 disk(u,v,S*(.043+rand()*.052),paint(rand()>.55?'#708446':'#576d35','#243824'))
 if(l%4===0)disk(u,v,.032*S,'#f0b18c')
 }
 }}
 }
 if(i===0||i===1||i===3){
 const X=x+w-.27, y=a-.39
 line([X,y,z],[X,y,z+.93],edge,.038*S)
 for(let r of [.29,.79])line([X,y,z+r],[X,y-.18,z+r],edge,.022*S)
 const u=P(X,y-.47,z+.58)
 c.save();c.translate(...u);c.transform(az,bz,0,by,0,0)
 disk(0,0,.391,edge);disk(0,0,.358,tint('#fff4de','#ffd897',night))
 c.lineWidth=.025;c.strokeStyle=bronze;c.beginPath();c.arc(0,0,.313,0,PI*2);c.stroke()
 c.scale(.01,.01);c.textAlign='center';c.font='bold 38px Georgia';c.fillStyle='#362b23';c.fillText(['火','C','','H'][i],0,12)
 c.restore()
 }
 if(i===0){
 for(let X of [x+.22,x+w-.25]){
 const [u,v]=P(X,1.96,z+.19)
 c.save();c.translate(u,v);c.scale(S,S)
 if(night)glow(0,0,.62,rgba(255,111,42,night*.74))
 c.fillStyle=tint('#c55230','#ff7634',night);c.beginPath();c.ellipse(0,0,.16,.285,0,0,PI*2);c.fill()
 for(let j=-3;j<=3;j++)rect(-.13,j*.055,.26,.012,'#78332199')
 rect(-.09,-.31,.18,.055,edge);rect(-.09,.25,.18,.055,edge);c.restore()
 }}
 if(i===4){
 const mid=x+w*.5
 for(let j=-1;j<=1;j++){
 let X=mid+j*1.28
 box(X-.026,.15,z,.052,2.05,.115,edge,edge,bronze)
 }
 box(mid-1.57,2.27,z,3.14,.105,.72,edge,edge,paint('#919695'))
 for(let j=-1;j<=1;j+=2)line([mid+j*.12,.91,z+.13],[mid+j*.12,1.43,z+.13],'#e0c79e',.026*S)
 }
 if(i===5){
 const mid=x+w*.72
 box(mid-.59,.16,z,1.18,2.13,.1,paint('#43352c'),null,bronze)
 for(let j=0;j<10;j++)face(mid-.537+j*.109,.19,z+.11,.096,2.02,paint(j%3?'#956443':'#9a7053','#5e483a'))
 face(mid-.39,.68,z+.13,.043,.7,'#dfc198')
 box(mid-.73,2.3,z,1.46,.13,.63,edge,edge,paint('#68665f'))
 for(let k=2;k>=0;k--)box(mid-.8,.015,z+k*.28,1.6,.06*(3-k),.28,paint('#b0aaa2'),null,paint('#eee8db'))
 for(let x1=x+.09;x1<x+2.13;x1+=.14)box(x1,0,z+.67,.08,.68,.09,bronze,edge,paint('#c09c75'))
 const [u,v]=P(mid-.74,1.96,z+.1);disk(u,v,.076*S,'#ffd68a')
 if(night>.02)glow(u,v,.96*S,rgba(255,174,77,.65*night))
 }
 })
 seed=saved
}
function tableware(x,z){
 box(x-.108,.66,z-.08,.21,.016,.16,'#c09a70',null,'#ede5ce')
 for(let i of [-1,1]){
 const [u,v]=P(x+i*.18,.722,z+.08*i)
 disk(u,v,.061*S,'#f1f0df');disk(u,v,.042*S,'#593a1d')
 }
}
function bicycle(x,z){
 const dark=paint('#373b38'),body=paint('#a86638')
 local(x,.014,z,()=>{
 c.scale(1,-1)
 for(let j of [-.52,.52]){
 disk(j,.34,.343,dark);disk(j,.34,.301,paint('#d4d3c9','#7c8488'))
 for(let n=0;n<8;n++){
 let a=n*PI/4
 path([[j,.34],[j+.295*Math.cos(a),.34+.295*Math.sin(a)]],null,'#4d51503b',.014,false)
 }
 }
 path([[-.52,.34],[-.16,.74],[.32,.74],[-.03,.32],[-.52,.34]],null,body,.05,false)
 path([[-.03,.32],[-.21,.87],[-.36,.87]],null,dark,.044,false)
 path([[.52,.34],[.26,.95],[.44,.98]],null,dark,.051,false)
 rect(-.35,.85,.32,.06,'#503828');rect(.38,.69,.31,.18,'#a98351')
 })
}
function walker(x,z,t,color,step,side,bag=false){
 const [u,v]=P(x,0,z)
 c.save();c.translate(u,v);c.scale(t*S*side,t*S)
 c.fillStyle='#2924142b';c.beginPath();c.ellipse(-.19*side,0,.35,.067,-.15*side,0,PI*2);c.fill()
 let d=Math.sin(step)*.166
 const pants=paint('#383737','#232839'),coat=paint(color,'#70635b'),skin=paint('#d7a07b','#bc886e')
 c.lineCap='round'
 for(let k of [-1,1]){
 let foot=k*(.096+d),h=Math.max(0,k*Math.cos(step))*.05
 path([[.074*k,-.54],[.08*k+.055+d*k*.58,-.275],[foot,-.07-h]],null,pants,.105,false)
 path([[foot,-.055-h],[foot+.096,-.05-h]],null,paint('#f2e9d6'),.064,false)
 }
 path([[-.125,-1.025],[.098,-1.04],[.187,-.51],[-.163,-.51]],coat)
 path([[-.09,-.975],[-.1-d*.5,-.78],[-.073-d,-.605]],null,coat,.089,false)
 disk(-.073-d,-.592,.041,skin)
 if(bag){
 path([[-.12-d,-.53],[-.074-d,-.63],[.03-d,-.53]],null,bronzeBag,.018,false)
 rect(-.167-d,-.54,.242,.263,bronzeBag)
 }
 rect(-.045,-1.115,.112,.148,skin);disk(.023,-1.17,.134,skin)
 disk(-.017,-1.209,.138,'#3d3329');disk(-.094,-1.146,.077,'#3d3329')
 if(bag)disk(-.148,-1.235,.063,'#3d3329')
 c.restore()
}
const bronzeBag='#b78550'
function vehicle(x,z,t){
 if(t<=.001)return
 const car=paint('#66807c','#3c595e'),metal=paint('#c8d1cb','#8b979f'),trim='#28312f'
 const h=.68*t
 plane(x-.21,.02,z-.14,3.13,1.34,'#292b3152')
 box(x,.21*t,z,2.86,.49*t,1.18,car,paint('#496d69'),paint('#8da8a0'))
 box(x-.03,.245*t,z-.016,2.92,.081*t,1.212,metal,metal,metal)
 const y=1.192*t
 poly([[x+.34,h,z],[x+.5,y,z+.08],[x+.5,y,z+1.1],[x+.34,h,z+1.18]],trim)
 poly([[x+.34,h,z+1.18],[x+.5,y,z+1.1],[x+1.83,y,z+1.1],[x+2.31,h,z+1.18]],paint('#435555','#263034'))
 poly([[x+1.83,y,z+1.1],[x+1.83,y,z+.08],[x+2.31,h,z],[x+2.31,h,z+1.18]],'#697d7c')
 for(let s of [0,.65,1.33]){
 line([x+.5+s,y,z+1.1],[x+(s===0?.34:s>.8?2.31:1.15),h,z+1.18],metal,.065*S)
 }
 box(x+.43,y,z+.061,1.49,.065*t,1.07,metal,metal,paint('#f6ead2','#c8c2b1'))
 for(let dx of [.59,2.26]){
 let [u,v]=P(x+dx,.264*t,z+1.205)
 disk(u,v,S*.251*t,'#252728');disk(u,v,S*.15*t,metal);disk(u,v,S*.085*t,'#6c7374')
 }
 face(x+.82,.58*t,z+1.19,.185,.033*t,metal)
 face(x+1.26,.58*t,z+1.19,.185,.033*t,metal)
 face(x+.03,.433*t,z+1.196,.11,.17*t,'#e5502e')
 for(let j of [0,1]){
 const [u,v]=P(x+2.84,.546*t,z+j*1.18)
 disk(u,v,.063*S,'#fff6ce')
 if(night>.01)glow(u,v,.65*S,rgba(255,220,149,.51*night))
 }
 if(night>0)poly([[x+2.88,.04,z+.21],[x+4.49,.04,z-.13],[x+4.49,.04,z+1.33],[x+2.88,.04,z+1]],rgba(255,222,152,.24*night))
}
function grid(){
 const light=tint('#e0e0da','#34404b')
 fade(.5-.34*at(.13,.6),()=>{
 for(let x=-39;x<=40;x+=1.4)line([x,0,-37],[x,0,38],light,.6)
 for(let z=-38;z<=40;z+=1.4)line([-45,0,z],[45,0,z],light,.6)
 })
}
function plan(){
 let k=at(0,.16)
 fade((1-at(.20,.38))*.9,()=>{
 const col='#303d43',sub='#8d989e'
 const seg=(a,b,t=k,w=1,s=col)=>line(a,a.map((v,i)=>mix(v,b[i],cl(t))),s,w)
 for(let z of [-6.8,1.2,3.1,6.5])seg([-19,.01,z],[19,.01,z],k*2,.8,sub)
 for(let i=0;i<lots.length;i++){
  let [x,w,z,d]=lots[i],u=cl(k*2.65-i*.25+.24),L=x+w
  seg([x,0,-8],[x,0,7.1],u,.6,sub);seg([x,0,z],[x,0,z-d],u,2)
  seg([x,0,z-d],[L,0,z-d],u,2);seg([L,0,z-d],[L,0,z],u,2)
  seg([x,0,z],[L-1.3,0,z],u,1.2);seg([x,0,z-1.62],[L-1.8,0,z-1.62],u,1.2)
  seg([L-1.8,0,z-1.62],[L-1.8,0,z-d],u,1.2)
  seg([x-.18,0,-6.6],[x+.18,0,-7],u)
  fade(u,()=>{
   const a=P(x,0,z);c.save();c.transform(ax,bx,az,bz,...a)
   c.lineWidth=.026;c.strokeStyle=col;c.beginPath();c.arc(w-1.3,0,1,-PI/2,0);c.stroke();rect(w-1.3,-1,.05,1,col)
   for(let j=0;j<8;j++)rect(w-1.3,-d+.18+j*.26,1.2,.04,sub)
   for(let j=0;j<3;j++){rect(.35+j*(w-2.2)/3,-1.14,.55,.59,'#b5bdbf');rect(.42+j*(w-2.2)/3,-1.06,.41,.43,sky)}
   c.font='500 .41px monospace';c.fillStyle=col;c.fillText(Math.round(w*1000).toLocaleString('en-US'),.35,-d+.75);c.restore()
  })
 }
 })
}
function base(t){
 let h=.36*t
 let [x,y]=P(-17.35,-h,-6.3)
 c.save();c.shadowColor=rgba(25,27,30,.28*t);c.shadowBlur=1.2*S*D;c.shadowOffsetY=.5*S*D
 plane(-17.35,-h,-6.3,34.7,12.6,paint('#dadad4'));c.restore()
 box(-17.35,-h,-6.3,34.7,h,12.6,paint('#c7c4bc'),paint('#afada5'),paint('#efede7','#737887'))
 plane(-17.35,.002,2.95,34.7,2.87,paint('#c9c7c0','#41434a'))
 for(let i=-17;i<=17;i+=1.25)line([i,0,.45],[i,0,2.9],paint('#d1cec6','#636873'),.5)
 for(let j=1;j<=2.9;j+=.64)line([-17.35,0,j],[17.35,0,j],paint('#d1cec6','#636873'),.5)
 for(let j of [2.87,5.83])box(-17.35,0,j,34.7,.055,.08,paint('#b2aca0'),null,paint('#edeae2'))
 for(let i=-16.8;i<16;i+=1.84)plane(i,.012,4.45,.9,.08,paint('#fffdf3','#a8a9b4'))
 for(let x of [-12.6,7.4])for(let i=0;i<7;i++)plane(x,.015,3.18+.37*i,1.59,.205,paint('#f6f4e9','#aaabb3'))
 for(let i=0;i<lots.length;i++){
 let [x,w,z,d,a,n]=lots[i],t=at(.12+i*.012,.48+i*.012)
 const h=a*n*t
 c.save();c.shadowColor=rgba(40,35,25,.22);c.shadowBlur=S*.45*D
 plane(x-.1,0,z-d-.09,w+.2,d+.22,'#33352f32');c.restore()
 poly([[x,0,z-d],[x-h*.42,0,z-d-h*.18],[x-h*.42,0,z-h*.18],[x,0,z]],rgba(40,35,22,.13*t))
 }
}
function windows(i,F,w,h,n,arched){
 const wood=i===0||i===1,fr=i===2?'#614832':i===3?'#7c806d':i===5?'#41392e':'#262929'
 const border=i===4?.095:.06
 const lower=F===0
 for(let j=0;j<n;j++){
 let size=w/n,mar=i===4?.04:i===1?.25:i===2?.155:i===5?.19:.1
 let u=size-2*mar,v=h-(lower?.12:.26)
 c.save();c.translate(j*size+mar,.08)
 if(i===1&&!lower)c.translate(0,.17)
 const arch=arched?u*.5:0
 function shape(a){c.beginPath();c.moveTo(a,v-a);c.lineTo(a,arch+a);if(arched)c.arc(u/2,arch+a,arch-a,PI,2*PI);else c.lineTo(u-a,a);c.lineTo(u-a,v-a);c.closePath()}
 shape(0);c.fillStyle=fr;c.fill();shape(border);c.clip()
 const on=at(.818+.012*i+.009*F+.011*j,.972+.004*i)*config.night
 const light=on*(.75+.25*rand())
 const A=tint(wood?'#3e3027':i===4?'#596260':'#8f7861','#ac602c',light)
 const B=tint(wood?'#97613f':i===4?'#b7c6c7':'#e4c299','#ffdf96',light)
 rect(0,0,u,v,grad(0,0,u*.2,v,A,B,wood?'#49332a':'#6c5d48'))
 rect(0,0,u*.12,v,'#1719174d')
 rect(u*.87,0,u*.13,v,'#2118094f')
 rect(0,0,u,.25,'#13151133')
 if(i===1||i===0)for(let b=.14;b<u;b+=.126)rect(b,0,.018,v,'#2617062b')
 if(i===0&&lower){
 const xc=u*.5
 rect(xc-.076,0,.152,.76,'#554637')
 path([[xc-.077,.68],[xc+.077,.68],[xc+.25,.89],[xc-.25,.89]],'#665549')
 rect(xc-.25,.88,.5,.03,'#d4b48a')
 rect(.08,v-1.03,u-.16,.34,'#80492d')
 for(let l=0;l<4;l++)rect(.12+l*(u-.19)/4,v-.99,.026,.24,'#5b341f')
 rect(xc-.16,v-.696,.32,.042,'#2f2b26')
 }else if(i===2&&lower&&j<2){
 rect(.15,.69,u-.3,.033,'#4c331e')
 for(let k=0;k<6;k++){
 const px=.225+k*(u-.43)/5
 path([[px-.09,.846],[px,.729],[px+.092,.84]],null,'#7a5d43',.015,false)
 path([[px-.095,.82],[px+.06,.8],[px+.12,1.12],[px+.056,1.092],[px+.098,1.59],[px-.11,1.53]],['#ac6f45','#eee8d6','#4a5552','#c8bca1','#5c4537','#ece1cd'][k])
 }
 }else if(i===1||i===0){
  for(let k=0;k<2;k++){
  let y=v*(.46+.17*k);rect(0,y,u,.063,'#443223')
  for(let r=.08;r<u-.08;r+=.14){
   let l=.14+.11*rand(),a=rand()>.4?'#392b22':'#65603c'
   rect(r,y-l,.074,l,a);rect(r+.022,y-l-.065,.03,.08,a);rect(r,y-l*.6,.07,.06,'#d6b680')
  }}
 }else if(i===3&&lower){
  rect(.15,.58,u-.3,v*.52,'#524934');rect(.18,.61,u-.36,v*.52-.06,'#b1b2a4')
 }else if(i===5||F>0&&i!==4){
  for(let r=.06;r<u*.33;r+=.075)rect(r,0,.052,v,'#fff5dd55')
 }else{
  rect(.17,v*.52,u*.36,v*.2,'#282c29');rect(u*.26,v*.67,.05,v*.1,'#37352f')
 }
 if(i===1&&lower){
 for(let k=0;k<4;k++){
 const xx=.105+k*.185
 rect(xx,v-.89,.072,.215,'#4a2719')
 rect(xx+.018,v-.975,.034,.12,'#532e1c')
 rect(xx,v-.832,.075,.082,'#ead5ac')
 }}
 let desk=v-.65
 rect(.08,desk,u-.16,.08,'#504132');rect(.16,desk,.06,.64,'#51433a');rect(u-.21,desk,.06,.64,'#51433a')
 if((i!==1||F===0)&&!(i===2&&lower)&&!(i===5&&lower)){
 for(let k=0;k<(u>1.5?2:1);k++){
 let x=k?.68*u:.16*u;rect(x,v-.76,.33,.4,'#302b26');rect(x+.01,v-.4,.046,.4,'#302b26');rect(x+.28,v-.4,.04,.4,'#302b26')
 }}
 if(i===5&&lower){
 rect(.12,v-.84,u-.24,.39,'#c4a57f');rect(.12,v-.5,u-.24,.075,'#986c42')
 rect(.22,v-.93,.35,.29,'#dbd1bd');rect(.65,v-.88,.36,.24,'#88725a')
 rect(u-.25,v-1.48,.026,1.24,'#433927')
 path([[u-.36,v-1.66],[u-.11,v-1.66],[u,v-1.34],[u-.47,v-1.34]],'#ffedc4')
 }
 if(i===4&&F>0){
 rect(.11,.37,u-.22,.035,'#fffbda')
 rect(u*.67,v-.82,.18,.19,'#796b53')
 for(let k=0;k<7;k++)disk(u*.74+.098*Math.sin(k*2),v-.93+.094*Math.cos(k),.085,'#455834')
 }
 if(i===3&&lower){
 for(let l=0;l<5;l++){disk(.238,.72+.21*l,.041,'#fffaeb');disk(u-.238,.72+.21*l,.041,'#fffaeb')}
 rect(.26,1.84,u-.52,.1,'#6c5540')
 for(let l=0;l<3;l++)rect(.32+l*.095,1.69,.06,.15,'#896240')
 }
 if(i!==4&&i!==0){
 const x=u*.47,y=arch+.38
 rect(x,0,.018,y,'#342a1e');glow(x,y,.81,'#ffe8a780');disk(x,y,.105,'#fff7d1')
 if(i===0||i===2)path([[x-.21,y],[x-.08,y-.14],[x+.08,y-.14],[x+.21,y]],'#3a322b')
 }
 const glass=grad(0,0,u,v,'#d7ebf240','#b4c6cc22','#221f1d44');rect(0,0,u,v,glass)
 path([[0,0],[u*.88,0],[0,v*.66]],'#ecffff1c')
 if(i===4||i===5||u>1.9)rect(u*.52,0,.047,v,fr)
 if(i!==5)rect(0,arch+.26,u,.048,fr)
 if(lower&&j===n-1){rect(u*.15,v*.5,.045,.38,'#e4d1ab');rect(0,v-.12,u,.12,fr)}
 c.restore()
 }
}
function streetTree(x,z,h,amount,mode=0){
 if(amount<=0)return
 let r=h*(mode?.475:.255-zoom*.041)*amount
 const [u,v]=P(x,0,z)
 c.save();c.translate(u,v);c.scale(S,S)
 c.beginPath();c.ellipse(-r*.42,.01,r*1.1,r*.31,-.18,0,2*PI);c.fillStyle='#23270d26';c.fill()
 if(!mode){
 rect(-.05,-h*.89*amount,.1,h*.89*amount,paint('#5d5040'))
 path([[-.03,-h*.44*amount],[-.42*r,-h*.69*amount],[.01,-h*.49*amount],[.32*r,-h*.64*amount]],paint('#514632'))
 }
 c.translate(0,-h*(mode?.53:.74)*amount)
 const shades=mode?['#303d28','#56623b','#879051','#94a165']:['#374327','#566734','#75854b','#a7af66']
 const leaf=shades.map(a=>paint(a,'#1e2b25'))
 for(let a=0;a<4;a++){
 for(let k=0;k<(mode?15:43);k++){
 let angle=rand()*PI*2,rad=Math.sqrt(rand())*(.82-.09*a)
 let dx=(Math.cos(angle)*rad+.093*a-.11)*r,dy=(Math.sin(angle)*rad-.13*a+.2)*r*(mode?.75:1.12)
 disk(dx,dy,(.102+rand()*.117)*r,leaf[a])
 if(!mode){
 for(let l=0;l<4;l++)disk(dx+(rand()-.45)*.52*r,dy+(rand()-.58)*.47*r,(.027+rand()*.056)*r,leaf[cl(l/3)>.63?Math.min(3,a+1):a])
 }
 }}
 c.restore()
}
function awning(x,y,z,w,depth,i,k){
 if(k<.01)return
 let t=depth*k,fac=lots[i][9]
 let count=i===2?29:1
 for(let j=0;j<count;j++){
 let a=x+w*j/count,b=a+w/count+.009,base=paint(j%2?'#fff1d9':fac,'#614740')
 poly([[a,y,z],[b,y,z],[b,y-.35*k,z+t],[a,y-.35*k,z+t]],base)
 face(a,y-.5*k,z+t,b-a,.155*k,base)
 }
 line([x,y-.5*k,z+t],[x+w,y-.5*k,z+t],'#27221a66',.7)
}
function sign(i,x,y,z,w,text,k){
 if(k<.01)return
 fade(k,()=>{
 local(x,y+.45*(1-k),z,()=>{
 c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=i===2||i===3?tint('#42311f','#ffdc90'):'#fff7df'
 c.font=(i===2?'500 37px Georgia':i===1?'bold 45px Georgia':'600 32px Arial')

 c.save();c.scale(.01,.01)
 let letters=text.split(''),ww=(i===0?56:i===2?32:36)
 if(night>.1){c.shadowColor='#ffb359';c.shadowBlur=5*D*night}
 letters.forEach((s,j)=>c.fillText(s,(j-(letters.length-1)*.5)*ww,0));c.restore()
 })
 })
}
function building(i){seed=4326+87*i
 const [x,w,z,d,a,n,clr,wall,edge,accent,txt]=lots[i],back=z-d,r=x+w,h=a*n
 const delay=[.018,.043,.002,.063,.035,.087][i]
 const steel=paint('#b8b4aa','#646573'),slab=paint('#dedbd3','#767689'),shade=paint('#969386','#414758')
 const start=at(.115+delay,.19+delay),roof=at(.451+delay,.59+delay),signed=at(.62+delay,.74+delay),m=at(.65+delay,.8+delay)
 box(x-.09,0,back-.12,w+.18,.16*start,d+.29,shade,shade,slab)
 if(!start)return
 for(let f=0;f<n;f++){
 let y=.16+f*a
 let t=at(f===0?.15+delay:.286+delay+f*.108/n,.286+delay+(f+1)*.108/n)
 let b=at(.286+delay+(f+1)*.108/n,.343+delay+(f+1)*.108/n)
 let q=at(.365+delay+f*.093/n,.508+delay+f*.06/n)
 if(t<.001)continue; if(f!==0&&at(.286+delay+f*.108/n,.343+delay+f*.108/n)<.01)continue
 if(q<1){
 for(let k=0;k<3;k++){
 for(let j=2;j>=0;j--){
 let X=x+.02+(w-.21)*j/2,Z=back+(d-.2)*k/2
 box(X,y,Z,.18,(a-.12)*t,.18,steel,shade,slab)
 }
 box(x,y+(a-.17)*t,back+(d-.2)*k/2,w*b,.17*b,.2,steel,shade,slab)
 }
 if(b>0)for(let j=0;j<=2;j++)box(x+(w-.19)*j/2,y+(a-.17)*t,back,.19,.17*b,d*b,steel,shade,slab)
 }
 if(q>0){
 const Y=y+a*q
 let color=paint(clr,i===1?'#733d38':i===4?'#202836':'#6c7080')
 side(x,y,back,d,a*q,paint(wall,i===1?'#542e31':'#474a59'))
 for(let j=0;j<3;j++){
 let dz=back+.45+j*(d-.65)/3,deep=(d-.85)/3
 if(i===1||i===4||i===5||f>0){
 side(x-.01,y+.42*q,dz,deep*.65,(a-.95)*q,paint('#494b46','#2d333a'))
 side(x-.02,y+.5*q,dz+.06,deep*.65-.12,(a-1.1)*q,tint(i===4?'#819192':'#62665e',j===1?'#edb56e':'#35393c',night))
 line([x,y+.45*q,dz+deep*.3],[x,Y-.42*q,dz+deep*.3],'#232420',1)
 }}
 if(i===0||i===3)for(let a1=back+.1;a1<z;a1+=.16)line([x,y,a1],[x,Y,a1],i===0?'#383830aa':'#b5aa9caa',.85)
 face(x,y,z,w,a*q,color)
 local(x,Y,z+.01,()=>{
 c.scale(1,q)
 if(i===1){
 for(let j=0;j<25;j++){
 let y=j*.13;rect(0,y,w,.011,'#e2bc9838')
 for(let b=j%2?.19:.02;b<w;b+=.44)rect(b,y,.011,.13,'#e2bc9838')
 }}
 if(i===0||i===3)for(let j=.09;j<w;j+=.12)rect(j,0,.038,a,'#251a133c')
 detailFacade(i,f,w,a);const pad=i===4?.04:i===1?.1:i===0?.38:.23
 let top=i===4?.05:f===0?(i===0?.95:i===1?.9:i===3?1.05:.84):.29
 c.save();c.translate(pad,top)
 windows(i,f,w-2*pad,a-top-.06,i===4?4:i===2||i===1||i===0?3:2,(i===1||i===2)&&f>0)
 c.restore()
 rect(0,0,w,.42,grad(0,0,0,.42,'#22181147','#22181100'))
 if(f===0&&i===0)rect(.22,.2,w-.44,.62,paint('#312d28'))
 if(i===4&&f===0)rect(.13,.15,w-.26,.58,'#333b3d')
 })
 if(i===2||i===1||i===4){
 box(x-.07,Y-.13*q,back-.04,w+.14,.14*q,d+.15,paint(i===2?'#ddd3be':i===4?'#393e3e':'#803d2d'),paint(edge),paint(clr))
 }
 if(i===2&&f===1&&m>0){
 box(x+.08,y,z,w-.16,.1*m,.38,paint('#c2b8a1'),paint(wall),paint(clr))
 for(let j=x+.12;j<r-.08;j+=.17)line([j,y,z+.38],[j,y+.66*m,z+.38],'#4a4135',.8)
 line([x+.1,y+.66*m,z+.38],[r-.1,y+.66*m,z+.38],'#4a4135',1.4)
 }
 if(!f&&signed>0){
 if(i<5)sign(i,x+w/2,y+a-(i===2?.43:.46),z+.03,w,txt,signed)
 if(i===1||i===2||i===3)awning(x+.09,y+a-(i===3?.89:.76),z+.03,w-.18,i===2?1.21:.81,i,signed)
 if(i===0){
 for(let j=0;j<5;j++)face(x+.37+j*.59,y+a-1.54,z+.17,.561,.62*signed,paint('#e1d5bc','#d7a561'))
 }
 if(night>.01||hover===i)fade(hover===i?.48:night*.4,()=>{
 let [u,v]=P(x+w/2,y+1.33,z+.1);glow(u,v,S*2.55,'#ffad4fab')
 })
 }
 }
 if(b>0&&q<1)box(x-.04,y+a-.12,back-.04,w+.08,.12*b,(d+.08)*b,steel,shade,slab)
 }
 if(roof<.001)return
 fixtures(i,m,x,w,z,a,h+.16,back)
 const top=h+.16
 if(i===5){
 let high=top+1.79*roof,mid=(x+r)/2
 poly([[x,top,z],[r,top,z],[mid,high,z]],paint(clr,'#66616a'))
 for(let j=x+.1;j<r;j+=.11)line([j,top,z],[j,top+1.79*roof*(1-Math.abs(j-mid)*2/w),z],paint('#b2a997'),.6)
 for(let end of [r+.22,x-.22]){
 let z1=back-.2,z2=z+.28;poly([[end,top-.05,z1],[mid,high+.1,z1],[mid,high+.1,z2],[end,top-.05,z2]],paint(end<x?'#414645':'#676a66','#252735'))
 if(end<x){
 for(let j=.11;j<1;j+=.18){
 const sx=mix(end,mid,j),sy=mix(top-.05,high+.1,j)
 line([sx,sy,z1],[sx,sy,z2],'#b2bac040',.015*S)
 }
 }
 for(let j=z1;j<=z2;j+=.27)line([end,top-.05,j],[mid,high+.12,j],'#1c23236e',.8)
 line([end,top-.05,z2],[mid,high+.12,z2],paint('#373635'),3.5)
 }
 box(r-1.2,top+.44,back+.65,.59,1.53*roof,.7,paint('#99958b'),paint('#68665f'),paint('#dedbd2'))
 }else{
 const thick=.17*roof
 box(x-.1,top,back-.1,w+.2,thick,d+.22,paint(clr),paint(wall),paint('#e4e2d9','#74798b'))
 plane(x+.14,top+thick,back+.14,w-.28,d-.28,paint(i===0?'#62605a':'#b3b1a8','#515568'))
 for(let j=0;j<4;j++){
 let a1=j<2?x:x+(j===3?w-.12:0),a2=j>1?back:j===0?back:z-.12
 box(a1,top+thick,a2,j<2?w:.12,roof*.24,j<2?.12:d,paint(clr),paint(wall),paint('#eeeae0','#7c8191'))
 }
 if(i===0){
 for(let k=0;k<3;k++)box(x+.6+k*1.43,top+thick,back+.48,.35,.88*roof,.4,paint('#aba69a'),paint('#888579'),paint('#dddbd2'))
 }else{
 box(x+w*.47,top+thick,back+.48,w*.42,.66*roof,1.35,paint(wall),paint(edge),paint('#edeae3','#757988'))
 for(let j=0;j<3;j++)box(x+.5+j*.4,top+thick,back+.61,.34,.26*roof,.81,paint('#878983'),paint(edge),paint('#dbdbd2'))
 }
 if(i===2){
 const y=top+thick
 for(let a1=x+.24;a1<r-.24;a1+=.16)plane(a1,y+.012,z-2.89,.146,1.99,paint('#a48b69'))
 for(let x1 of [x+.98,x+2.91,x+4.77]){
 for(let dx of [-.57,.57])box(x1+dx-.189,y,z-2,.37,.36*m,.39,paint('#736753'),paint('#605341'),paint('#e0ca9d'))
 box(x1-.29,y+.45*m,z-2.1,.58,.046*m,.57,paint('#b39875'),null,paint('#eadcc7'))
 line([x1,y,z-1.83],[x1,y+.45*m,z-1.83],'#604737',.055*S)
 }
 for(let a1=x+.22;a1<r-.13;a1+=.21)line([a1,y,z-.12],[a1,y+.72*m,z-.12],'#453b30',.02*S)
 line([x+.22,y+.72*m,z-.12],[r-.15,y+.72*m,z-.12],'#453b30',.04*S)
 }
 if(i===2||i===3||i===4){
 box(x+.21,top+thick,z-.72,w-.42,.27*m,.49,paint('#938673'),paint(edge),paint('#5a6443'))
 for(let j=0;j<w-.64;j+=.15){
 let [u,v]=P(x+.3+j,top+thick+.35*m,z-.45)
 disk(u,v,S*(.1+rand()*.21)*m,paint(rand()>.6?'#878854':'#545c39','#313a29'))
 }}
 }
}
function street(){seed=1990
 const grow=at(.615,.813)
 if(grow<=0)return
 for(let j of [-14.5,-6.23,4.71,12]){
 box(j-.74,0,.88,1.48,.39*grow,.59,paint('#928677'),paint('#6f6455'),paint('#736956'))
 if(config.trees)for(let k=0;k<5;k++)streetTree(j-.57+k*.28,1.14,.72,grow,1)
 }
 for(let j of [-15.7,-9.6,-3.8,1.37,8.68]){
 box(j-.19,0,1.08,.42,.77*grow,.08,paint('#51402d'))
 face(j-.16,.12,1.17,.36,.56*grow,paint('#f1ebd9'))
 for(let t=0;t<3;t++)line([j-.1,(.29+.085*t)*grow,1.18],[j+.1,(.29+.085*t)*grow,1.18],'#554943',.6)
 }
 for(let x of [-4.4,-2.82,-1.26]){
 let z=1.28
 for(let k of [-.54,.54]){
 box(x+k-.16,.36*grow,z-.15,.3,.06*grow,.3,paint('#603f2b'),null,paint('#c4996b'))
 for(let j of [-.12,.12])line([x+k+j,0,z+.1],[x+k+j,.4*grow,z+.1],'#513d2e',1)
 }
 box(x-.31,.58*grow,z-.3,.62,.075*grow,.6,paint('#937557'),null,paint('#d4b080'))
 line([x,0,z],[x,.6*grow,z],'#41342a',.054*S)
 if(grow>.95)tableware(x,z)
 for(let k of [-1,1]){
 let j=x+.69*k
 line([j,.38*grow,z-.14],[j,.78*grow,z-.14],'#563722',.038*S)
 line([j,.38*grow,z+.14],[j,.78*grow,z+.14],'#563722',.038*S)
 for(let l=0;l<2;l++)line([j,(.78-l*.08)*grow,z+.14],[j,(.78-l*.08)*grow,z-.14],'#845934',.054*S)
 }
 }
 for(let x of [-11.37,-.16,10.14]){
 box(x-.9,0,2.06,1.8,.34*grow,.45,paint('#958573'),paint('#847662'),paint('#d3b18a'))
 for(let j=0;j<4;j++)line([x-.9,.35*grow,2.12+.1*j],[x+.9,.35*grow,2.12+.1*j],'#604734',.6)
 }
 const t=at(.678,.816)
 fade(t,()=>{bicycle(3.77,1.35);bicycle(-12.32,1.05)})
 if(t>0){
 walker(-8.6,1.71,t,'#563328',0,1)
 walker(-7.99,1.64,t*.94,'#c99462',0,-1,true)
 walker(6.54,1.39,t,'#485451',0,1)
 walker(7.24,1.44,t*.97,'#c6683c',0,-1,true)
 walker(13.85,1.42,t*.94,'#a7835f',0,-1)
 }

 if(config.trees)for(let [x,h] of [[-16.36,4.14],[-11.22,3.66],[-6.39,4.63],[.26,3.71],[5.07,4.52],[10.94,4.13],[16.32,3.35]]){
 box(x-.46,0,1.81,.92,.087*t,.91,paint('#a9a498'),null,paint('#7b7e55'))
 streetTree(x,2.22,h,t)
 }
 for(let j of [-13.74,-6.84,2.84,9.44,15.71]){
 let u=j+.35
 box(j,0,2.7,.09,2.86*grow,.09,'#333632')
 line([j,2.84*grow,2.74],[u,2.84*grow,2.74],'#333632',1.6)
 let [x,y]=P(u,2.79*grow,2.74)
 if(night>0){
 glow(x,y,1.14*S,rgba(255,201,105,.72*night))
 let [a,b]=P(u,0,2.74)
 c.save();c.translate(a,b);c.scale(1,.48);glow(0,0,2.1*S,rgba(255,200,103,.65*night));c.restore()
 }
 disk(x,y,.104*S,night>.14?'#fff1c1':'#45463f')
 }
 if(t>0){
 const journey=at(.71,1)
 walker(-5.29+journey*8.95,2.65,t*.94,'#b7884f',journey*PI*17,1,true)
 walker(10.25-journey*6.31,2.36,t,'#314356',journey*PI*12,-1)
 vehicle(-15.91+at(.684,1)*18.74,4.56,at(.69,.779))
 }
}
function draw(){
 if(!W||!H||!mounted)return
 seed=3143
 p=cl(p)
 night=config.night?at(.825,.985):0
 const tilt=at(.056,.32),wide=W/H>1.82&&H<390,small=W<=640&&!wide
 sky=tint('#f8f8f5','#202b3b')
 ink=tint('#171817','#f7f5ed',night>.52?1:0)
 c.setTransform(D,0,0,D,0,0)
 rect(0,0,W,H,grad(0,0,W*.22,H,sky,tint('#efefeb','#3b4859'),tint('#f7f7f4','#212b37')))
 const rise=at(.18,.63),a=mix(mix(12,(small?34:config.angle)+3.7*(1-rise)-4*at(.65,1),tilt)+turn*3,6,zoom)*PI/180,b=mix(78-51*tilt+2*rise-6*at(.53,.84)+(small?8*tilt:0),11,zoom)*PI/180
 const overview=small?Math.min(W/38.4,H/33):Math.min(W/41.4,H/22.4)
 const closeup=small?Math.min(W/7.15,H/9.6):Math.min(W/8.7,H/7.85)
 S=mix(overview*(.806+.194*tilt),closeup,zoom)
 ox=W*(wide?.565:.514-.015*tilt)
 oy=(small?H*.655:H*.643)+S*(.51*rise-.55)+S*(1-tilt)*.85
 ax=S*Math.cos(a);az=S*Math.sin(a);bx=-az*Math.sin(b);bz=ax*Math.sin(b);by=S*Math.cos(b)
 ox=mix(ox,W*.5-ax*siteX-az*siteZ,zoom)
 oy=mix(oy,H*(small?.46:.49)-bx*siteX+by*siteH-bz*siteZ,zoom)
 q('.copy').style.opacity=q('.meter').style.opacity=cl(1-zoom*4)
 grid()
 const k=at(.11,.23)
 fade(k,()=>base(k))
 plan()
 for(let i=lots.length-1;i>=0;i--)building(i)
 street()
 c.save();c.globalAlpha=1-zoom;c.translate(W*.11,H*.2);c.scale(1,.78);glow(0,0,W*.31,sky);c.restore()
 scene.style.color=ink
 spots.forEach((b,i)=>{
 const [x,w,z,d,h,n]=lots[i],pt=P(x+w*(i===3?.62:.53),h*n+.96,z-d*.33)
 let k=at(.737+i*.006,.79+i*.006)
 b.hidden=k<.1||zoom>.09;b.style.opacity=k;b.style.left=pt[0]+'px';b.style.top=(pt[1]-9*(1-k))+'px'
 })
 closer.hidden=(!compact.matches&&p<.79)||zoom>.05||aim===1;zoomBar.hidden=zoom<.55
 let index=p<.157?0:p<.428?1:p<.6?2:p<.878?3:4
 q('.meter b').textContent='0'+(index+1)
 steps.forEach((b,i)=>b.setAttribute('aria-current',String(index===i)))
 if(document.activeElement!==range || Math.abs(Number(range.value)-p*1000)>.5)range.value=Math.round(p*1000);range.style.setProperty('--played',(p*100)+'%')
 range.setAttribute('aria-valuetext',steps[index].textContent+' '+Math.round(p*100)+'%')
}
function resize(){
 if(!mounted)return
 const width=scene.clientWidth,height=scene.clientHeight
 if(!width||!height)return
 W=width;H=height;D=Math.min(window.devicePixelRatio||1,2,3000/W)
 canvas.width=W*D;canvas.height=H*D;draw()
}
let activeIcon=-1,drawnHover=-1
// Crossfade the last night view into the next drawing without reversing the construction.
function restartStreet(){
 if(canvas.animate&&canvas.width&&canvas.height&&!narrow.matches){
   const still=document.createElement('canvas')
   still.width=canvas.width;still.height=canvas.height
   const ctx=still.getContext('2d')
   if(ctx){
     ctx.drawImage(canvas,0,0)
     still.style.pointerEvents='none'
     still.setAttribute('aria-hidden','true')
     canvas.after(still)
     const fade=still.animate([{opacity:1},{opacity:0}],{duration:680,easing:'ease-in-out'})
     fade.onfinish=fade.oncancel=()=>still.remove()
     scene.animate([{color:ink},{color:ink,offset:.42},{color:'#171817',offset:.48},{color:'#171817'}],{duration:680})
   }
 }
 p=target=startProgress
}
function icon(){
 const active=running&&!aim
 const end=p>.999&&!running
 const nextIcon=active?2:end?1:0
 if(activeIcon===nextIcon)return
 activeIcon=nextIcon
 play.setAttribute('aria-label',active?'일시 정지':end?'처음부터 재생':'재생')
 play.querySelector('path').setAttribute('d',active?'M5 4H10V20H5ZM14 4H19V20H14Z':end?'M5 5L2 2V10H10L6.5 6.5A7.5 7.5 0 1 1 4.5 14H2A10 10 0 1 0 5 5':'M6 4L20 12L6 20Z')
}
function loop(now){
 try { animate(now) } catch(error) { disable(); console.warn('Street drawing paused',error) }
}
function animate(now){
 frame=0
 if(!mounted||!visible||document.hidden||!room.hidden)return
 if(last&&now-last<(compact.matches?31:24)){kick();return}
 const dt=last?Math.min(.062,(now-last)/1000):0
 last=now
 // Keep the visitor's play/pause choice separate from temporary photo and zoom views.
 const previous=p
 const playing=running&&!aim
 if(playing){
   if(wait>0)wait=Math.max(0,wait-dt)
   else if(p===1){
     if(!q('.spots button:focus-visible')&&!closer.matches(':focus-visible'))restartStreet()
   }else{
     const before=p
     p=target=cl(p+dt/(compact.matches?7.5:config.duration))
     if(before<.821&&p>=.821)wait=compact.matches?1:1.7
     if(p===1)wait=4
   }
 }else{
 p+= (target-p)*(1-Math.exp(-dt*10))
 if(Math.abs(target-p)<.0003)p=target
 }
 const wasZoomed=zoom>0
 const zooming=zoomFrame(dt)
 if(playing&&p===previous&&!wasZoomed&&zoom===0&&turn===look&&drawnHover===hover&&dt>0){
   kick()
   return
 }
 drawnHover=hover
 turn+=(look-turn)*.105
 if(Math.abs(look-turn)<.002)turn=look
 draw()
 icon();if(playing||target!==p||turn!==look||zooming)kick()
 else last=0
}
function kick(){if(!frame&&visible&&mounted&&room.hidden&&!document.hidden)frame=requestAnimationFrame(loop)}
function stop(){running=false;wait=0;icon()}
function go(t,fast=false){resetZoom();stop();target=cl(t);if(fast||narrow.matches)p=target;icon();kick()}
const cues=[.105,.403,.592,.82,1]
steps.forEach((b,i)=>b.onclick=()=>{alignStreet();go(cues[i])})
range.oninput=()=>go(+range.value/1000,true)
play.onclick=()=>{
 alignStreet()
 if(aim){running=true;resetZoom();icon();return}
 resetZoom()
 if(running){stop();target=p}
 else{if(p>.992)p=target=0;wait=0;running=true;last=0;icon();kick()}
}

scene.addEventListener('wheel',e=>{
 if(compact.matches||narrow.matches||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||window.scrollY>5||!e.deltaY||!room.hidden)return
 if(aim===1){e.preventDefault();resetZoom();return}
 if(running)return
 if((target>=1&&e.deltaY>0)||(target<=0&&e.deltaY<0))return
 e.preventDefault();go(target+Math.min(.18,Math.max(-.18,e.deltaY*(e.deltaMode?16:1)/940)))
},{passive:false})
function pick(e){
 if(p<.79)return -1
 const mx=e.offsetX,my=e.offsetY
 return lots.findIndex(([x,w,z,d,a,n],i)=>{
  const h=a*n+.45+(i===5?1:0)
  const hull=[P(x,0,z),P(x,0,z-d),P(x,h,z-d),P(x+w,h,z-d),P(x+w,h,z),P(x+w,0,z)]
  let hit=false
  for(let k=0,j=hull.length-1;k<hull.length;j=k++){
   const [ux,uy]=hull[k],[vx,vy]=hull[j]
   if((uy>my)!==(vy>my)&&mx<(vx-ux)*(my-uy)/(vy-uy)+ux)hit=!hit
  }
  return hit
 })
}
// The browser owns vertical scrolling and pinch zoom. Only claim horizontal movement.
function swipeSurface(el, isPhoto){
 let drag=null
 el.addEventListener('pointerdown',e=>{
   if(!e.isPrimary){drag=null;return}
   if(e.button!==0||e.target.closest('a,button,input'))return
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:p,kind:isPhoto?'photo':aim?'zoom':'street',axis:null}
   el.setPointerCapture(e.pointerId)
 })
 el.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.axis){
     if(Math.max(Math.abs(dx),Math.abs(dy))<7)return
     drag.axis=Math.abs(dx)>1.2*Math.abs(dy)?'x':'y'
   }
   if(drag.axis==='x'&&drag.kind==='street')go(drag.start+dx/(W*.69),true)
 })
 el.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const state=drag;drag=null
   const dx=e.clientX-state.x,dy=e.clientY-state.y
   if(state.axis==='y'||Math.abs(dy)>Math.max(8,Math.abs(dx)))return
   if(Math.abs(dx)>32&&state.kind!=='street'){
     const direction=dx<0?1:-1
     if(isPhoto)open(view+direction)
     else centerOn(lotIndex+direction)
     return
   }
   if(isPhoto||state.axis||Math.abs(dx)>7)return
   const i=pick(e)
   if(i>=0){if(aim&&i===lotIndex)open(i);else centerOn(i)}
 })
 const cancel=e=>{if(drag?.id===e.pointerId)drag=null}
 el.addEventListener('pointercancel',cancel)
 el.addEventListener('lostpointercapture',cancel)
}
swipeSurface(canvas,false)
swipeSurface(room,true)
canvas.onpointermove=e=>{
 if(e.pointerType!=='mouse'||e.buttons)return
 const i=pick(e)
 canvas.style.cursor=i<0?'ew-resize':'pointer'
 if(hover!==i){hover=i;kick()}
 if(!narrow.matches&&!aim){look=(e.offsetX/W-.5)*2;kick()}
}
canvas.onpointerleave=()=>{look=0;hover=-1;kick()}
// Match the photo layout to the screen without cropping the images.
// The second view is loaded only when there is enough space for a pair.
const photos=[
 {file:'woobok-06-interior-real-web.webp',detail:'woobok-07-counter-real-web.webp',guide:'daegu-bbq-restaurant-interior',topic:'bbq',alt:'고기집 홀과 배기 덕트가 있는 카운터',extra:'구리색 후드와 원목 좌석'},
 {file:'caveu-06-interior-real-web.webp',detail:'caveu-07-seating-real-web.webp',guide:'wine-bar-interior',topic:'wine-bar',alt:'와인바의 원목 바와 붉은 좌석',extra:'아치형 벽과 조명이 있는 테이블'},
 {file:'jewel-02.jpg',detail:'jewel-07.jpg',portrait:true,guide:'clothing-store-interior',topic:'showroom',alt:'곡면 벽을 따라 이어지는 쇼룸 입구',extra:'쇼룸 안쪽의 유리 진열대'},
 {file:'local-cases/salon-concept-1400.webp',mobile:'brand-assets/home-render/space-salon.webp',guide:'hair-salon-branding-interior',topic:'hair-salon',alt:'거울을 따라 좌석을 배치한 미용실 렌더링'},
 {file:'brand-assets/home-render/space-office.webp',guide:'office-branding-interior',topic:'office',alt:'유리 회의실과 공용 업무 공간을 배치한 사무실 디자인 예시'},
 {file:'residential-design/house-duplex-1440.webp',detail:'residential-design/house-single-1440.webp',guide:'house-remodeling-guide',topic:'house',alt:'중정과 계단이 보이는 복층 주택 디자인 예시',extra:'마당과 맞닿은 단층 주택 디자인 예시'}
]
const wideGallery=matchMedia('(min-aspect-ratio: 11/10)')
const tallGallery=matchMedia('(max-aspect-ratio: 2/3)')
const art=q('.room-art')
let returnTo,version=0
function presentPhotos(){
 if(room.hidden)return
 const current=++version
 const item=photos[view]
 const pair=item.detail&&(item.portrait?wideGallery.matches:tallGallery.matches)
 const layout=item.portrait?(pair?'spread':'portrait'):(pair?'stack':'single')
 room.dataset.layout=layout
 art.setAttribute('aria-busy','true')
 art.replaceChildren()
 const primary=tallGallery.matches&&item.mobile?item.mobile:item.file
 const assets=pair?[[primary,item.alt],[item.detail,item.extra]]:[[primary,item.alt]]
 for(const [file,alt] of assets){
   const image=new Image()
   image.className='inside'
   image.alt=alt
   image.draggable=false
   image.decoding='async'
   image.onload=()=>{
     if(version!==current)return
     art.setAttribute('aria-busy','false')
     if(!narrow.matches)image.animate?.([{opacity:.2},{opacity:1}],{duration:170,easing:'ease-out'})
   }
   image.onerror=()=>{
     if(version!==current)return
     image.remove()
     if(art.children.length){room.dataset.layout=item.portrait?'portrait':'single';return}
     art.setAttribute('aria-busy','false')
     art.textContent='사진을 불러오지 못했어요. 공간 가이드에서 확인해 주세요.'
   }
   art.append(image)
   image.src=file.startsWith('brand-assets/')?file:'images/'+file
 }
}
for(const media of [wideGallery,tallGallery])media.addEventListener('change',presentPhotos)
function open(i){
 const fresh=room.hidden
 if(fresh)returnTo=root.contains(document.activeElement)?document.activeElement:play
 target=p;view=(i+names.length)%names.length
 const {guide,topic}=photos[view]
 q('.street-project .ask').href=hero.querySelector('.hero-primary-action').href.split('?')[0]
 q('.street-project .ask').dataset.inquiryTopic=topic
 q('.street-project .guide').href=guide+'.html'
 q('.street-project h2').textContent=names[view]
 q('.cycle b').textContent=String(view+1).padStart(2,'0')+' / 06'
 if(fresh){
   room.hidden=false
   if(room.showModal)room.showModal()
   else room.setAttribute('open','')
   q('.out').focus({preventScroll:true})
 }
 presentPhotos()
}
function closeRoom(resume=false){
 if(room.hidden)return
 version++
 if(room.close)room.close()
 else room.removeAttribute('open')
 room.hidden=true
 art.replaceChildren()
 if(!resume&&aim&&view>=0&&view!==lotIndex)centerOn(view)
 if(running)wait=Math.max(wait,1.5)
 view=-1;look=0;last=0;kick()
 if(!resume&&returnTo?.isConnected)returnTo.focus({preventScroll:true})
}
room.addEventListener('cancel',event=>{event.preventDefault();closeRoom()})
room.addEventListener('click',event=>{if(event.target===room)closeRoom()})
q('.out').onclick=()=>closeRoom()
all('.cycle button').forEach((b,i)=>b.onclick=()=>open(view+(i?1:-1)))
root.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!room.hidden){e.preventDefault();closeRoom()}else if(aim)resetZoom();return}
 if(e.target===range)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
 let direction=e.key==='ArrowLeft'?-1:1
 if(!room.hidden)open(view+direction)
 else if(aim)centerOn(lotIndex+direction);else go(target+.095*direction)
 e.preventDefault()
 }
})

if(!c||!window.ResizeObserver||!window.IntersectionObserver)return
hero.append(root)
function disable(){
 if(!mounted)return
 mounted=false
 cancelAnimationFrame(frame);frame=0;last=0
 if(!room.hidden)closeRoom(true)
 aim=zoom=turn=look=0;hover=-1
 hero.classList.remove('street-ready')
 root.hidden=true
 headline.replaceChildren(...original)
 anchor.replaceWith(headline)
 canvas.width=canvas.height=0
}
function sync(){

 if(mounted||!getComputedStyle(root).getPropertyValue('--street-ready'))return
 try {
   mounted=true
   headline.before(anchor)
   headline.replaceChildren(...titleNodes)
   q('.copy').append(headline)
   root.hidden=false
   hero.classList.add('street-ready')
   if(narrow.matches){p=target=.82;running=false}
   resize();icon();kick()
 } catch(error){disable();console.warn('Street initialization failed',error)}
}
new ResizeObserver(resize).observe(scene)
function refreshPlayback(){
 cancelAnimationFrame(frame)
 frame=last=0
 kick()
}
new IntersectionObserver(entries=>{
 visible=entries[entries.length-1].isIntersecting
 root.classList.toggle('street-in-view',visible)
 refreshPlayback()
}).observe(root)

narrow.addEventListener('change',()=>{if(narrow.matches)go(.82,true)})
document.addEventListener('visibilitychange',refreshPlayback)
window.addEventListener('pageshow',()=>{sync();refreshPlayback()})
const styles=document.querySelector('link[href^="street-hero.css"]')
styles?.addEventListener('load',sync)
sync()
}
