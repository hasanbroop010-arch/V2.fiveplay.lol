const express=require("express"),http=require("http"),WebSocket=require("ws"),path=require("path");
const app=express(),server=http.createServer(app),wss=new WebSocket.Server({server}),PORT=process.env.PORT||3000;
const world={w:900,h:540},players=new Map(),colors=["#56d6ff","#ffca58","#bd8cff","#ff718d","#74e3a2"];let n=1,tick=0;
app.use(express.static(path.join(__dirname,"public")));
app.get("/health",(_,r)=>r.json({ok:true,service:"FivePlay Cloud V2",players:players.size,uptime:Math.floor(process.uptime())}));
wss.on("connection",ws=>{const id=String(n++),p={id,name:"Player "+id,x:100+Math.random()*700,y:80+Math.random()*380,input:{x:0,y:0},color:colors[(+id-1)%colors.length],score:0};players.set(id,p);ws.send(JSON.stringify({type:"welcome",id,world}));
ws.on("message",raw=>{try{const m=JSON.parse(raw.toString());if(m.type==="input"){p.input.x=Math.max(-1,Math.min(1,+m.x||0));p.input.y=Math.max(-1,Math.min(1,+m.y||0));}else if(m.type==="boost")p.score++;else if(m.type==="name"&&typeof m.name==="string")p.name=m.name.trim().slice(0,16)||p.name;}catch{}});ws.on("close",()=>players.delete(id));});
setInterval(()=>{tick++;for(const p of players.values()){p.x=Math.max(24,Math.min(876,p.x+p.input.x*3.2));p.y=Math.max(24,Math.min(516,p.y+p.input.y*3.2));}const state=JSON.stringify({type:"state",tick,world,players:[...players.values()].map(({id,name,x,y,color,score})=>({id,name,x,y,color,score}))});for(const c of wss.clients)if(c.readyState===WebSocket.OPEN)c.send(state);},1000/30);
server.listen(PORT,"0.0.0.0",()=>console.log("FivePlay Cloud V2 listening on "+PORT));