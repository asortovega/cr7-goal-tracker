/** Add a verified goal through interactive terminal prompts. No API key required. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const readline=require('node:readline/promises');
const {stdin:input,stdout:output}=require('node:process');
const dataFile=path.join(__dirname,'..','content','goal-log.json');
async function run(){
  const rl=readline.createInterface({input,output});
  try{
    const db=JSON.parse(fs.readFileSync(dataFile,'utf8'));
    const next=Number(db.baseline.goals)+db.goals.length+1;
    console.log(`\nAdd Cristiano Ronaldo's verified career goal #${next}. Do not add disallowed goals.\n`);
    const ask=async(q)=>String(await rl.question(q)).trim();
    const date=await ask('Match date (YYYY-MM-DD): ');
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date+'T12:00:00Z')))throw Error('Invalid date');
    if(db.goals.length && date<db.goals.at(-1).date)throw Error('Date precedes latest goal. Edit JSON carefully instead.');
    const teamReply=(await ask('Team [Al Nassr / Portugal] (default Al Nassr): ')).toLowerCase();
    const national=teamReply==='portugal';
    if(teamReply && !['al nassr','al-nassr','portugal'].includes(teamReply))throw Error('Team must be Al Nassr or Portugal.');
    const opponent=await ask('Opponent (required): ');if(!opponent)throw Error('Opponent required');
    const competition=await ask('Competition (required): ');if(!competition)throw Error('Competition required');
    const minute=await ask('Scoring minute (e.g. 72, 90+3, or blank): ');
    const score=await ask('Final score from Ronaldo team viewpoint (e.g. 3–1): ');
    const kind=(await ask('Goal type [Goal / Penalty / Header / Free kick] (default Goal): '))||'Goal';
    const source=await ask('Reliable source URL (required): ');if(!/^https:\/\//.test(source))throw Error('Source must be a https URL');
    const video=(await ask('Public MP4 filename in public/videos/ (blank if none): '));
    if(video&&!/^[a-zA-Z0-9._-]+\.mp4$/.test(video))throw Error('Video filename must be a .mp4 without directories');
    const entry={date,team:national?'Portugal':'Al Nassr',teamType:national?'national':'club',opponent,competition,minute,score,kind,tag:`Career goal #${next}`,source};
    if(video)entry.video='/videos/'+video;
    const duplicate=db.goals.some(g=>g.date===date&&g.teamType===entry.teamType&&g.opponent.toLowerCase()===opponent.toLowerCase()&&g.minute===minute);
    if(duplicate)throw Error('Possible duplicate goal in ledger; nothing saved.');
    console.log('\nNew entry:',JSON.stringify(entry,null,2));
    const confirmation=(await ask('\nSave this goal? (type YES): '));
    if(confirmation!=='YES'){console.log('Canceled.');return;}
    db.goals.push(entry);db.updatedThrough=date;
    fs.writeFileSync(dataFile,JSON.stringify(db,null,2)+'\n');
    console.log(`Saved #${next}. Run npm run build:pages and npm test, then commit and push content/goal-log.json, public/videos and docs to GitHub.`);
    if(video && !fs.existsSync(path.join(__dirname,'..','public','videos',video)))console.log('Reminder: The video file is not present. Copy it into public/videos/ before pushing.');
  }finally{rl.close();}
}
run().catch(e=>{console.error('Error:',e.message);process.exitCode=1;});
