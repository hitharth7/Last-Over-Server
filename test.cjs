const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const {bank,match,suggest}=require('./dist/bank.js')
const {choose,rotation,emptyCounts}=require('./dist/engine.js')
const handler=require('./server.cjs')
let n=0
for(const q of bank)for(const p of q.players){assert.equal(match(q,p),p);n++}
assert.equal(new Set(bank.map(q=>q.tag+q.title)).size,bank.length)
console.log(rotation.length,'active questions,',n,'answer checks including archived questions')
const state={}
for(let r=0;r<10;r++){
 const ids=[]
 while(ids.length<rotation.length){
  const over=choose(state),groups=over.map(id=>bank[id].group)
  assert.equal(new Set(groups).size,6)
  assert.equal(groups[0],'opener')
  assert(bank[over[0]].players.length>=15)
  assert(groups.indexOf('challenge')>=3)
  ids.push(...over)
 }
 assert.deepEqual(new Set(ids),new Set(rotation))
 assert.equal(state.pool.length,0)
}
const opener=bank.find(q=>q.group==='opener'&&q.team==='India')
assert.equal(match(opener,'Kohli'),'Virat Kohli')
assert.equal(match(opener,'SKY'),'Suryakumar Yadav')
assert.equal(match(opener,'Yadav'),'?')
assert.equal(match(opener,'David Warner'),undefined)
console.log('10 complete rotations with one broad opener and one later challenge per over passed')
for(const guess of ['vir','kohl','Khol','Virta ko','Virat Kholi','VIRÁT KOLI','V. Kohli','virat kohlii','Vyrat Kohlli','viratkohli']){
 assert.equal(suggest(guess)[0],'Virat Kohli',guess)
}
assert.equal(suggest('msd')[0],'MS Dhoni')
assert.equal(suggest('dhnoi')[0],'MS Dhoni')
assert.equal(suggest('sky')[0],'Suryakumar Yadav')
assert.equal(suggest('Tendulkr')[0],'Sachin Tendulkar')
assert.equal(suggest('David Warne')[0],'David Warner')
assert(suggest('Yadav').includes('Kuldeep Yadav')&&suggest('Yadav').includes('Suryakumar Yadav'))
for(const guess of ['','  ','x','..','zzyyxx','test','Virat Kohli'])assert.deepEqual(suggest(guess),[])
console.log('Prefixes, aliases, ambiguous names and misspellings passed')
let counts=emptyCounts(),serve=handler(counts,()=>{})
async function post(body){
 const req={url:'/picks',method:'POST',headers:{'content-type':'application/json'},async *[Symbol.asyncIterator](){yield JSON.stringify(body)}}
 let result,code
 await serve(req,{writeHead(s){code=s},end(data){result=JSON.parse(data)}})
 return [code,result]
}
async function test(){
 let id=0,index=bank[id].players.indexOf('Shaun Marsh')
 assert.equal((await post({id,index}))[1].value,6)
 for(let i=0;i<25;i++)await post({id,index})
 let [,next]=await post({id,index})
 assert.equal(next.chosen,26);assert.equal(next.value,1);assert.equal((await post({id:999,index}))[0],400)
 const freshId=bank.indexOf(opener)
 assert.equal((await post({id:freshId,index:opener.players.indexOf('Virat Kohli')}))[0],200)
 assert.equal(counts.byQ[freshId]['Virat Kohli'],1)
 console.log('Shared scoring handler passed, repeated rare pick fell from 6 to 1')
 const ctx=new Proxy({},{get(o,k){return (...args)=>{for(const a of args)if(typeof a==='number')assert(Number.isFinite(a),k);if(k.includes('Gradient'))return {addColorStop(){}}}}})
 function browser(storage={}){
  const nodes={},node=id=>nodes[id]??={
   getContext(){return ctx},clientWidth:1200,clientHeight:600,querySelector:node,showModal(){},
   focus(){this.focused=true},select(){this.selected=true},blur(){this.focused=false},style:{},setAttribute(){},
   children:[],append(child){this.children.push(child)},replaceChildren(){this.children=[]},
   get firstElementChild(){return this.children[0]}
  }
  const createElement=()=>node(Symbol())
  let running=false,frames=0
  const env={document:{querySelector:node,createElement,getElementById:node},localStorage:{setItem(k,v){storage[k]=v},getItem(k){return storage[k]}},ResizeObserver:class{observe(){}},location:{protocol:'file:'},innerWidth:1200,devicePixelRatio:1,setInterval(){running=true},clearInterval(){running=false},isRunning:()=>running,requestAnimationFrame(){return ++frames},frameCount:()=>frames,cancelAnimationFrame(){},performance,assert}
  vm.createContext(env)
  const html=fs.readFileSync('dist/index.html','utf8')
  for(const [,src] of html.matchAll(/<script src="([^"]+)"><\/script>/g)){
   vm.runInContext(fs.readFileSync('dist/'+src,'utf8'),env,{filename:src})
  }
  assert.match(node('dock').innerHTML,/onclick="start\(true\)"/)
  assert.match(node('dock').innerHTML,/onclick="start\(false\)"/)
  assert.match(node('dock').innerHTML,/Unlimited guesses/)
  assert.doesNotMatch(node('dock').innerHTML,/Watch shots|Replay/i)
  return env
 }
 const games={}
 const env=browser(games)
 await vm.runInContext(`(async()=>{
 for(let width of [375,1360]){
 view.clientWidth=width;stadium()
 for(let kind of ['dot','W',1,2,3,4,6])for(let t=0;t<5;t+=.075)scene({kind},t)
 }
 start(true);let first=g.order.slice();home();start(true);assert.deepEqual(g.order,first)
 const end=g.end,question=board.innerHTML,answer=el('answer')
 toggle()
 let posts=0
 shared=true
 post=async({id,index})=>{posts++;return rate(data.counts,id,bank[id].players[index])}
 const choices=el('suggestions')
 assert(dock.innerHTML.indexOf('id=suggestions')>=0&&dock.innerHTML.indexOf('id=suggestions')<dock.innerHTML.indexOf('id=answer'))
 answer.value='virat kholi';answer.oninput()
 assert.equal(choices.firstElementChild.textContent,'Virat Kohli')
 assert.equal(answer.value,'virat kholi')
 answer.value='zzzzzz';answer.oninput();assert.equal(choices.children.length,0)
 answer.value='Dhon';answer.oninput()
 assert.equal(choices.firstElementChild.textContent,'MS Dhoni')
 answer.onkeydown({key:'Escape'});assert.equal(choices.children.length,0)
 answer.value=' ';await shoot(false)
 assert.equal(el('toast').textContent,'Enter a name')
 for(let i=0;i<100;i++){
  answer.value='wrong answer';await shoot(false)
  assert.equal(el('toast').textContent,'Try again')
  assert.equal(g.end,end);assert.equal(g.log.length,0);assert.equal(g.score,0)
  assert(g.call&&!g.used&&!busy&&!g.wait&&isRunning())
  assert.equal(board.innerHTML,question)
 }
 assert(answer.selected)
 assert.equal(frameCount(),0)
 assert.equal(data.counts.total,0);assert.equal(posts,0)
 answer.oninput();assert.equal(el('toast').textContent,'')
 const q=bank[first[0]]
 answer.value=q.players.find(p=>q.base[p]===6)
 await shoot(false);await shoot(false)
 assert.equal(g.score,12);assert(g.used);assert.equal(g.log.length,1)
 assert.equal(posts,1);assert.equal(data.counts.total,1);assert(!isRunning())
 assert.equal(frameCount(),1);assert(active&&busy)
 finish()
 assert.doesNotMatch(dock.innerHTML,/Replay/i)
 next();answer.value='wrong answer';await shoot(false)
 g.end=0;await tick();await tick()
 assert(!busy&&!active);assert.match(dock.innerHTML,/Next ball/)
 assert.equal(g.log.length,2);assert.equal(g.log[1].kind,'dot')
 assert.equal(g.log[1].name,'Time up');assert.equal(g.log[1].runs,0)
 next();answer.value=bank[g.order[2]].players[0];g.end=Date.now();await shoot(false)
 assert.equal(g.log[2].name,'Time up');assert.equal(posts,1);assert.equal(g.score,12)
 while(!g.done){next();await shoot(true);assert(!busy&&!active)}
 assert.equal(g.log.length,6);assert.equal(g.log[3].name,'Skipped')
 assert(!g.log.some(a=>a.kind==='W'))
 assert.match(dock.innerHTML,/onclick="start\\(true\\)">Play again/)
 assert.doesNotMatch(dock.innerHTML,/Practice|Replay/i)
 assert.equal(frameCount(),1)
 reviewAll();stats();help();start(false);assert(!g.order.some(id=>first.includes(id)))
 g.order[0]=bank.findIndex(q=>q.team==='India'&&q.group==='opener')
 render();answer.value='Yadav';answer.oninput()
 assert(choices.children.length>=2)
 await shoot(false)
 assert.equal(el('toast').textContent,'Use the full name')
 answer.value='wrong answer';await shoot(false);assert.equal(g.log.length,0)
 const deadline=g.end
 answer.value='suryakumr yadv';answer.oninput()
 const suggestion=choices.firstElementChild
 assert.equal(suggestion.textContent,'Suryakumar Yadav')
 assert.equal(suggestion.type,'button')
 answer.onkeydown({key:'ArrowUp',preventDefault(){}})
 assert(suggestion.focused)
 answer.blur();suggestion.onclick()
 assert.equal(answer.value,'Suryakumar Yadav')
 assert(answer.focused);assert.equal(choices.children.length,0)
 assert.equal(g.log.length,0);assert.equal(g.score,0)
 assert.equal(g.end,deadline);assert(isRunning())
 assert.equal(frameCount(),1);assert.equal(posts,1);assert.equal(data.counts.total,1)
 await shoot(false);finish()
 assert.equal(g.log[0].name,'Suryakumar Yadav');assert(g.score>0)
 assert.equal(posts,2);assert.equal(data.counts.total,2)
 assert.equal(frameCount(),2)
 })()`,env)
 console.log('Unlimited guesses, scoring, timeouts, boundary calls and animations passed')
 const reloaded=browser(games)
 await vm.runInContext(`(async()=>{
 assert.match(dock.innerHTML,/Play again/)
 assert.match(dock.innerHTML,/Last scorecard/)
 reviewAll(data.daily)
 assert.match(modal.innerHTML,/Scorecard/)
 assert.equal(frameCount(),0)
 const practice=JSON.stringify(data.practice),picks=JSON.stringify(data.counts)
 let last=data.daily.order
 for(let round=0;round<30;round++){
  start(true)
  assert(g===data.daily&&g.daily&&!g.done&&!g.wait&&!g.call&&!g.used)
  assert.equal(g.score,0);assert.equal(g.log.length,0)
  assert.match(board.innerHTML,/Ball 1 of 6/)
  assert.equal(el('clock').textContent,'25s');assert(isRunning())
  assert.equal(g.order.length,6);assert(!g.order.some(id=>last.includes(id)))
  last=g.order
  toggle()
  while(!g.done){await shoot(true);if(!g.done)next()}
  assert.equal(data.history.length,round+2);assert(g.used)
  assert.match(dock.innerHTML,/Play again/)
  assert(!isRunning()&&!busy&&!active)
 }
 assert.equal(frameCount(),0)
 assert.equal(JSON.stringify(data.practice),practice);assert.equal(JSON.stringify(data.counts),picks)
 start(true);await shoot(true);const unfinished=g
 home();assert.match(dock.innerHTML,/Restart chase/)
 confirmRestart();assert.match(modal.innerHTML,/Start new chase/)
 start(true);assert.equal(g,unfinished)
 home();start(true,true)
 assert(!g.order.some(id=>unfinished.order.includes(id)))
 assert.equal(g.log.length,0);assert.equal(data.history.length,31)
 assert.equal(frameCount(),0)
 })()`,reloaded)
 console.log('Same-day chases, fresh questions, saved results and animation restrictions passed')
 const previous={pool:[23,26,35],history:[18],counts:{byQ:{121:{'Najibullah Zadran':1}},all:{'Najibullah Zadran':1},total:1},
  practice:{daily:false,order:[121,41,26,39,50,73],score:4,log:[{id:121,kind:4,runs:4,name:'Najibullah Zadran'}],end:1}}
 const storage={stadium3:JSON.stringify(previous)}
 const migrated=browser(storage)
 vm.runInContext('start(false)',migrated)
 const saved=JSON.parse(storage.stadium3)
 assert.equal(saved.practice.score,4)
 assert.deepEqual(saved.practice.log,previous.practice.log)
 assert.deepEqual(saved.history,previous.history)
 assert.deepEqual(saved.counts,previous.counts)
 assert.equal(saved.practice.order[0],121)
 assert(saved.practice.order.slice(1).every(i=>rotation.includes(i)))
 assert(saved.practice.end>Date.now())
 vm.runInContext('start(false)',browser(storage))
 assert.deepEqual(JSON.parse(storage.stadium3),saved)
 console.log('Old games keep scores, history and picks across migration and reload')
}
test().catch(e=>{console.error(e);process.exitCode=1})
