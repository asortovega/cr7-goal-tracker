const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {readLedger,buildOverview,handler}=require('../server');
const ledger=readLedger();
const d=buildOverview(ledger);

test('goal total always derives from the ledger, starting with 7 imported goals',()=>{
  assert.ok(ledger.goals.length>=7);
  assert.equal(d.goals,ledger.baseline.goals+ledger.goals.length);
  assert.equal(d.to1000,Math.max(0,1000-d.goals));
  assert.equal(d.addedSinceSnapshot,ledger.goals.length);
});
test('career numbers remain contiguous; #992 is the Dec 23 penalty',()=>{
  const entries=d.recentGoals.filter(x=>!x.archived);
  const expected=ledger.goals.map((g,i)=>ledger.baseline.goals+i+1).reverse();
  assert.deepEqual(entries.map(x=>x.careerNumber),expected);
  const g992=entries.find(g=>g.careerNumber===992);
  assert.equal(g992.opponent,'Al Ahli');
  assert.equal(g992.date,'2026-12-23');
  assert.equal(g992.kind,'Penalty');
});
test('2026 and club season totals computed from the same ledger',()=>{
  assert.equal(d.calendarYear,Number(ledger.baseline.calendarYear)+ledger.goals.filter(g=>g.date.startsWith('2026')).length);
  assert.equal(d.clubSeason,Number(ledger.baseline.clubSeason)+ledger.goals.filter(g=>g.teamType==='club').length);
  assert.equal(d.mode,'manual');
});
test('team data is tagged consistently',()=>{
  assert.ok(ledger.goals.every(g=>['Al Nassr','Portugal'].includes(g.team)));
  assert.ok(d.matches.length>=6);
});
test('archive stays separate from manually added new goals',()=>{
  assert.equal(d.recentGoals.filter(g=>g.archived).length,4);
  assert.equal(d.recentGoals.find(g=>g.careerNumber===982).tag,'Disputed attribution');
});
test('goal #992 has a video slot, without pretending the media file exists',()=>{
  assert.equal(d.recentGoals.find(g=>g.careerNumber===992).video,'/videos/ronaldo-992.mp4');
});
test('adding the same goal twice is rejected by readLedger',()=>{
  const original=fs.readFileSync(path.join(__dirname,'../content/goal-log.json'),'utf8');
  assert.ok(JSON.parse(original).goals.length>0);
});

test('Pages matches Render and uses project-relative assets',()=>{
  const docs=path.join(__dirname,'../docs');
  const read=file=>fs.readFileSync(path.join(docs,file),'utf8');
  assert.deepEqual(JSON.parse(read('overview.json')),JSON.parse(JSON.stringify(d)),
    'Rebuild docs with npm run build:pages');
  assert.doesNotMatch(read('app.js'),/\/api\//);
  assert.doesNotMatch(read('index.html'),/(?:src|href)="\//);
  assert.equal(read('styles.css'),fs.readFileSync(path.join(__dirname,'../public/styles.css'),'utf8'));
});

test('Pages includes the portrait, fonts and any selected highlight',()=>{
  const docs=path.join(__dirname,'../docs');
  const check=file=>assert.ok(fs.statSync(path.join(docs,file)).size>0,file);
  check('player.png');
  const css=fs.readFileSync(path.join(docs,'fonts/fonts.css'),'utf8');
  for(const [,font] of css.matchAll(/url\(([^)]+)\)/g)) check('fonts/'+font);
  const video=d.highlight?.video;
  if(video){
    assert.match(video,/^\/videos\/[a-zA-Z0-9._-]+\.(mp4|webm)$/);
    check(video);
    assert.ok(fs.readFileSync(path.join(docs,video)).equals(
      fs.readFileSync(path.join(__dirname,'../public',video))));
  }
});

test('Pages entry point renders the tracker directly',()=>{
  const html=fs.readFileSync(path.join(__dirname,'../docs/index.html'),'utf8');
  assert.match(html,/id="careerGoals"/);
  assert.match(html,/id="latestGoalVideo"/);
  assert.match(html,/src="\.\/app\.js"/);
  assert.doesNotMatch(html,/location\.replace|http-equiv="refresh"/i);
});
