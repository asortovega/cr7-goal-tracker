'use strict';
const $=id=>document.getElementById(id);
const app={data:null,filter:'all',refreshing:false};
function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function safeUrl(v){try{const url=new URL(v,location.href);return ['https:','http:'].includes(url.protocol)?url.href:'';}catch{return '';}}
function num(v){return Number(v||0).toLocaleString('en-US');}
function friendlyDate(iso,format='short'){
  if(!iso)return '—';const d=new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso)?iso+'T12:00:00Z':iso);
  if(!Number.isFinite(d.getTime()))return '—';
  return new Intl.DateTimeFormat('en-US',format==='short'?{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}:{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(d);
}
function toast(msg){const el=$('toast');el.textContent=msg;el.classList.add('visible');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('visible'),4000);}
function setConnection(mode){$('connectionBadge').className='connection-badge demo';$('connectionText').textContent=mode==='manual'?'MANUAL · VERIFIED':'DATA ISSUE';}
function renderStats(d){
  for(const [id,key] of [['careerGoals','goals'],['goalsRemaining','to1000'],['clubGoals','clubSeason'],['yearGoals','calendarYear'],['milestoneCurrent','goals'],['milestoneLeft','to1000']])$(id).textContent=num(d[key]);
  const pct=Math.max(0,Math.min(100,100*d.goals/1000));$('progressPercent').textContent=pct.toFixed(1)+'%';$('milestoneRing').style.setProperty('--pct',pct);
  $('goalSourceTag').textContent='MANUAL · '+String(d.updatedThrough||'').slice(5);$('lastUpdated').textContent='Manually verified through '+friendlyDate(d.updatedThrough);
}
function renderMatches(d){
  const list=d.matches||[];
  if(!list.length){$('matchesContainer').innerHTML='<div class="empty-panel">No match records have been added yet.</div>';return;}
  $('matchesContainer').innerHTML=list.slice(0,6).map(m=>{
    const score=(m.homeGoals==null||m.awayGoals==null)?'VS':`${m.homeGoals} : ${m.awayGoals}`;
    return `<article class="match-card"><div class="match-header"><span>${escapeHtml(m.competition)}</span><span class="match-status finished">${escapeHtml(m.status==='FT'?'FULL TIME':'RECORDED')}</span></div><div class="match-matchup"><div class="club-side"><span class="club-fallback">${escapeHtml(m.home.slice(0,1))}</span><span>${escapeHtml(m.home)}</span></div><strong class="match-score">${escapeHtml(score)}</strong><div class="club-side"><span class="club-fallback">${escapeHtml(m.away.slice(0,1))}</span><span>${escapeHtml(m.away)}</span></div></div><div class="match-footer">${friendlyDate(m.date)} · MANUALLY RECORDED</div></article>`;
  }).join('');
}
function renderGoals(d){
  const list=(d.recentGoals||[]).filter(g=>app.filter==='all'||g.teamType===app.filter);
  $('goalsContainer').innerHTML=list.length?list.map(g=>{
    const tag=g.tag?`<span class="goal-tag">${escapeHtml(g.tag)}</span>`:'';
    const minute=g.minute?`${escapeHtml(g.minute)}'`:'—';
    const href=safeUrl(g.source);
    const source=href?` <a class="small-source" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">SOURCE ↗</a>`:'';
    return `<article class="goal-card"><div class="goal-mark"><small>GOAL NO.</small>${escapeHtml(g.careerNumber)}</div><div class="goal-details"><div class="goal-topline"><span>${g.teamType==='club'?'AL NASSR':'PORTUGAL'}</span><span>·</span><span>${escapeHtml(g.competition||'MATCH')}</span></div><h3>vs ${escapeHtml(g.opponent)}</h3><div class="goal-subline">${escapeHtml(g.kind||'Goal')} · ${escapeHtml(g.score||'—')} ${tag}${source}</div></div><div class="goal-extra"><strong class="minute">${minute}</strong><span class="date">${friendlyDate(g.date)}</span></div></article>`;
  }).join(''):'<div class="empty-panel">No goal entries in this filter.</div>';
  $('logFootnote').textContent=`${d.addedSinceSnapshot} manually recorded goals since Oct 30, 2026. ${d.countNote||''} Selected older goals are shown for context; this is not a full career archive.`;
}
async function renderHighlight(g){
  if(!g)return;
  $('highlightNumber').textContent='#'+g.careerNumber;
  $('highlightOpponent').textContent='vs '+g.opponent;
  $('highlightSummary').textContent=[friendlyDate(g.date),g.competition,g.kind,g.minute?g.minute+"'":null].filter(Boolean).join(' · ');
  $('videoFileHint').textContent=g.video?('Add the authorized file: public'+g.video):'To add a highlight, set video in content/goal-log.json and copy the MP4 into public/videos/';
  const src=safeUrl(g.source);const source=$('highlightSource');source.href=src||'#';source.hidden=!src;
  const video=$('latestGoalVideo'),placeholder=$('videoPlaceholder');
  video.hidden=true;placeholder.hidden=false;video.removeAttribute('src');
  // Only show playback when a real file exists; avoids broken empty video controls.
  if(!g.video||!/^\/videos\/[a-zA-Z0-9._-]+\.(mp4|webm)$/.test(g.video))return;
  const videoPath='.'+g.video;
  const response=await fetch(videoPath,{method:'HEAD',cache:'no-cache'}).catch(()=>null);
  if(!response?.ok)return;
  video.onerror=()=>{video.hidden=true;placeholder.hidden=false;};
  video.src=videoPath;video.hidden=false;placeholder.hidden=true;
}
async function update(force=false){
  if(app.refreshing)return;app.refreshing=true;$('refreshBtn').disabled=true;
  try{
    const res=await fetch('./overview.json'+(force?'?refresh=1':''),{cache:'no-store'});
    if(!res.ok)throw Error('Server returned '+res.status);
    const d=await res.json();if(d.mode!=='manual')throw Error(d.statusMessage||'Unable to load manual ledger');
    app.data=d;setConnection(d.mode);renderStats(d);renderMatches(d);renderGoals(d);await renderHighlight(d.highlight);
    if(force)toast('Checked the latest published manual goal log.');
  }catch(err){setConnection('error');$('lastUpdated').textContent='Unable to read the goal ledger';if(force)toast(err.message);console.error(err);}finally{app.refreshing=false;$('refreshBtn').disabled=false;}
}
document.querySelectorAll('.filter-pill').forEach(b=>b.addEventListener('click',()=>{
  app.filter=b.dataset.filter;document.querySelectorAll('.filter-pill').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b));});if(app.data)renderGoals(app.data);
}));
$('refreshBtn').addEventListener('click',()=>update(true));$('copyrightYear').textContent=new Date().getFullYear();update();
