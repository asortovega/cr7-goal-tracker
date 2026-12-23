/**
 * CR7 Goal Tracker - manual edition; no paid API required.
 * Edit content/goal-log.json and push to GitHub to update Render.
 * This server exposes only public/ static assets plus /api/* data.
 */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

const ROOT=__dirname;
const PUBLIC=path.join(ROOT,'public');
const DATA=path.join(ROOT,'content','goal-log.json');
const PORT=Number(process.env.PORT||3000);
const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.mp4':'video/mp4','.webm':'video/webm','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'};

function readLedger(){
  const ledger=JSON.parse(fs.readFileSync(DATA,'utf8'));
  if(!ledger.baseline || !Array.isArray(ledger.goals)) throw Error('Invalid goal-log.json');
  const seen=new Set();
  for(const [i,g] of ledger.goals.entries()){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(g.date)||!g.opponent||!['club','national'].includes(g.teamType)) throw Error('Invalid goal entry '+(i+1));
    const key=[g.date,g.teamType,g.opponent,g.minute,g.kind].join('|').toLowerCase();
    if(seen.has(key))throw Error('Duplicate goal entry '+key);
    seen.add(key);
  }
  for(let i=1;i<ledger.goals.length;i++){
    if(ledger.goals[i].date<ledger.goals[i-1].date)throw Error('Goals must be in date order');
  }
  return ledger;
}
function buildOverview(ledger){
  const base=ledger.baseline;
  const after=ledger.goals.map((g,i)=>({...g,id:`manual-${base.goals+i+1}`,careerNumber:base.goals+i+1,archived:false}));
  const currentYear=String(new Date().getUTCFullYear());
  const yearLabel=currentYear===String(base.calendarYearLabel)?currentYear:String(base.calendarYearLabel);
  const yearGoals=Number(base.calendarYear)+ledger.goals.filter(g=>g.date.startsWith(yearLabel)).length;
  const seasonGoals=Number(base.clubSeason)+ledger.goals.filter(g=>g.teamType==='club').length;
  const count=Number(base.goals)+ledger.goals.length;
  const recentGoals=[...after].reverse().concat((ledger.archive||[]).map(g=>({...g,id:`archive-${g.careerNumber}`,archived:true})));
  const matches=(ledger.recentMatches||[]).map((m,i)=>({id:`manual-match-${i}`, ...m,teamType:'club',date:m.date+'T12:00:00Z',minute:null,homeLogo:null,awayLogo:null}));
  return {mode:'manual',statusMessage:'Manually curated goal data. This site does not check a live football API.',source:ledger.verificationSources?.[0]||'',countConvention:ledger.countConvention,countNote:ledger.countNote,
    snapshot:{...base,label:`Starting point: ${base.goals} through ${base.date}`},updatedThrough:ledger.updatedThrough,lastChecked:null,
    goals:count,to1000:Math.max(0,1000-count),clubSeason:seasonGoals,calendarYear:yearGoals,calendarYearLabel:yearLabel,
    addedSinceSnapshot:after.length,recentGoals,matches,teamNames:{club:'Al Nassr',national:'Portugal'},
    pollingNote:'Manual entries only. Update content/goal-log.json, commit and push to GitHub.',
    highlight:recentGoals.find(g=>!g.archived)||null};
}
function respondJson(res,obj,status=200){
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(JSON.stringify(obj));
}
function serveStatic(req,res,pathname){
  let decoded;
  try{decoded=decodeURIComponent(pathname);}catch{res.writeHead(400);return res.end('Bad request');}
  if(decoded.includes('\0')||decoded.includes('\\')){res.writeHead(400);return res.end('Bad request');}
  const loc=decoded==='/'?'/index.html':decoded;
  const target=path.resolve(PUBLIC,'.'+loc);
  if(target!==PUBLIC&&!target.startsWith(PUBLIC+path.sep)){res.writeHead(403);return res.end('Forbidden');}
  fs.stat(target,(err,stat)=>{
    if(err||!stat.isFile()){res.writeHead(404,{'Content-Type':'text/plain'});return res.end('Not found');}
    const type=TYPES[path.extname(target).toLowerCase()]||'application/octet-stream';
    const headers={'Content-Type':type,'Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};
    const range=req.headers.range;
    if(range && /^bytes=\d*-\d*$/.test(range)){
      const [startRaw,endRaw]=range.slice(6).split('-');
      const start=startRaw?Number(startRaw):Math.max(0,stat.size-Number(endRaw));
      const end=endRaw&&startRaw?Math.min(stat.size-1,Number(endRaw)):stat.size-1;
      if(start> end||start>=stat.size){res.writeHead(416,{'Content-Range':`bytes */${stat.size}`});return res.end();}
      res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${stat.size}`,'Content-Length':end-start+1});
      return req.method==='HEAD'?res.end():fs.createReadStream(target,{start,end}).pipe(res);
    }
    res.writeHead(200,{...headers,'Content-Length':stat.size});
    return req.method==='HEAD'?res.end():fs.createReadStream(target).pipe(res);
  });
}
function handler(req,res){
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end('Method not allowed');}
  let pathname;
  try{pathname=new URL(req.url,'http://localhost').pathname;}catch{res.writeHead(400);return res.end('Bad request');}
  if(pathname==='/api/health')return respondJson(res,{ok:true,mode:'manual',automaticUpdates:false});
  if(pathname==='/api/overview'){
    try{return respondJson(res,buildOverview(readLedger()));}
    catch(err){console.error(err);return respondJson(res,{mode:'error',statusMessage:'Could not read goal log. Check content/goal-log.json.'},500);}
  }
  serveStatic(req,res,pathname);
}
if(require.main===module){http.createServer(handler).listen(PORT,'0.0.0.0',()=>console.log(`CR7 manual tracker at http://localhost:${PORT}`));}
module.exports={handler,readLedger,buildOverview};
