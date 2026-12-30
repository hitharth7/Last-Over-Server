// Local multiplayer answer pool. No third-party packages required.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {bank}=require('./dist/bank.js')
const {rate,tally,emptyCounts}=require('./dist/engine.js')
const store=path.join(__dirname,'picks-v3.json')
function handler(counts,save){
 return async (req,res)=>{
 function send(code,obj){res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))}
 if(req.method==='GET'){
 let file={'/':'index.html','/bank.js':'bank.js','/engine.js':'engine.js','/game.js':'game.js','/ground.js':'ground.js'}[req.url]
 if(typeof file!=='string')return send(404,{})
 res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8'})
 return res.end(fs.readFileSync(path.join(__dirname,'dist',file)))
 }
 if(req.method!=='POST'||req.url!=='/picks'||req.headers['content-type']!=='application/json')return send(400,{})
 try{
 let raw=''
 for await(const part of req){raw+=part;if(raw.length>256)return send(413,{})}
 let {id,index}=JSON.parse(raw)
 if(id===undefined&&index===undefined)return send(200,{version:3})
 if(!Number.isInteger(id)||!Number.isInteger(index)||!bank[id]?.players[index])return send(400,{})
 const name=bank[id].players[index],info=rate(counts,id,name)
 tally(counts,id,name);save(counts);send(200,info)
 }catch{send(400,{})}
 }
}
if(require.main===module){
 const data=fs.existsSync(store)?JSON.parse(fs.readFileSync(store)):emptyCounts()
 const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||8080)
 http.createServer(handler(data,counts=>{
 fs.writeFileSync(store+'.tmp',JSON.stringify(counts));fs.renameSync(store+'.tmp',store)
 })).listen(port,host,()=>console.log('Open http://'+host+':'+port))
}
module.exports=handler
