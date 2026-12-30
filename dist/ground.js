const view=document.querySelector('canvas'),background=document.createElement('canvas')
let c,W,H,R,Y,D,scale,frame,active
const PI=Math.PI,clamp=x=>Math.min(1,Math.max(x,0)),mix=(a,b,f)=>a+(b-a)*f
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function oval(x,y,a,b,color,stroke,width=1){
 c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI)
 if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function line(x,y,u,v,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke()}
function poly(points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill()}
function grad(y,h,colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function stadium(){
 W=view.clientWidth;H=view.clientHeight;scale=Math.min(devicePixelRatio||1,2)
 for(const el of [background,view]){el.width=W*scale;el.height=H*scale}
 c=background.getContext('2d');c.scale(scale,scale)
 R=Math.min(.478*W,H*1.16);Y=.668*H;D=.295*H
 let seed=7;function rand(){return (seed=seed*16807%2147483647)/2147483647}
 rect(0,0,W,H,grad(0,H*.47,['#0b183e','#51467f','#ea8390','#ffca8c']))
 for(let i=0;i<140;i++)oval(rand()*W,rand()*H*.29,rand(),.8,'#fff9')
 for(let i=0;i<W;i+=12){let y=(.19+rand()*.11)*H;rect(i,y,14,H*.14,'#272945');rect(i+2,y-6,2,6,'#292949')}
 for(let s of [-1,1]){
 c.save();c.translate(W*(.5+s*(W>700?.388:.455)),H*.126);c.rotate(s*.14)
 let a=Math.min(W*.135,H*.31)
 for(let j of [-.18,.18])line(a*j,0,a*j,H*.27,'#1a2339',5)
 for(let j=0;j<5;j++)line((j%2?1:-1)*a*.18,j*H*.05,(j%2?-1:1)*a*.18,(j+1)*H*.05,'#1b2441',3)
 let gl=c.createRadialGradient(0,0,0,0,0,a);gl.addColorStop(0,'#fdfbffdf');gl.addColorStop(1,'#c2e9ff00');rect(-a,-a,2*a,2*a,gl)
 rect(-a*.51,-a*.21,a*1.02,.42*a,'#152941')
 c.shadowColor='#c1f3ff';c.shadowBlur=12
 for(let i=0;i<10;i++)for(let j=0;j<4;j++)rect(a*(i*.1-.49),a*(j*.1-.19),a*.079,a*.079,'#fffef4')
 c.restore()}
 const rim=x=>H*(.273-.085*Math.pow(x*2/W-1,2))
 for(let x=0;x<W;x+=2){
 let y=rim(x);rect(x,y,2,H,'#101e36')
 rect(x,y,2,3,'#88a3c7');rect(x,y+5,2,6,'#253959')
 if(x%50===0){line(x,y,x,y-15,'#b8d2e1',1);poly([[x,y-15],[x+14,y-12],[x,y-8]],x%100?'#fe6079':'#ffdf65')}
 }
 const colors=['#456192','#ffc694','#7bbce0','#453862','#db6172','#6578ad','#b4daea','#233963']
 for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4){
 let dy=y-rim(x);if(dy<12)continue
 if(dy%(.076*H)<6){rect(x,y,4,4,dy%(.076*H)<3?'#47516a':'#1c2a42');continue}
 if((x+dy*.14)%86<8)continue
 rect(x+rand()*2,y,2+rand()*1.5,3,colors[Math.floor(rand()*8)])}
 oval(W/2,Y,R+11,D+11,'#193041','#6880ac',2)
 for(let i=0;i<100;i++){
 c.beginPath();c.ellipse(W/2,Y,R+6,D+6,0,i*PI/50,(i+.96)*PI/50)
 c.strokeStyle=['#4357b6','#e5a834','#1b7a88','#ce4666'][Math.floor(i/4)%4];c.lineWidth=9;c.stroke()}
 c.save();oval(W/2,Y,R,D,grad(Y-D,2*D,['#257952','#38a45d','#1c7144']));c.clip()
 for(let j=-12;j<=12;j+=2)poly([[W/2+j*R/15,Y-D],[W/2+(j+1)*R/15,Y-D],[W/2+(j+1)*R/7,Y+D],[W/2+j*R/7,Y+D]],'#103f3325')
 for(let j=0;j<7000;j++)rect(rand()*W,Y-D+rand()*2*D,2,1,'#efffa017')
 c.setLineDash([6,7]);oval(W/2,Y,R*.58,D*.59,null,'#eafec89e',1.4);c.setLineDash([])
 c.restore();oval(W/2,Y,R-2,D-2,null,'#fff3d7',3)
 let a=Math.min(R*.145,H*.087),x=W/2,b=Y-D*.52,e=Y+D*.52
 poly([[x-a*.68,b],[x+a*.68,b],[x+a,e],[x-a,e]],grad(b,e-b,['#cfaf78','#e4c690','#ceaa74']))
 for(let i=0;i<430;i++)rect(x+(rand()-.5)*a*1.3,b+rand()*(e-b),2,1,'#7b562322')
 for(let s of [-1,1]){
 let k=Y+s*D*.435,f=a*(s<0?.68:.96)
 line(x-f,k,x+f,k,'#fff8dd',1.4);line(x-f*1.17,k-s*D*.087,x+f*1.17,k-s*D*.087,'white',2)
 for(let j of [-1,1])line(x+j*f*.8,k+s*D*.05,x+j*f*.8,k-s*D*.087,'white',1.4)}
 c=view.getContext('2d');c.scale(scale,scale);scene(null,0)
}
function stumps(x,y,h,k){
 for(let j=-1;j<=1;j++){line(x+j*h*.095,y,x+j*h*.095,y-h*.39,'#622938',h*.055);line(x+j*h*.095,y,x+j*h*.095,y-h*.39,k?'#ff4b42':'#ffdf80',h*.032)}
 for(let s of [-1,1]){let X=x+s*h*(.055+k*.58),B=y-h*(.4+Math.sin(PI*k)*.63-k*.32);line(X,B,X+h*s*.084,B+h*.09*Math.sin(k*14),'#fff0bd',h*.04)}
}
// Articulated players are drawn in local coordinates, one body height per unit.
function player(x,y,h,role,step=0,arm=0,side=1){
 let bat=role==='bat',blue=bat||role==='partner',shirt=blue?'#1476ec':'#f44959',dark=blue?'#102e76':'#502447',skin='#bc7043'
 c.save();c.translate(x,y);c.scale(h*side,h)
 oval(.02,.015,.25,.052,'#132d3177')
 let swing=Math.sin(step)*.21,lift=Math.abs(swing)*.22
 for(let s of [-1,1]){
 let foot=s*(.092+swing),knee=foot*.55+.038,fy=-Math.max(0,s*Math.cos(step))*(step?.105:0)
 line(0,-.44-lift,knee,-.24,dark,.108);line(knee,-.24,foot,fy-.04,dark,.087)
 if(blue)line(knee,-.227,foot,fy-.074,'#f1f1e8',.075)
 line(foot-.025,fy-.024,foot+.071,fy-.024,'white',.058)}
 c.translate(0,-lift)
 line(0,-.48,.015,-.735,shirt,.226);line(-.065,-.49,-.055,-.7,'#ffffff38',.032)
 oval(.015,-.87,.102,.118,skin);oval(.005,-.93,.121,.095,dark);line(.01,-.91,.147,-.91,dark,.046)
 if(blue){line(.1,-.91,.116,-.807,'#132335',.023);line(.019,-.82,.116,-.807,'#14263c',.019)}
 if(bat){
 let angle=-1.07+arm*5.1,xx=.13+.11*Math.sin(arm*PI),yy=-.57-.18*arm
 for(let s of [-1,1]){line(s*.07,-.71,s*.115,-.57,shirt,.085);line(s*.115,-.57,xx,yy,skin,.063)}
 let dx=Math.cos(angle),dy=Math.sin(angle)
 line(xx,yy,xx+dx*.56,yy+dy*.56,'#723a27',.045);line(xx+dx*.18,yy+dy*.18,xx+dx*.61,yy+dy*.61,'#ffe1a0',.105);line(xx+dx*.23,yy+dy*.23,xx+dx*.3,yy+dy*.3,'#d25242',.09);oval(xx,yy,.067,.058,'white')
 }else for(let s of [-1,1]){
 let angle=role==='bowler'&&arm&&s===1?1.25+arm*4.8:1.52+s*(.38+swing*3)
 let u=.09*s+Math.cos(angle)*.21,v=-.7+Math.sin(angle)*.21
 line(.09*s,-.7,u,v,shirt,.077);line(u,v,u+Math.cos(angle-.16)*.19,v+Math.sin(angle-.16)*.19,skin,.061)}
 c.restore()
}
const fielders=[[-.77,-.31],[.71,-.49],[-.44,-.52],[.36,-.64],[-.35,.22],[.42,.15],[.61,.61],[-.56,.58],[.12,.79]]
function scene(result,t){
 c.drawImage(background,0,0,W,H)
 const mid=W/2,h=Math.min(H*.124,R*.225),by=Y+D*.435,far=Y-D*.435
 let kind=result?.kind||'idle',runs=Number(kind)||0,flight=t-1.62,run=runs>0&&runs<=3,hit=runs>0||kind==='dot'
 let f=clamp(flight/(runs===6?1.38:runs===4?1.08:run?.74:.55))
 let end=({1:[.34,.12],2:[-.65,-.17],3:[.76,-.49],4:[-1.07,.22],6:[.82,-.95],dot:[.08,.2],W:[0,.44]})[kind]||[0,0]
 let pos=run?clamp((flight-.08)/(runs*.81))*runs:0,prog=1-Math.abs(pos%2-1)
 let walk=clamp(t/.97),wind=clamp((t-.58)/.55),delivery=clamp((t-1.02)/.6)
 for(let [i,[x,y]] of fielders.entries()){
 let move=run&&i===({1:5,2:0,3:1})[runs]?clamp(flight/(runs*.81)):0
 player(mid+R*mix(x,end[0],move),Y+D*mix(y,end[1],move),h*(.48+.1*y),'field',move*14)}
 stumps(mid,far,h*.72,0)
 player(mid-h*.33,far-D*.34*(1-walk),h*.77,'bowler',walk*13,wind)
 let running=pos>0&&pos<runs,step=running?pos*PI*4:0
 player(mid-h*.53,mix(far,by,prog),h*(.72+.28*prog),'partner',step,0,-1)
 let arm=hit?Math.min(kind==="dot"?.52:1,clamp((t-1.42)/.4))*(1-clamp((t-1.91)/.38)):0
 
 player(mid+mix(-.23,.52,run?clamp((flight-.01)/.22):0)*h,mix(by,far,prog),h*(1-.28*prog),running?'partner':'bat',step,arm,1)
 stumps(mid,by,h,kind==='W'?clamp((flight-.045)/.65):0)
 if(result&&t<1.02){
 const angle=wind?1.25+wind*4.8:1.9+Math.sin(walk*13)*.63
 const x=mid-h*.33+h*.77*(.09+.21*Math.cos(angle)+.19*Math.cos(angle-.16))
 const y=far-D*.34*(1-walk)+h*.77*(-.7+.21*Math.sin(angle)+.19*Math.sin(angle-.16))
 oval(x,y,3,3,'#fffde7')
 }
 if(t<1.02||!result)return
 let x,y,z
 if(flight<0){
 let u=delivery;x=mid-h*.33*(1-u);y=mix(far,by-.03*D,u)
 z=h*(u<.67?.99*(1-(u/.67)**2):.31*Math.sin((u-.67)/.33*1.4))
 }else{
 let back=run?clamp((flight-runs*.81)/.45):0
 x=mid+R*end[0]*f*(1-back);y=mix(mix(by-.03*D,Y+D*end[1],f),by,back)
 z=h*((1-f)*.3+(runs===6?1.72*Math.sin(f*PI):kind==='W'?0:.13*Math.abs(Math.sin(f*PI*2))*(1-f))+.47*Math.sin(back*PI))
 }
 oval(x,y,5,2,'#15263088')
 c.save();c.shadowColor='#fff8d0';c.shadowBlur=6
 oval(x,y-z,Math.max(3,h*.068),Math.max(3,h*.068),'#fffcde','#792a27',1);c.restore()
 if(runs>=4&&f>.85)for(let i=0;i<45;i++){
 let a=i*2.4,r=(flight-1)*H*(.18+i%7*.05)
 rect(x+Math.cos(a)*r,y+Math.sin(a)*r+20,4,6,['#ffdd63','#ff6880','#fff','#8cfdda'][i%4])}
}
function stopAnim(){cancelAnimationFrame(frame);active=false;scene(null,0);document.querySelector('#toast').textContent=''}
function playBall(result,done){
 stopAnim();active=true
 const start=performance.now(),duration=2.62+([1,2,3].includes(result.kind)?result.kind*.81:.98)
 function draw(now){
 let t=(now-start)/1000;scene(result,t)
 if(t>1.85)document.querySelector('#toast').textContent=describe(result)
 if(t<duration)frame=requestAnimationFrame(draw);else{stopAnim();done()}}
 frame=requestAnimationFrame(draw)
}
new ResizeObserver(stadium).observe(view);stadium()
