const el=id=>document.getElementById(id),board=el('board'),dock=el('dock'),modal=el('modal')
let data={},saved=true,g,timer,busy=false,shared=false
try{data=JSON.parse(localStorage.getItem('stadium3')||'{}')}catch{saved=false}
data.counts??=emptyCounts();data.history??=[]
function save(){try{localStorage.setItem('stadium3',JSON.stringify(data))}catch{saved=false}}
function day(){return new Date(Date.now()+19800000).toISOString().slice(0,10)}
function draw(daily){
 if(!daily||data.daily?.date===day())return choose(data)
 let seed=+day().replaceAll('-','')
 return choose(data,()=> (seed=seed*16807%2147483647)/2147483647)
}
// Keep prior results, but deal the unplayed balls from the new rotation.
if(data.rotationVersion!==2||data.pool?.some(id=>!rotation.includes(id))){
 data.rotationVersion=2
 delete data.pool
 const games=[data.daily,data.practice].filter(game=>game&&!game.done&&(!game.daily||game.date===day()))
 data.recent=games.flatMap(game=>game.log.map(ball=>ball.id))
 for(const game of games){
  const played=game.log.map(ball=>ball.id)
  game.order=played.concat(draw(game.daily).slice(played.length))
  if(!game.wait)game.end=null
 }
 save()
}
function popup(text){modal.innerHTML=text+'<button onclick="modal.close()">Close</button>';modal.showModal()}
function help(){
 const records=milestones.map(([,title,,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+title+'</a>')
 records.push('<a target="_blank" rel="noopener" href="https://www.ipl.com/cricket/news/ipl-orange-and-purple-cap-winners-complete-season-wise-list-from-2008-to-2025/">IPL cap winners</a>')
 popup('<h2>How to play</h2><p>Chase 18 runs in six balls. You have <strong>25 seconds and unlimited guesses</strong> on each ball. Type a full name or a unique surname and press Enter or Play shot.</p><p>Tap a suggested name to fill the box, then submit when ready. Suggestions help with spelling across the whole bank. A suggested player may still be wrong for this question.</p><p>Wrong guess? Try again while the clock runs. The first correct answer scores <strong>1, 2, 3, 4 or 6 runs</strong>. Skipping or running out of time uses the ball for zero runs.</p><p>Call a boundary once per over. A four or six scores double. Anything smaller scores zero. A wrong guess keeps your call active.</p><p>Rarer picks score more. Only correct answers count toward player popularity.</p><p>Choose <strong>Play again</strong> after a chase for six new questions. To replace an unfinished daily chase, tap The Last Over and choose <strong>Restart chase</strong>. The clock keeps running when you leave. The daily chase resets at midnight IST.</p><p>Questions cover men’s cricket. Squads include listed reserves and replacements.</p><details><summary>Records and awards</summary>'+records.join('<br>')+'</details><details><summary>Roster sources</summary>Wikipedia squad lists. '+sources.map(p=>'<a target="_blank" rel="noopener" href="https://en.wikipedia.org/wiki/'+p+'">'+decodeURIComponent(p).replaceAll('_',' ')+'</a>').join(' · ')+'</details>')
}
function stats(){let a=data.history,top=Object.entries(data.counts.all).sort((a,b)=>b[1]-a[1]).slice(0,5)
 popup('<h2>My stats</h2><p>'+a.length+' overs completed · '+a.filter(n=>n>=18).length+' wins · Best '+Math.max(0,...a)+'</p><p>'+data.counts.total+' valid picks on this browser · '+(data.pool?.length??rotation.length)+' prompts left in this rotation.</p>'+top.map(([n,v])=>'<div class=row>'+n+'<strong>'+v+'</strong></div>').join('')+'<p>Rarity source • '+source()+'</p>')}
function source(){return shared?'Shared server':saved?'This browser':'This session'}
function home(){
 if(busy)return
 clearInterval(timer);stopAnim();g=null
 const today=data.daily?.date===day()?data.daily:null
 const action=!today?'Start daily chase':today.done?'Play again':'Resume daily'
 const extra=!today?'':today.done?'<button class=quiet onclick="reviewAll(data.daily)">Last scorecard</button>':'<button class=quiet onclick="confirmRestart()">Restart chase</button>'
 board.innerHTML='<small>Daily cricket trivia</small><h1>THE LAST <strong>OVER</strong></h1><p>18 runs to win &nbsp; • &nbsp; 6 balls</p>'
 dock.innerHTML='<div class=buttons><button class=primary onclick="start(true)">'+action+' →</button><button onclick="start(false)">'+(data.practice&&!data.practice.done?'Resume practice':'∞ Practice')+'</button></div><p>'+rotation.length+' questions · 25 seconds per ball · Unlimited guesses</p><span class=chip id=pool>Rarity • '+source()+'</span> '+extra
}
function confirmRestart(){
 popup('<h2>Restart chase?</h2><p>Start at zero with six new questions. This replaces your unfinished chase. Completed scores stay in Stats.</p><button class=primary onclick="modal.close();start(true,true)">Start new chase</button>')
}
function start(daily,restart=false){
 if(busy)return
 stopAnim()
 const mode=daily?'daily':'practice',previous=data[mode]
 if(restart||!previous||previous.done||(daily&&previous.date!==day())){
  data[mode]={daily,date:day(),order:draw(daily),score:0,log:[]}
 }
 g=data[mode];g.end??=Date.now()+25000;save();render()
}
function describe(r){return ({1:'Single',2:'Two runs',3:'Three runs',4:'FOUR!',6:'SIX!',W:'Bowled!',dot:'Dot ball'})[r.kind]}
function strip(){
 return '<div class=row><span class=score>'+g.score+(g.score===1?' run':' runs')+'</span><div class=balls>'+g.order.map((id,i)=>{let a=g.log[i];return '<b class="'+(a?a.kind==='W'?'out':a.runs?'hit':'':i===g.log.length?'next':'')+'">'+(a?a.kind==='W'?'W':a.runs:'–')+'</b>'}).join('')+'</div><span class=chip>'+Math.max(0,18-g.score)+' off '+(6-g.log.length)+'</span></div>'
}
function review(a){
 const q=bank[a.id]
 return '<details><summary>'+q.tag+' • '+a.name+' (+'+a.runs+')</summary><p>'+q.title+'</p><p>'+explain(a)+'</p>'+q.players.join(' · ')+'</details>'
}
function explain(a){
 if(a.name==='Time up')return 'Time ran out. This ball scores zero.'
 if(a.name==='Skipped')return 'You skipped this ball for zero runs.'
 if(!a.info)return a.kind==='W'?'Incorrect answer.':'No answer submitted.'
 let {chosen,sample,total,value}=a.info
 return (a.call?'Boundary call • '+value+' → '+a.runs+' runs. ':'')+(sample?chosen+' of '+sample+' earlier picks chose this player.':total?'First pick here. Popularity across '+total+' earlier picks informed the score.':'First pick. Starting estimate used.')+' '+a.source
}
function bindSuggestions(input){
 const list=el('suggestions')
 function clear(){
  list.replaceChildren()
  el('toast').textContent=''
 }
 input.oninput=()=>{
  clear()
  for(const name of suggest(input.value)){
   const button=document.createElement('button')
   button.type='button'
   button.textContent=name
   button.onmousedown=e=>e.preventDefault()
   button.onclick=()=>{
    if(!g||busy||g.wait||g.done||Date.now()>=g.end||el('answer')!==input)return
    input.value=name
    clear()
    input.focus({preventScroll:true})
   }
   list.append(button)
  }
  list.scrollLeft=0
 }
 input.onkeydown=e=>{
  if(e.key==='Escape')clear()
  if(e.key==='ArrowUp'&&list.firstElementChild){
   e.preventDefault()
   list.firstElementChild.focus()
  }
 }
 list.onkeydown=e=>{
  if(e.key==='Escape'||e.key==='ArrowDown'){
   e.preventDefault()
   input.focus({preventScroll:true})
   if(e.key==='Escape')clear()
  }
 }
}
function render(){
 clearInterval(timer)
 let n=g.log.length,q=bank[g.order[n]],last=g.log[n-1]
 if(g.done||g.wait){
 board.innerHTML='<small>'+last.name+' • '+describe(last)+'</small><h1>'+(g.done?g.score>=18?'CHASE WON!':g.score===17?'MATCH TIED':'CHASE LOST':'+'+last.runs+' RUN'+(last.runs===1?'':'S'))+'</h1><p>'+(g.done?g.score+' runs from '+n+' balls':(18-g.score)+' needed off '+(6-n))+'</p>'
 const action=g.done?'<button class=primary onclick="start('+g.daily+')">Play again →</button>':'<button class=primary onclick="next()">Next ball →</button>'
 dock.innerHTML=strip()+'<p>'+explain(last)+'</p><div class=buttons><button onclick="reviewAll()">'+(g.done?'Scorecard':'Answers')+'</button>'+action+'</div>'
 return}
 board.innerHTML='<small>'+q.tag+'</small><h2>'+q.title+'</h2><p><strong id=clock>25s</strong> &nbsp; • &nbsp; Ball '+(n+1)+' of 6</p><div class=meter id=meter></div>'
 dock.innerHTML=strip()+'<div id=suggestions role=group aria-label="Player name suggestions" aria-live=polite aria-atomic=true></div>'+
 '<form><input autocomplete=off autocorrect=off autocapitalize=words spellcheck=false aria-label="Player name" aria-controls=suggestions id=answer placeholder="Enter a player’s name" maxlength=75><button class=primary>Play shot →</button></form><div class=sub>'+(!g.used?'<button class=quiet id=call aria-pressed="'+!!g.call+'" onclick="toggle()">⚡ Boundary call ×2</button>':'<small>Call used</small>')+'<span id=note class=chip>'+q.type+'</span><button class=quiet onclick="shoot(true)">Skip ›</button></div>'
 dock.querySelector('form').onsubmit=e=>{e.preventDefault();shoot(false)}
 bindSuggestions(el('answer'))
 if(innerWidth>700)el('answer').focus({preventScroll:true})
 timer=setInterval(tick,100);tick()
}
function reviewAll(game=g){
 popup('<h2>Scorecard</h2>'+game.log.map(review).join('')+'<button id=copyScore>Copy score</button>')
 el('copyScore').onclick=e=>share(e.currentTarget,game)
}
function next(){stopAnim();g.wait=false;g.end=Date.now()+25000;save();render()}
function toggle(){if(busy)return;g.call=!g.call;el('call').setAttribute('aria-pressed',g.call);save()}
function tick(){let left=g.end-Date.now();if(left<=0)return shoot(true);el('clock').textContent=Math.ceil(left/1000)+'s';el('meter').style.width=left/250+'%'}
async function post(body){
 const res=await fetch('/picks',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(1800)})
 if(!res.ok)throw Error('unavailable')
 return res.json()
}
async function shoot(skip){
 if(busy||!g||g.wait||g.done)return
 const expired=Date.now()>=g.end,id=g.order[g.log.length],q=bank[id],input=el('answer')
 let name=null
 if(!skip&&!expired){
  const value=input.value.trim()
  name=match(q,value)
  if(!name||name==='?'){
   el('toast').textContent=!norm(value)?'Enter a name':name==='?'?'Use the full name':'Try again'
   input.focus()
   input.select()
   return
  }
 }
 el('toast').textContent=''
 clearInterval(timer);busy=true;input.blur()
 let info=null
 if(name){
 dock.innerHTML=strip()+'<p>Bowler running in…</p>'
 info=rate(data.counts,id,name)
 if(shared)try{const response=await post({id,index:q.players.indexOf(name)});if(![1,2,3,4,6].includes(response.value))throw Error();info=response}catch{shared=false}
 tally(data.counts,id,name)
 }
 let base=info?.value||0,runs=g.call?(base>=4?base*2:0):base
 const result={name:name||(expired?'Time up':'Skipped'),kind:runs?base:'dot',id,call:g.call,runs,info,source:source()}
 g.score+=runs;g.log.push(result);if(g.call)g.used=true;g.call=false;g.wait=true;g.done=g.log.length===6||g.score>=18
 if(g.done)data.history.push(g.score)
 save()
 if(!name)return finish()
 board.innerHTML='<small>'+q.tag+'</small><h2>'+name+'</h2>'
 dock.innerHTML='<button onclick="finish()">Skip animation</button>'
 playBall(result,finish)
}
function finish(){stopAnim();busy=false;render()}
async function share(b,game){let text='The Last Over • '+game.date+'\n'+game.log.map(a=>a.kind==='W'?'W':a.runs+(a.call?'⚡':'')).join(' · ')+'\n'+game.score+' runs off '+game.log.length+' balls';try{await navigator.clipboard.writeText(text);b.textContent='Copied!'}catch{b.textContent=text}}
home()
if(location.protocol.startsWith('http'))post({}).then(r=>{shared=r.version===3;if(el('pool'))el('pool').textContent='Rarity • '+source()}).catch(()=>{})
