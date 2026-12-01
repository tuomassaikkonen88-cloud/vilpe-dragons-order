(function(){
const {RULES,CLASSES,TAGS,SCENES,ENDINGS,T,cls,d20,rollTotal,tierOf,modOf,TIERS,storyOf,frostNeed,REACT,
  ITEMS,SUBS,FEATS,LEGEND,LEVELS,levelOf,fxOf,priceOf,bonusOf,taskTotal,isCrit,skillOf,flatParts,START_GOLD,RESCUE_COST,REVIVE_HP,frostDmg,itemOf,subOf,featOf,HIRE_MIN,HIRE_MOD}=window.GAME;
// English-only edition: mirror every text as .fi so the (formerly bilingual) TV helpers keep working
SCENES.forEach(sc=>{sc.fi=sc.en;sc.o.forEach(o=>o.fi=o.en);});Object.values(ENDINGS).forEach(e=>e.fi=e.en);Object.values(TAGS).forEach(x=>x.fi=x.en);
CLASSES.forEach(c=>c.fi=c.en);RULES.title.fi=RULES.title.en;RULES.quest.fi=RULES.quest.en;RULES.stake.fi=RULES.stake.en;RULES.cards.forEach(c=>c.fi=c.en);
const reduceMotion=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const $=s=>document.querySelector(s);
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let lang='en';
const t=k=>(T[lang][k]??T.en[k]??k);
const L=o=>o[lang]||o.en;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('en-US');
const moodWord=m=>t('mood'+Math.min(4,Math.floor(m/20.001)));
const tagLabel=tag=>L(TAGS[tag]);
const sgn=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'±0';
const modCls=n=>n>0?'mod-up':n<0?'mod-down':'mod-zero';
const flatNow=me=>flatParts(me,me.eagle);
const flatSum=me=>flatNow(me).reduce((a,x)=>a+x.n,0);
const modPill=(n,lbl)=>`<span class="pill ${modCls(n)}">${lbl} ${sgn(n)}</span>`;
const skillList=(c,me)=>Object.entries(c.sk).map(([k,v])=>[k,v,me?skillOf(me,k):v]).sort((a,b)=>b[2]-a[2]||b[1]-a[1]).map(([k,v,e])=>`<span class="sk ${modCls(e)}${e!==v?' boosted':''}"${e!==v?` title="${sgn(v)} from your class, ${sgn(e-v)} from your subclass or feat"`:''}><b class="num">${sgn(e)}</b> ${esc(tagLabel(k))}${e!==v?'<i>★</i>':''}</span>`).join('');
const modChips=tag=>[...CLASSES].sort((a,b)=>modOf(b.id,tag)-modOf(a.id,tag)).map(c=>`<span class="pill ${modCls(modOf(c.id,tag))}">${c.ic} ${sgn(modOf(c.id,tag))}</span>`).join('');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const langSw=()=>'';
const hearts=(hp,max,sh)=>{let h='';for(let i=0;i<max;i++)h+=i<hp?'❤️':'🤍';for(let i=0;i<(sh||0);i++)h+='💙';return `<span class="hearts" aria-label="${hp} of ${max} hit points${sh?' and '+sh+' shield':''}">${h}</span>`;};
const ico=(name,c)=>`<img class="ico ${c||''}" src="/img/${name}.png?v=${S&&S.iv||''}" alt="" onerror="this.remove()">`;
const legOf=id=>Object.values(LEGEND).find(x=>x.id===id);
// the Frost King's bar: +1 after a legendary result, -1 after a failure or a collapse
const barHtml=()=>!S||!S.bar?'':S.bar>0?`<div class="barnote up">👑 After your triumph the Frost King raises the bar: difficulty +${S.bar}</div>`:`<div class="barnote down">👑 After that failure the Frost King lowers his guard: difficulty ${S.bar}</div>`;
const nextLv=lvl=>lvl>=LEVELS.length?null:LEVELS[lvl];
// client mirror of the server's store rules: why this hero can't buy an item right now ('' = can buy)
const priceNow=(me,it)=>priceOf(it,fxOf(me),(me.buys||{})[it.id]);
function cantBuy(me,it){
  if(it.use==='hp'){if(me.out)return'frozen';if(me.hp>=me.max)return'full';if(!me.potOk)return'once';}
  else if(it.use==='luck'){if(me.luck>=me.maxLuck)return me.maxLuck?'full':'noluck';}
  else if(it.use==='hero'){if(me.hero)return'have';}else if(it.use==='shield'){if(me.shield)return'have';}
  else if((me.inv||[]).includes(it.id))return'owned';
  return me.coins<priceNow(me,it)?'gold':'';}
const WHY={gold:'Not enough gold',full:'Already full',once:'One per visit',have:'Got one',owned:'✓ Owned',frozen:'Frozen',noluck:'No Yule Luck to refill'};
const sfxP=name=>{try{const a=new Audio('/audio/'+name+'.mp3?v='+((S&&S.iv)||''));a.volume=.7;a.play().catch(()=>{});}catch(e){}};
const luckPips=n=>n>0?`<span class="luckp" aria-label="${n} Yule Luck">${'🍀'.repeat(n)}</span>`:'';
const portrait=(id,cls,a)=>`<img class="por ${cls||''}" src="/img/cls-${id}${a==='f'?'-f':''}.png?v=${S&&S.iv||''}" alt="" onerror="this.remove()">`;
// each class offers two portraits; which one sits on top is shuffled per page load
const AVORD={};CLASSES.forEach(c=>AVORD[c.id]=Math.random()<.5?['m','f']:['f','m']);
function deltaHtml(d,share){
  if(!d)return'';const o=[];
  if(share)o.push(`<span class="delta ${share>0?'up':'down'}">${share>0?'+':''}${share} 🪙</span>`);
  if(d.v)o.push(`<span class="delta ${d.v>0?'up':'down'}">${d.v>0?'+':''}${fmt(d.v)} sensors</span>`);
  if(d.m)o.push(`<span class="delta ${d.m>0?'up':'down'}">${d.m>0?'+':''}${d.m} mood</span>`);
  return o.length?`<div class="deltas">${o.join('')}</div>`:'';
}

const isHost=location.pathname.replace(/\/+$/,'')==='/host';
let hostKey='';
if(isHost){const q=new URLSearchParams(location.search).get('key');if(q){ls.set('vf_key',q);hostKey=q;}else hostKey=ls.get('vf_key','');}
let pid=ls.get('vf_pid','');if(!/^[a-z0-9]{8,32}$/.test(pid)){pid=(Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)).replace(/[^a-z0-9]/g,'').slice(0,16);ls.set('vf_pid',pid);}

let storyRecv=Date.now(),storyOff=0;
let S=null,connected=false,everConnected=false,badKey=false,localDeadline=0;
function render(){document.documentElement.lang='en';if(isHost)renderHost();else renderPlayer();}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(b&&!isHost){lang=b.dataset.lang;ls.set('vf_lang',lang);render();}});

/* ---------------- live connection ---------------- */
function connect(){
  const url=isHost?'/events?key='+encodeURIComponent(hostKey):'/events?pid='+pid;
  const es=new EventSource(url);
  es.onopen=()=>{connected=true;everConnected=true;render();};
  es.onmessage=ev=>{
    let d;try{d=JSON.parse(ev.data)}catch(e){return}
    const prev=S;S=d;localDeadline=Date.now()+(+d.left||0);if(d.phase==='story')storyRecv=Date.now();if(prev&&prev.phase!=='story'&&d.phase==='story')storyOff=0;
    if(isHost)renderHost();
    else if(!rolling&&(!prev||structKey(prev)!==structKey(d)))renderPlayer();
    else updatePlayerLive();
  };
  es.onerror=()=>{
    connected=false;
    if(isHost&&!everConnected){fetch(url).then(r=>{if(r.status===403){badKey=true;es.close();render();}}).catch(()=>{});}
    render();
  };
}
async function api(path,b){
  try{const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});return await r.json();}
  catch(e){return{error:'network'}}
}
setInterval(()=>{
  const s=Math.max(0,Math.ceil((localDeadline-Date.now())/1000));
  document.querySelectorAll('.js-timer').forEach(el=>el.textContent=s>0?s+' s':'');
},500);

/* ---------------- player ---------------- */
let pickClass=null,pickAv=null,rolling=false,pDrumUntil=0,lastLvlKey='',lastDiaKey='';
(function frameToViewport(){const vv=window.visualViewport;if(!vv)return;const st=document.documentElement.style;let q=0;
  const f=()=>{q=0;st.setProperty('--vvt',vv.offsetTop+'px');st.setProperty('--vvl',vv.offsetLeft+'px');st.setProperty('--vvw',vv.width+'px');st.setProperty('--vvh',vv.height+'px');};
  const req=()=>{if(!q)q=requestAnimationFrame(f);};vv.addEventListener('resize',req);vv.addEventListener('scroll',req);window.addEventListener('scroll',req,{passive:true});f();})();
const structKey=d=>[d.runId,d.phase,d.scene,d.winner,d.me?[d.me.n,d.me.c,d.me.v,d.me.r??'',d.me.coins,d.me.insp,d.me.done?1:0,d.me.st,d.me.cd,d.me.hp,d.me.luck,d.me.out?1:0,d.me.rd?1:0,d.me.rlk,JSON.stringify(d.me.frost||null),d.me.xp,d.me.lvl,d.me.dia,(d.me.inv||[]).join(':'),d.me.sub,d.me.feat,(d.me.pend||[]).join(':'),d.me.hero,d.me.shield,d.me.ward,d.me.potOk?1:0,(d.me.fz||[]).map(x=>x.id).join(':'),d.me.maxLuck,d.me.eagle,JSON.stringify(d.me.buys||{}),d.dc,d.me.giveCost].join(','):'-',d.awards?1:0,d.rescue&&d.rescue.need===0?1:0].join('|');
function updatePlayerLive(){const pc=document.getElementById('pcount');if(pc&&S)pc.textContent=(S.count||0)+' '+t('onlineN');const el=document.getElementById('pconn');if(el){el.className='conn '+(connected?'on':'off');el.textContent='● '+(connected?t('live'):t('reconnecting'));}
  const rn=document.getElementById('prNeed');if(rn&&S&&S.rescue){rn.innerHTML=S.rescue.need>0?`${esc(t('rescueNeed'))}: <b class="num">${S.rescue.need}</b> ${S.rescue.need===1?'point':esc(t('rescuePts'))}`:`<b class="t-success">${esc(t('rescued'))}</b>`;}}
function lvHtml(me){const nx=nextLv(me.lvl),pv=LEVELS[me.lvl-1]||0,pc=nx?clamp((me.xp-pv)/(nx-pv)*100,0,100):100;
  return `<div class="lvrow"><b class="lvb">Lv ${me.lvl}</b><div class="xpbar"><i style="width:${pc}%"></i></div><small class="num">${nx?`${me.xp} / ${nx} XP`:`${me.xp} XP · max`}</small></div>`;}
function gearHtml(me){const g=[];(me.inv||[]).forEach(id=>{const it=itemOf(id);if(it)g.push(`<span class="gear" title="${esc(it.en)}">${ico('item-'+id)}</span>`);});
  if(me.shield)g.push(`<span class="gear" title="Cloak of Protection">${ico('item-shield')}</span>`);if(me.hero)g.push(`<span class="gear" title="Potion of Heroism">${ico('item-heroism')}</span>`);
  const sb=me.sub&&subOf(me.c,me.sub),ft=me.feat&&featOf(me.feat);
  return (g.length||sb||ft)?`<div class="gearrow">${sb?`<span class="tagchip">${ico('sub-'+sb.id)}${esc(sb.en)}</span>`:''}${ft?`<span class="tagchip">${ico('feat-'+ft.id)}${esc(ft.en)}</span>`:''}${g.join('')}</div>`:'';}
function stashHtml(me){return `<div class="stash"><span class="sc">🪙 <b class="num">${me.coins||0}</b></span><span class="si">✨ <b class="num">${me.insp||0}</b></span>${me.dia?`<span class="sd">💎 <b class="num">${me.dia}</b></span>`:''}${me.st>=2?`<span class="streak hot">🔥 ${me.st} · ${esc(t('streakHot'))}</span>`:me.cd>=2?`<span class="streak cold">🧊 ${me.cd} · ${esc(t('streakCold'))}</span>`:''}</div>`;}
function lootHtml(me){const l=me.loot;if(!l)return'';if(!l.c&&!l.i)return `<div class="loot muted">${esc(t('noLoot'))}</div>`;
  return `<div class="loot"><span class="muted">${esc(t('lootGot'))}:</span> <b>+${l.c} 🪙</b> <b>+${l.i} ✨</b>${l.mult>1?` <span class="streak hot">🔥 ×${l.mult}</span>`:''}</div>`;}
/* ---- level-up choices (subclass at 3, feat at 5), diamond revives and the Yule Market ---- */
function choiceHtml(me){
  const k=(me.pend||[])[0];if(!k)return'';
  const opts=k==='sub'?(SUBS[me.c]||[]).map(o=>({...o,img:'sub-'+o.id})):FEATS.map(o=>({...o,img:'feat-'+o.id}));
  return `<div class="card choice"><div class="lvup">${ico('ui-levelup','big')}<div><div class="eyebrow">Level ${k==='sub'?3:5}!</div><h2>${k==='sub'?'Choose your path':'Choose a feat'}</h2></div></div>
    <div class="muted">${k==='sub'?`Every ${esc(cls(me.c).en)} walks one of two paths. Choose wisely: it lasts the whole adventure.`:'One feat, for the rest of the adventure.'}</div>
    <div class="chopts ${k}">${opts.map(o=>`<button type="button" class="chopt" data-choose="${k}|${o.id}">${ico(o.img)}<span><b>${esc(o.en)}</b><small>${esc(o.d)}</small></span></button>`).join('')}</div></div>`;
}
const REVIVE_PHASES=['intro','vote','roll','rescue','result','frost'];
function reviveHtml(me){
  if(!(me.dia>0)||!(me.fz||[]).length||!REVIVE_PHASES.includes(S.phase))return'';
  return `<div class="card revive"><div class="lvup">${ico('ui-diamond','big')}<div><div class="eyebrow">You have ${me.dia} diamond${me.dia>1?'s':''}</div><b>Thaw a frozen teammate</b></div></div>
    <div class="revs">${me.fz.map(f=>`<button type="button" class="revbtn" data-revive="${esc(f.id)}">${portrait(f.c,'pr',f.a)}<span>🧊 ${esc(f.n)}</span><b>💎 Thaw</b></button>`).join('')}</div>
    <small class="muted">They come back with ${REVIVE_HP} ❤️ and roll again. You earn 3 XP.</small></div>`;
}
function storeHtml(me,head){
  const F=fxOf(me);
  const row=it=>{const why=cantBuy(me,it),pr=priceNow(me,it),base=it.price+(it.step||0)*((me.buys||{})[it.id]||0),disc=pr<base;
    return `<div class="item${why==='owned'?' owned':''}">${ico('item-'+it.id)}<div class="itx"><b>${esc(it.en)}</b><small>${esc(it.d)}</small>${it.step?`<small class="rise">Price +${it.step} 🪙 each time you buy one</small>`:''}</div>
      ${why==='owned'?`<span class="owned">✓ Owned</span>`:`<button type="button" class="btn buy" data-buy="${it.id}"${why?' disabled':''}>🪙 ${disc?`<s>${base}</s> `:''}${pr}${why&&why!=='gold'?`<small>${esc(WHY[why])}</small>`:''}</button>`}</div>`;};
  return `<div class="card store">${head}<figure class="storeart"><img src="/img/store.png?v=${S.iv||''}" alt="The Yule Market"></figure>
    <div class="shead"><div><h2>🛒 The Yule Market</h2><small class="muted">Open while the DM tells the tale. It closes when voting starts.</small></div><div class="purse">🪙 <b class="num">${me.coins}</b></div></div>
    ${me.out?`<div class="frznote">🧊 You're frozen: you can still shop for later, but you can't drink potions until someone thaws you.</div>`:''}
    <div class="items">${ITEMS.map(row).join('')}</div>
    <div class="muted center">🎧 ${esc(t('listen'))}</div></div>`;
}
function renderPlayer(){
  $('#player').hidden=false;const root=$('#player');
  const keepName=document.getElementById('pname')?.value;
  let h=`<div class="ptop"><h1>${esc(t('title'))}</h1>${langSw()}</div>`;
  if(!S){
    h+=`<div class="card center"><div class="muted">${esc(everConnected?t('reconnecting'):t('waking'))}</div></div>`;
    root.innerHTML=h;return;
  }
  const me=S.me;
  if(!me){document.body.classList.remove('onfire','oniced');
    h+=`<div class="card"><div class="muted">${esc(t('prologue'))}</div>
      <div class="field"><label for="pname">${esc(t('yourName'))}</label><input id="pname" maxlength="18" autocomplete="off" placeholder="${esc(t('namePh'))}" value="${esc(keepName||ls.get('vf_name',''))}"></div>
      <div class="field"><span style="font-weight:800">${esc(t('pickClass'))}</span><div class="classes">
      ${CLASSES.map(c=>`<button type="button" class="cls" data-cls="${c.id}" aria-pressed="${pickClass===c.id}"><span class="chead"><span class="avs">${AVORD[c.id].map((a,i)=>`<span class="av${pickClass===c.id&&(pickAv||AVORD[c.id][0])===a?' on':''}" data-av="${a}" role="img" aria-label="Portrait ${i+1}">${portrait(c.id,'pc',a)}</span>`).join('')}</span><span><b>${c.ic} ${esc(L(c))}</b><small class="cdesc">${esc(c.d)}</small></span></span>
        <span class="hl">${hearts(c.hp,c.hp)}${c.luck?` <span class="luckl">${luckPips(c.luck)}</span>`:''}</span><small class="lootcls">${esc(t('lootClass'))}: ${c.loot==='coin'?'🪙 +3':'✨ +2'}</small><span class="sklist">${skillList(c)}</span></button>`).join('')}
      </div></div>
      <button class="btn" id="pjoin" type="button">${esc(t('joinBtn'))}</button><span id="pconn" class="conn center"></span></div>`;
    root.innerHTML=h;
    const valid=()=>{$('#pjoin').disabled=!($('#pname').value.trim()&&pickClass);};
    root.querySelectorAll('[data-cls]').forEach(b=>b.onclick=ev=>{
      const av=ev.target.closest('[data-av]'),c=b.dataset.cls;
      if(av)pickAv=av.dataset.av;else if(pickClass!==c)pickAv=AVORD[c][0];
      pickClass=c;
      root.querySelectorAll('[data-cls]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      root.querySelectorAll('[data-av]').forEach(x=>x.classList.toggle('on',x.closest('[data-cls]')===b&&x.dataset.av===pickAv));
      valid();});
    $('#pname').oninput=valid;valid();
    $('#pjoin').onclick=async()=>{
      const n=$('#pname').value.trim();if(!n||!pickClass)return;
      $('#pjoin').disabled=true;ls.set('vf_name',n);
      const r=await api('join',{pid,n,c:pickClass,a:pickAv||AVORD[pickClass][0]});
      if(r.me){S={...S,me:r.me};renderPlayer();}else{$('#pjoin').disabled=false;let e=document.getElementById('pjerr');if(!e){e=document.createElement('div');e.id='pjerr';e.className='err';$('#pjoin').after(e);}e.textContent=t(r.error==='full'?'joinFull':'joinErr');}
    };
    updatePlayerLive();return;
  }
  const c=cls(me.c);
  const gold=(me.r===20&&['roll','rescue','result'].includes(S.phase))||(S.phase==='frost'&&me.frost&&me.frost.r===20);
  document.body.classList.toggle('gold20',!!gold);
  document.body.classList.toggle('onfire',me.st>=2&&!me.out);document.body.classList.toggle('oniced',(me.cd>=2&&!(me.st>=2))||me.out);document.body.classList.toggle('frozen',!!me.out);
  h+=`<div class="hero${me.out?' isfrozen':''}">${portrait(me.c,'ph',me.a)}<div style="min-width:0"><div class="nm">${esc(me.n)}</div><small class="muted">${c.ic} ${esc(L(c))} · ${esc(t('lootClass'))}: ${c.loot==='coin'?'🪙 +3':'✨ +2'}</small>
    <div class="hpline">${me.out?`<b class="frz">🧊 ${esc(t('fallen'))}</b>`:hearts(me.hp,me.max,(me.shield||0)+(me.ward||0))}${me.luck?` <span class="luckl">${luckPips(me.luck)}</span>`:''}</div>${lvHtml(me)}<div class="sklist row">${skillList(c,me)}</div>${stashHtml(me)}${gearHtml(me)}</div></div>`;
  // what needs the hero's thumb first: an unrolled die or an open frost save go above level-up choices and revives
  const busy=(S.phase==='roll'&&me.r==null&&!me.out)||(S.phase==='frost'&&me.frost&&!me.frost.safe&&!me.frost.done);
  const extra=choiceHtml(me)+reviveHtml(me);
  if(!busy)h+=extra;
  h+=playerBody(me,c);
  if(busy)h+=extra;
  h+=`<div class="center" style="display:grid;gap:4px"><span id="pconn" class="conn"></span><button class="linkbtn" id="pchange" type="button">${esc(t('change'))}</button></div>`;
  root.innerHTML=h;
  $('#pchange').onclick=async()=>{pickClass=me.c;pickAv=me.a;await api('leave',{pid});S={...S,me:null};renderPlayer();};
  if(S.phase!=='lobby')$('#pchange').hidden=true;
  const spin=(el,ms)=>{if(!el)return()=>{};el.classList.add('rolling');const iv=setInterval(()=>{el.textContent=d20();},70);return()=>clearInterval(iv);};
  const lb=$('#pluck');
  if(lb)lb.onclick=async()=>{
    if(rolling)return;rolling=true;lb.disabled=true;const kb=$('#pkeep');if(kb)kb.disabled=true;
    const stop=spin(document.querySelector('#player .die'));
    const [r]=await Promise.all([api('luck',{pid}),new Promise(z=>setTimeout(z,900))]);
    stop();rolling=false;if(r.me){S={...S,me:r.me};try{navigator.vibrate&&navigator.vibrate(r.r2===20?2000:60)}catch(e){}}
    renderPlayer();
  };
  const kb=$('#pkeep');if(kb)kb.onclick=async()=>{kb.disabled=true;const r=await api('keep',{pid});if(r.me)S={...S,me:r.me};renderPlayer();};
  const sb=$('#psavebtn');
  if(sb)sb.onclick=async()=>{
    if(rolling)return;rolling=true;
    const stop=spin(sb);
    const [r]=await Promise.all([api('save',{pid}),new Promise(z=>setTimeout(z,1100))]);
    stop();rolling=false;
    if(r.me){S={...S,me:r.me};const f=r.me.frost;try{navigator.vibrate&&navigator.vibrate(f&&f.r===20?2000:f&&f.hit?[200,80,200]:60)}catch(e){}}
    renderPlayer();
  };
  root.querySelectorAll('[data-vote]').forEach(b=>b.onclick=async()=>{
    const v=+b.dataset.vote;root.querySelectorAll('[data-vote]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    const r=await api('vote',{pid,v});if(r.me){S={...S,me:r.me};renderPlayer();}
  });
  root.querySelectorAll('[data-give]').forEach(b=>b.onclick=async()=>{b.disabled=true;const r=await api('give',{pid,what:b.dataset.give});if(r.me)S={...S,me:r.me};renderPlayer();});
  root.querySelectorAll('[data-buy]').forEach(b=>b.onclick=async()=>{b.disabled=true;const r=await api('buy',{pid,item:b.dataset.buy});if(r.ok){sfxP('sfx-buy');try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}if(r.me)S={...S,me:r.me};renderPlayer();});
  root.querySelectorAll('[data-choose]').forEach(b=>b.onclick=async()=>{const [kind,id]=b.dataset.choose.split('|');root.querySelectorAll('[data-choose]').forEach(x=>x.disabled=true);const r=await api('choose',{pid,kind,id});if(r.ok)sfxP('sfx-levelup');if(r.me)S={...S,me:r.me};renderPlayer();});
  root.querySelectorAll('[data-revive]').forEach(b=>b.onclick=async()=>{b.disabled=true;const r=await api('revive',{pid,id:b.dataset.revive});if(r.ok){sfxP('sfx-revive');try{navigator.vibrate&&navigator.vibrate([80,60,200])}catch(e){}}if(r.me)S={...S,me:r.me};renderPlayer();});
  // a level-up or a new diamond buzzes the phone once
  const lk=S.runId+'|'+me.lvl,dk=S.runId+'|'+S.scene+'|'+me.dia;
  if(lastLvlKey&&lastLvlKey!==lk&&me.lvl>(+lastLvlKey.split('|')[1]||1)){try{navigator.vibrate&&navigator.vibrate([100,50,100,50,300])}catch(e){}sfxP('sfx-levelup');}
  lastLvlKey=lk;
  if(me.dnew&&S.phase==='result'&&lastDiaKey!==dk){lastDiaKey=dk;sfxP('sfx-diamond');}
  const pd=$('#pdone');if(pd)pd.onclick=async()=>{pd.disabled=true;const r=await api('done',{pid});if(r.me)S={...S,me:r.me};renderPlayer();};
  const rb=$('#prollbtn');
  if(rb)rb.onclick=async()=>{
    if(rolling)return;rolling=true;rb.classList.add('rolling');
    const iv=setInterval(()=>{rb.textContent=d20();},70);
    const [r]=await Promise.all([api('roll',{pid}),new Promise(z=>setTimeout(z,900))]);
    clearInterval(iv);rolling=false;
    if(r.me){S={...S,me:r.me};try{navigator.vibrate&&navigator.vibrate(r.me.r===20?2000:60)}catch(e){}}
    renderPlayer();
  };
  updatePlayerLive();
}
function playerBody(me,my){
  const sc=SCENES[S.scene];
  const head=`<div class="eyebrow">${esc(t('scene'))} ${S.scene+1}</div><h2>${esc(L(sc).t)}</h2>`;
  switch(S.phase){
    case 'lobby':return `<div class="card"><div class="eyebrow">VILPE</div><div class="narr">${esc(t('inLobby'))}</div><div class="muted num" id="pcount">${S.count||0} ${esc(t('onlineN'))}</div></div>`;
    case 'rules':return `<div class="card prules"><div class="eyebrow">Before the adventure begins</div><h2>${esc(RULES.title[lang])}</h2><p class="narr">${esc(RULES.quest[lang])}</p>
      ${RULES.cards.map(c=>`<div class="prule"><b>${c.ic} ${esc(c[lang].t)}</b><span>${esc(c[lang].p)}</span></div>`).join('')}<p class="narr"><b>${esc(RULES.stake[lang])}</b></p></div>`;
    case 'intro':return storeHtml(me,head);
    case 'vote':
      return `<div class="card">${head}<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b>${esc(t('voteNow'))}</b><span class="timer num js-timer"></span></div>
       ${sc.o.map((o,i)=>`<button type="button" class="opt" data-vote="${i}" aria-pressed="${me.v===i}"><span class="ttl">${String.fromCharCode(65+i)}. ${esc(L(o).t)}</span><span class="meta"><span class="pill">${esc(tagLabel(o.tag))}</span><span class="pill ${modCls(skillOf(me,o.tag))}">${sgn(skillOf(me,o.tag))} ${esc(t('yourBonus'))}${skillOf(me,o.tag)!==modOf(me.c,o.tag)?' ★':''}</span>${flatSum(me)?`<span class="pill mod-up">${sgn(flatSum(me))} every roll</span>`:''}</span></button>`).join('')}
       ${me.v>=0?`<div class="muted center">${esc(t('voted'))}</div>`:''}${me.out?`<div class="frznote">🧊 ${esc(t('frozenVote'))}</div>`:''}</div>`;
    case 'roll':{
      const o=sc.o[S.winner];let inner;
      if(me.out){
        inner=`<div class="rollbig"><div class="die frozen" aria-hidden="true">🧊</div><b>${esc(t('frozenMe'))}</b><div class="muted">${esc(t('frozenRoll'))}</div></div>`;
      }else if(me.r==null){
        const gb=bonusOf(fxOf(me,me.eagle?{all:1}:null),me.c,o.tag);
        inner=`<div class="rollbig"><b>${esc(t('rollNow'))}</b>${me.hero?`<div class="herob">${ico('item-heroism')} Potion of Heroism: +3 on this roll</div>`:''}<button type="button" class="die" id="prollbtn" aria-label="${esc(t('tapRoll'))}">20</button><span class="muted">${esc(t('tapRoll'))}</span><span class="timer num js-timer"></span></div>`;
      }else{
        const dc=S.dc||sc.dc,b=skillOf(me,o.tag),tot=me.rt!=null?me.rt:rollTotal(me.r,me.c,o.tag),below=tot<dc,crit=me.rcrit;
        const part=(n,lbl)=>n?` <span class="mpart ${modCls(n)}">${n>0?'+':'−'}${Math.abs(n)}${lbl?` <small>${lbl}</small>`:''}</span>`:'';
        inner=`<div class="rollbig"><span class="muted">${esc(t('rolled'))}${me.rlk?` · 🍀×${me.rlk}`:''}</span><div class="die ${crit?'crit':me.r===1?'fum':''}">${me.r}</div>
         <div class="mathline num">${me.r===1?'1 → 0':`${me.r}${part(b,esc(tagLabel(o.tag)))}${flatNow(me).map(x=>part(x.n,esc(x.l))).join('')}${part(me.rhb,'Heroism')}${crit?` <span class="mpart mod-up">+5 <small>Critical</small></span>`:''} = <b>${tot}</b>`} <span class="muted">${esc(t('vsDc'))} ${dc}</span></div>
         ${crit?`<b class="t-legendary">${me.r===20?esc(t('nat20')):'CRITICAL 19! Shadowblade strikes!'}</b><div class="diahint">${ico('ui-diamond')} A diamond is yours when the fate is revealed!</div>`:me.r===1?`<b class="t-fail">${esc(t('nat1'))}</b>`:''}
         ${!me.rd&&me.luck>0?`<div class="luckbox"><div>${esc(t('belowDc'))}</div><button type="button" class="btn luck" id="pluck">${esc(t('luckUse'))} <small>(${me.luck} ${esc(t('luckLeft'))})</small></button><small class="muted">${esc(t('luckHelp'))}</small><button type="button" class="btn ghost" id="pkeep">${esc(t('keepRoll'))}</button><span class="timer num js-timer"></span></div>`
           :`<div class="muted">${me.rlk?esc(t('luckUsed'))+' ':''}${esc(t('waitReveal'))}</div>`}
         ${below&&me.rd?`<div class="frznote sm">❄️ Below the difficulty: unless the guild's result is legendary, you'll face a frostbite save.</div>`:''}</div>`;
      }
      const hb=me.r==null?(me.hero?3:0):(me.rhb||0),sk=skillOf(me,o.tag);
      return `<div class="card">${head}<div class="chosenl"><span class="muted">${esc(t('chosen'))}:</span> <b>${esc(L(o).t)}</b> <span class="pills">${modPill(sk,esc(tagLabel(o.tag))+(sk!==modOf(me.c,o.tag)?' ★':''))}${flatNow(me).map(x=>modPill(x.n,esc(x.l))).join('')}${hb?modPill(hb,'Heroism'):''}</span></div>${inner}</div>`;}
    case 'rescue':{
      const R=S.rescue||{need:0,target:'partial'},o=sc.o[S.winner];const ok=R.need===0;
      return `<div class="card rcard">${head}${lootHtml(me)}<div class="rbig">${esc(t('rescueTitle'))}</div>
        <div>${esc(t('rescueTo'))}: <b class="t-${R.target}">${esc(t('tl_'+R.target))}</b> <span class="timer num js-timer"></span></div>
        <div class="rneedp" id="prNeed"></div><div class="muted">${esc(t('rescueHelp'))}</div>
        <div class="givebtns one"><button type="button" class="btn insp" data-give="insp"${ok||me.insp<(me.giveCost||RESCUE_COST)||me.done?' disabled':''}>Give ${me.giveCost||RESCUE_COST} ✨ → +${me.sub==='valor'?2:1}${me.sub==='valor'?' <small>(Valor)</small>':''}</button></div>
        <div class="muted">You have <b>${me.insp}</b> ✨ · each gift earns 1 XP · your next gift costs 2 more</div>
        ${me.given?`<div class="muted num">${esc(t('gaveTotal'))}: ${me.given} ${me.given===1?'point':esc(t('rescuePts'))}</div>`:''}
        ${me.done?`<div class="muted center">${esc(t('rescueDoneMsg'))}</div>`:`<button type="button" class="btn ghost" id="pdone">${esc(t('rescueDone'))}</button>`}</div>`;}
    case 'frost':{
      const f=me.frost||{};
      if(me.out&&!(f.fell)){return `<div class="card">${head}<div class="rollbig"><div class="die frozen" aria-hidden="true">🧊</div><b>${esc(t('frozenMe'))}</b><div class="muted">${esc(t('frozenHelp'))}</div></div></div>`;}
      if(f.safe)return `<div class="card">${head}<div class="rollbig"><div class="die safe" aria-hidden="true">☕</div><b>${esc(t('frostSafe'))}</b><div class="muted">${esc(t('frostSub'))}</div></div></div>`;
      let inner;
      if(f.r==null){
        inner=`<b class="frosthead">❄️ ${esc(t('frostYou'))}</b>${f.tier==='severe'?`<div class="muted">${esc(t('frostSevere'))}</div>`:''}<div class="frostneed">${esc(t('frostNeed').replace('{n}',f.need))}</div>
          ${f.b?`<small class="muted">${f.base} − ${f.b} from your gear, powers and auras</small>`:''}${f.adv?`<small class="muted">🔮 Diviner: you roll twice and keep the better</small>`:''}
          ${f.below===false?`<small class="muted">You beat the difficulty, but the plan went ${f.tier==='partial'?'only partly right':'wrong'}: the cold reaches you too.</small>`:''}
          <small class="muted">A miss costs 1 ❤️ (2 on a natural 1)${me.shield||me.ward?' · your 💙 shield heart takes the first point':''}</small>
          <button type="button" class="die icy" id="psavebtn" aria-label="${esc(t('frostRoll'))}">20</button><span class="muted">${esc(t('frostRoll'))}</span><span class="timer num js-timer"></span>`;
      }else{
        const hitTxt=f.lost>0?`Frostbite! −${f.lost} ❤️`:'Frostbite!';
        const res=f.done?(f.fell?`<b class="t-fail frzbig">${esc(t('frostFell'))}</b><div class="muted">${esc(t('frozenHelp'))}</div>`:f.hit?`<b class="t-fail">${esc(hitTxt)}</b>${f.blk?`<div class="muted">💙 Your ${f.blk==='ward'?'Arcane Ward':'Cloak of Protection'} soaked a point${f.lost?'':': no hearts lost'}!</div>`:''}`:`<b class="t-success">${esc(t('frostSaved'))}</b><div class="muted">+1 XP</div>`)
          :`<div class="luckbox"><div><b class="t-fail">${f.r} &lt; ${f.need}</b></div><button type="button" class="btn luck" id="pluck">${esc(t('luckUse'))} <small>(${me.luck} ${esc(t('luckLeft'))})</small></button><small class="muted">${esc(t('luckHelp'))}</small><button type="button" class="btn ghost" id="pkeep">${esc(t('frostTake'))}</button><span class="timer num js-timer"></span></div>`;
        inner=`<b class="frosthead">❄️ ${esc(t('frostYou'))}</b><div class="frostneed">${esc(t('frostNeed').replace('{n}',f.need))}</div><div class="die icy ${f.done&&!f.hit?'saved':''} ${f.hit?'fum':''}">${f.r}</div>${f.lk?`<div class="muted">🍀×${f.lk}</div>`:''}${res}`;
      }
      return `<div class="card fcard">${head}<div class="rollbig">${inner}</div></div>`;}
    case 'result':{
      const o=sc.o[S.winner],oc=S.outcome||{};
      if(Date.now()<pDrumUntil)return `<div class="card">${head}<div class="rollbig"><div class="die rolling" aria-hidden="true">?</div><b>${esc(t('fateRolling'))}</b></div></div>`;
      return `<div class="card">${head}<div class="tier t-${oc.tier}">${esc(t('tier_'+oc.tier))}</div>${oc.tier==='partial'?`<div class="muted" style="font-weight:700">${esc(t('partialNote'))}</div>`:''}
       ${oc.rescued?`<div class="rescuedbadge">🛟 ${esc(t('rescuedNote'))} +${oc.pts}</div>`:''}${oc.tier==='severe'?`<div class="muted" style="font-weight:700">${esc(t('severeNote'))}</div>`:''}
       ${oc.wished?`<div class="rescuedbadge">🌠 A Wish raised the result one level</div>`:''}${oc.celeb?`<div class="rescuedbadge">🎉 The guild celebrates: everyone standing heals 1 ❤️</div>`:''}
       <div class="narr">${esc(oc.tier==='fail'||oc.tier==='severe'?L(o).l:L(o).w)}</div>${deltaHtml(oc.delta,oc.share)}${lootHtml(me)}
       <div class="loot xprow"><span><span class="muted">XP:</span> <b>+${me.xpn||0} ⭐</b></span>${me.dnew?`<span class="diafound">${ico('ui-diamond')}<span>You found a diamond!</span></span>`:''}</div>
       <div class="muted num">${esc(t('groupAvg'))}: ${oc.avg} · ${esc(t('dc'))} ${oc.dc}</div></div>`;}
    case 'story':{
      const log=S.log||[],e=S.ending&&ENDINGS[S.ending.id],mvp=((S.awards||[]).find(a=>a.k==='mvp'))||null;
      return `<div class="card pstory"><div class="eyebrow">The Tale of the Guild</div>
        ${e?`<h2 class="t-legendary">${esc(L(e).t)}</h2>`:''}${mvp?`<div>👑 <b>${esc(mvp.n)}</b></div>`:''}
        ${log.map(x=>{const sc=SCENES[x.s],o=sc.o[x.w];return `<div class="pchap"><div class="eyebrow">${esc(t('scene'))} ${x.s+1} · <span class="t-${x.tier}">${esc(t('tl_'+x.tier))}</span></div><b>${esc(L(sc).t)}</b><span class="muted">»${esc(L(o).t)}«${x.hero?` · ⭐ ${esc(x.hero.n)} ${x.hero.t}`:''}${x.rescued?` · 🛟 +${x.pts}`:''}</span></div>`;}).join('')}
        <p class="narr"><i>${esc(STORYFIN[lang])}</i></p></div>`;}
    case 'ending':case 'awards':{
      const e=S.ending?ENDINGS[S.ending.id]:null;let a='';
      if(S.phase==='awards'&&S.awards){
        if(Date.now()<localDeadline){a=`<div class="awwatch">${esc(t('awardsWatch'))}</div>`;clearTimeout(window._awT);window._awT=setTimeout(renderPlayer,localDeadline-Date.now()+200);}
        else{const mine=(S.stats||[]).find(p=>p.n===me.n&&p.c===me.c);
        a=`<div class="eyebrow">${esc(t('awards'))}</div>`+S.awards.slice().reverse().map(x=>`<div class="hero" style="padding:8px 12px"><span class="ic" style="font-size:1.6rem">${AWI[x.k]||'🏅'}</span><div><small class="muted">${esc(t('aw_'+x.k))}</small><div class="nm">${esc(x.n)}</div>${x.n===me.n?`<b class="t-legendary">${esc(t('youWon'))}</b>`:''}</div></div>`).join('')
          +(mine?`<div class="eyebrow">${esc(t('yourStats'))}</div><div class="mystats"><span>${esc(t('colAvg'))} <b>${mine.avg}</b></span><span>🎯 <b>${mine.pts}</b></span><span>⭐ <b>Lv ${mine.lvl}</b></span><span>🛒 <b>${mine.sp}</b></span><span>💎 <b>${mine.dia}</b></span><span>❤️ <b>${mine.out?'🧊':mine.hp+'/'+mine.max}</b></span><span>🔥 <b>${mine.st}</b></span><span>🎲20 <b>${mine.n20}</b></span></div>`:'');}
      }
      return `<div class="card"><div class="eyebrow">${esc(t('theEnd'))}</div>${e?`<h2>${esc(L(e).t)}</h2>${S.ending?`<div class="deltas"><span class="delta ${S.ending.v>=10000?'up':'down'}">${esc(t('endStats'))} ${fmt(S.res.v)} ${esc(t('ofOrder'))}</span><span class="delta">${esc(t('mood'))}: ${esc(moodWord(S.res.m))}</span></div>`:''}<div class="narr">${esc(L(e).n)}</div>`:''}${a}</div>`;}
  }
  return '';
}

/* ---------------- host ---------------- */
let qrData=null,armReset=false;
function makeQr(){
  try{const q=qrcode(0,'M');q.addData(location.origin+'/');q.make();
    const n=q.getModuleCount(),cell=Math.floor(440/(n+2)),size=cell*(n+2),cv=document.createElement('canvas');cv.width=cv.height=size;
    const x=cv.getContext('2d');x.fillStyle='#f1e6cc';x.fillRect(0,0,size,size);x.fillStyle='#10201f';
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))x.fillRect((c+1)*cell,(r+1)*cell,cell,cell);
    qrData=cv.toDataURL();}catch(e){qrData=null;}
}
function host(action,extra){return api('host',{key:hostKey,action,...(extra||{})});}
function optCards(sc,mode){
  const tl=S.tally||[0,0,0];
  return sc.o.map((o,i)=>{
    const st=(mode==='vote'||mode==='intro')?'':(i===S.winner?'win':'lose');
    return `<div class="hopt ${st}"><div class="top"><span class="ttl">${String.fromCharCode(65+i)}. ${esc(L(o).t)}</span>${mode!=='intro'?`<span class="cnt num">${tl[i]}</span>`:''}</div>
     <div class="chips"><span class="pill">${esc(tagLabel(o.tag))}</span>${modChips(o.tag)}</div></div>`;
  }).join('');
}
/* ---- bilingual helpers for the TV (Finnish first, English alongside) ---- */
const tf=k=>T.en[k]??k, te=tf;
const BS=(fi,en,cls)=>`<span class="bi ${cls||''}"><span class="bf">${esc(en)}</span></span>`;
const BI=(fi,en)=>esc(en);
const bks=(k,cls)=>BS(tf(k),te(k),cls), bki=k=>BI(tf(k),te(k));
const moodKey=m=>'mood'+Math.min(4,Math.floor(m/20.001));
const fmtFi=n=>Math.round(n).toLocaleString('en-US');
const tagBi=tag=>BI(TAGS[tag].fi,TAGS[tag].en);
const twoCol=(fi,en,cls)=>`<div class="bicols one ${cls||''}"><div class="bcol"><p class="narr">${esc(en)}</p></div></div>`;
function deltaBi(d,share){
  if(!d)return'';const o=[];
  if(share)o.push(`<span class="delta ${share>0?'up':'down'}">${share>0?'+':''}${share} 🪙 each</span>`);
  if(d.v)o.push(`<span class="delta ${d.v>0?'up':'down'}">${d.v>0?'+':''}${fmtFi(d.v)} sensors</span>`);
  if(d.m)o.push(`<span class="delta ${d.m>0?'up':'down'}">${d.m>0?'+':''}${d.m} mood</span>`);
  return o.length?`<div class="deltas">${o.join('')}</div>`:'';
}
const FOCUS={};
const art=(name,cls)=>`<figure class="art ${cls||''}"><img src="/img/${name}.png?v=${S&&S.iv||''}" style="object-position:50% ${FOCUS[name]??50}%" alt="" onerror="this.closest('figure').hidden=true"></figure>`;
// animated ending pictures: show the still at once, swap in the looping animation when it has loaded
const artAnim=(name,cls)=>`<figure class="art ${cls||''}"><img src="/img/${name}.png?v=${S&&S.iv||''}" data-anim="/img/${name}-anim.gif?v=${S&&S.iv||''}" style="object-position:50% ${FOCUS[name]??50}%" alt="" onerror="this.closest('figure').hidden=true"></figure>`;
function startAnims(root){(root||document).querySelectorAll('img[data-anim]').forEach(img=>{const src=img.dataset.anim;img.removeAttribute('data-anim');const g=new Image();g.onload=()=>{if(img.isConnected)img.src=src;};g.src=src;});}
function duelHtml(dc,avg,tier){
  const lo=Math.max(0,dc-9),max=dc+6,pct=v=>clamp((v-lo)/(max-lo)*100,0,100);
  const zones=[['severe',lo,dc-5],['fail',dc-5,dc-3],['partial',dc-3,dc],['success',dc,dc+2],['legendary',dc+2,max]];
  const has=avg!=null;
  return `<div class="duel" data-max="${max}" data-lo="${lo}"><div class="duel-row">
    <div class="dn"><div class="eyebrow">${bki('groupAvg')}</div><div class="n num ${has?'t-'+tier:''}" id="dAvg">${has?avg:'–'}</div></div>
    <div class="vsx">vs</div>
    <div class="dn"><div class="eyebrow">${bki('dc')}</div><div class="n num">${dc}</div></div></div>
    <div class="track" role="img" aria-label="${esc(tf('groupAvg'))} ${has?avg:''}, ${esc(tf('dc'))} ${dc}">
      ${zones.map(([k,a,b])=>`<div class="zone z-${k}${k===tier?' on':''}" data-k="${k}" style="left:${pct(a)}%;width:${pct(b)-pct(a)}%"><span>${esc(tf('tl_'+k))}</span></div>`).join('')}
      <div class="dcline" style="left:${pct(dc)}%"></div>
      <div class="marker" id="dMarker" style="left:${has?pct(avg):0}%;opacity:${has?1:0}"><b class="num">${has?avg:''}</b></div>
    </div></div>`;
}
const duel=oc=>duelHtml(oc.dc,oc.avg,oc.tier);
function setDuel(avg,dc){
  const n=$('#dAvg'),m=$('#dMarker'),d=document.querySelector('.duel');if(!n||!m||!d)return;
  const max=+d.dataset.max,lo=+(d.dataset.lo||0);
  if(avg==null){n.textContent='–';n.className='n num';m.style.opacity=0;document.querySelectorAll('.track .zone').forEach(z=>z.classList.remove('on'));return;}
  const tier=tierOf(avg,dc);
  n.textContent=avg;n.className='n num t-'+tier;m.style.opacity=1;m.style.left=clamp((avg-lo)/(max-lo)*100,0,100)+'%';m.querySelector('b').textContent=avg;
  document.querySelectorAll('.track .zone').forEach(z=>z.classList.toggle('on',z.dataset.k===tier));
}
function liveRolls(){
  const sc=SCENES[S.scene],o=sc.o[S.winner],rs=[];
  (S.players||[]).forEach(p=>{if(p.r!=null)rs.push({k:'p:'+(p.id||p.n+'|'+p.c)+':'+p.r+':'+(p.lk||0),n:p.n,c:p.c,r:p.r,st:p.st,cd:p.cd,lk:p.lk||0,hp:p.hp,max:p.max,t:p.t,crit:p.r===20||(p.sub==='shadow'&&p.r===19)});});
  (S.guild||[]).forEach((g,i)=>rs.push({k:'g:'+i,n:tf('guild'),c:null,r:g,crit:g===20}));
  (S.hire||[]).forEach((g,i)=>rs.push({k:'h:'+i,n:'Hireling',c:null,r:g,crit:g===20,t:g===1?0:g+HIRE_MOD+(g===20?5:0)}));
  rs.forEach(x=>x.tot=x.t!=null?x.t:rollTotal(x.r,x.c,o.tag));
  const avg=rs.length?Math.round(rs.reduce((a,x)=>a+x.tot,0)/rs.length*10)/10:null;
  return{rs,avg,dc:S.dc||sc.dc,tag:o.tag};
}
function dieHtml(x,tag,drop){
  const md=x.r===1?0:x.t!=null?x.t-x.r-(x.crit?5:0):x.c?modOf(x.c,tag):0;
  return `<div class="die3${drop?' drop':''}${x.crit?' crit':x.r===1?' fum':''}" data-k="${esc(x.k||'')}" style="--rot:${(Math.random()*36-18).toFixed(1)}deg">
    <div class="dface"><span class="num">${x.r}</span>${md?`<em>${sgn(md)}</em>`:''}</div><div class="dname">${x.c?cls(x.c).ic+' ':'🎲 '}${esc(x.n)}${x.lk?' 🍀':''}${x.st>=2?' 🔥':x.cd>=2?' 🧊':''}</div></div>`;
}
/* ---- guild roster on the vote screen: who has voted (never what), with hearts ---- */
const rosterCard=p=>`<div class="ros${p.voted?' done':''}${p.out?' frz':''}" data-id="${esc(p.id||p.n)}">${portrait(p.c,'pr',p.a)}<div class="rosb"><div class="rosn">${cls(p.c)?cls(p.c).ic+' ':''}${esc(p.n)}</div><div class="rosh">${p.out?'🧊 frozen spirit':hearts(p.hp,p.max,p.sh)}</div></div><div class="rosl">Lv ${p.lvl||1}${p.dia?`<span>💎${p.dia>1?p.dia:''}</span>`:''}</div><div class="rosv">${p.voted?'✓':'…'}</div></div>`;
const rosterHtml=()=>(S.players||[]).map(rosterCard).join('');
function updateRoster(){
  const g=$('#roster');if(!g)return;const ps=S.players||[];
  if(g.children.length!==ps.length||ps.some((p,i)=>g.children[i].dataset.id!==(p.id||p.n))){g.innerHTML=rosterHtml();return;}
  ps.forEach((p,i)=>{const c=g.children[i];if(c.classList.contains('done')!==!!p.voted){c.classList.toggle('done',!!p.voted);c.querySelector('.rosv').textContent=p.voted?'✓':'…';if(p.voted){c.classList.remove('pop');void c.offsetWidth;c.classList.add('pop');}}});
}
/* ---- the Frost King reacts to every result ---- */
function reactHtml(tier){
  const lines=REACT[tier]||REACT.partial,face=tier==='legendary'||tier==='success'?'fk-pleased':tier==='partial'?'fk-doubt':'fk-angry';
  let h=0;const k=String(S.runId)+'|'+S.scene;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;
  return `<div class="fkreact t-${tier}"><img class="por fkp" src="/img/${face}.png?v=${S&&S.iv||''}" alt="The Frost King" onerror="this.remove()"><div class="bubble"><span class="eyebrow">👑 The Frost King</span><p>“${esc(lines[h%lines.length])}”</p></div></div>`;
}
function updateVote(){
  const tl=S.tally||[0,0,0],tot=tl.reduce((a,b)=>a+b,0),max=Math.max(...tl);
  document.querySelectorAll('.vrow').forEach(r=>{const i=+r.dataset.i;
    r.querySelector('.vcnt').textContent=tl[i];
    r.querySelector('.vbar i').style.width=(tot?tl[i]/tot*100:0)+'%';
    r.classList.toggle('lead',tot>0&&tl[i]===max);});
  const ps=S.players||[],el=$('#vCount');if(el)el.textContent=ps.filter(p=>p.voted).length+' / '+ps.length;
  const ad=$('#allDone');if(ad)ad.hidden=!(ps.length&&ps.every(p=>p.voted));
  updateRoster();
}
function updateRoll(){
  const {rs,avg,dc,tag}=liveRolls();setDuel(avg,dc);
  const f=$('#diceField');
  if(f){const want=new Set(rs.map(x=>x.k));[...f.children].forEach(c=>{if(!want.has(c.dataset.k))c.remove();});
    const have=new Set([...f.children].map(c=>c.dataset.k));
    rs.forEach(x=>{if(have.has(x.k))return;f.insertAdjacentHTML('beforeend',dieHtml(x,tag,true));if(x.lk&&x.k!==lastLuckK){lastLuckK=x.k;music.sfx('sfx-luck');}});}
  const ps=(S.players||[]).filter(p=>!p.out),el=$('#rCount');if(el)el.textContent=ps.filter(p=>p.r!=null).length+' / '+ps.length;
  const ad=$('#allDone');if(ad)ad.hidden=!(ps.length&&ps.every(p=>p.rd));
  const fz=$('#spirits');if(fz)fz.innerHTML=spiritsHtml();
}
let lastLuckK='';
const spiritsHtml=()=>{const fz=(S.players||[]).filter(p=>p.out);return fz.length?`<div class="spirits"><span class="eyebrow">🧊 ${bki('spirits')}</span><div class="chips">${fz.map(p=>`<span class="chip frz"><span>${cls(p.c)?cls(p.c).ic:''}</span><span class="nm">${esc(p.n)}</span></span>`).join('')}</div><span class="muted">${bki('frozenVote')}</span></div>`:'';};
/* ---- frostbite saves on the TV: one ice card per hero at risk ---- */
let frostSeen=new Map(),frostSeenKey='';
function frostCard(e){
  const st=e.fell?'fell':e.hit?'hit':e.saved?'saved':e.wait?'wait':e.r!=null?'rolled':'pending';
  const msg={fell:'🧊 '+tf('frozenN'),hit:e.lost>0?`−${e.lost} ❤️${e.blk?' (💙 soaked 1)':''}`:'💙 the shield took it',saved:'✨ '+tf('savedN'),wait:'🍀 …',rolled:'…',pending:'❄️ needs '+e.need+'+'}[st];
  return `<div class="fc ${st}" data-id="${esc(e.id)}"><div class="fcp">${portrait(e.c,'pf',e.a)}</div><div class="fcb"><div class="fcn">${cls(e.c)?cls(e.c).ic+' ':''}${esc(e.n)}</div>
    <div class="fch">${e.out?'🧊':hearts(e.hp,e.max,e.sh)}</div><div class="fcs">${esc(msg)}${e.lk?` <span class="muted">🍀×${e.lk}</span>`:''}</div></div><div class="fcr num">${e.r!=null?e.r:'?'}</div></div>`;
}
function updateFrost(){
  const F=S.frost;if(!F)return;const grid=$('#frostGrid');if(!grid)return;
  const fk=S.runId+'|'+S.scene;const first=frostSeenKey!==fk;if(first){frostSeen=new Map();frostSeenKey=fk;}
  F.list.forEach(e=>{
    const sig=[e.r,e.done,e.wait,e.hit,e.fell,e.lk,e.hp,e.sh,e.out].join(',');const prev=frostSeen.get(e.id);
    let el=grid.querySelector(`[data-id="${CSS.escape(e.id)}"]`);
    if(!el){grid.insertAdjacentHTML('beforeend',frostCard(e));el=grid.lastElementChild;}
    else if(prev!==sig){el.outerHTML=frostCard(e);el=grid.querySelector(`[data-id="${CSS.escape(e.id)}"]`);if(el&&!first){el.classList.add('pop');}}
    if(!first&&prev!=null&&prev!==sig){
      const was=(prev||'').split(',');
      if(e.done&&was[1]!=='true')music.sfx(e.fell?'sfx-frozen':e.hit&&e.lost>0?'sfx-hit':'sfx-saved');
      else if(+e.lk>+(was[5]||0))music.sfx('sfx-luck');
    }else if(!first&&prev==null&&e.done)music.sfx(e.fell?'sfx-frozen':e.hit?'sfx-hit':'sfx-saved');
    frostSeen.set(e.id,sig);
  });
  const sv=F.list.filter(e=>e.saved).length,bt=F.list.filter(e=>e.hit&&!e.fell).length,fl=F.list.filter(e=>e.fell).length,dn=F.list.filter(e=>e.done).length;
  const c=$('#frostCount');if(c)c.innerHTML=`<span class="num">${dn} / ${F.list.length}</span>`;
  const sum=$('#frostSum');if(sum)sum.innerHTML=`<span class="delta up">✨ ${sv} ${bki('savedN')}</span><span class="delta down">❤️ ${bt} ${bki('bitN')}</span>${fl?`<span class="delta down frz">🧊 ${fl} ${bki('frozenN')}</span>`:''}`;
  const ad=$('#allDone');if(ad)ad.hidden=!F.all;
}
function updateRescue(){
  const R=S.rescue,RL=S.roll;if(!R||!RL)return;
  const avg=Math.round((RL.sum+R.pts)/RL.n*100)/100;
  setDuel(avg,RL.dc);
  const m=$('#dMarker');if(m){m.classList.remove('jit');void m.offsetWidth;m.classList.add('jit');}
  const need=$('#rNeed');if(need){need.innerHTML=R.need>0?`${bki('rescueNeed')}: <b class="num">${R.need}</b> ${R.need===1?'point':bki('rescuePts')}`:`<span class="t-success">${bki('rescued')}</span>`;}
  const pts=$('#rPts');if(pts)pts.textContent='+'+R.pts;
  const gv=$('#rGivers');if(gv)gv.innerHTML=(R.givers||[]).map(g=>`<span class="chip"><span>${cls(g.c)?cls(g.c).ic:''}</span><span class="nm">${esc(g.n)}</span><span class="r num">+${g.pts}</span></span>`).join('');
  const ps=S.players||[],ad=$('#allDone');if(ad)ad.hidden=!(ps.length&&ps.every(p=>p.done))||R.need===0;
}
/* drumroll between rolling and the result */
let lastPhaseKey='',drumKey='',drumUntil=0,drumTimer=null;
const drumming=()=>S&&S.phase==='result'&&drumKey===S.runId+'|'+S.scene&&Date.now()<drumUntil;
function startSpin(dc){
  clearInterval(drumTimer);
  drumTimer=setInterval(()=>{
    if(!drumming()){clearInterval(drumTimer);return;}
    const left=drumUntil-Date.now();
    const spread=left>900?9:left>400?5:2;
    const target=S.outcome.avg;
    const v=Math.round(clamp(target+(Math.random()*2-1)*spread,1,28)*10)/10;
    setDuel(v,dc);
  },90);
}
// Grow rule-card text until the fullest card is filled (works with whatever font the TV renders).
// Measured with animations paused so the flip-in can't skew the numbers; the flip then replays at the final size.
let rulesAt=0;
function fitRules(first){const pg=document.querySelector('.rulespage');if(!pg)return;if(first)rulesAt=Date.now();
  const st=$('#hostStage');const pause=Date.now()-rulesAt<2600;if(pause)st.classList.add('nofx');
  const cards=[...pg.querySelectorAll('.rcard2')];const de=document.documentElement;
  const over=()=>cards.some(c=>c.scrollHeight>c.clientHeight)||de.scrollHeight>de.clientHeight;
  let lo=0.7,hi=2;
  for(let i=0;i<12;i++){const m=(lo+hi)/2;pg.style.setProperty('--rk',m.toFixed(3));if(over())hi=m;else lo=m;}
  pg.style.setProperty('--rk',(lo-0.005).toFixed(3));if(pause){void st.offsetWidth;st.classList.remove('nofx');}}
addEventListener('resize',()=>{if(S&&S.phase==='rules')setTimeout(fitRules,50);});
if(document.fonts)document.fonts.ready.then(()=>{if(S&&S.phase==='rules')fitRules();});

/* ---------------- music (TV only): a looping bed per phase/scene + stingers on results ---------------- */
const music=(()=>{
  let vol=+ls.get('vf_vol',0.6),muted=!!ls.get('vf_mute',false),unlocked=false,cur=null,curName='',duck=1,lastPhase='',lastSting='';
  const src=n=>'/audio/'+n+'.mp3?v='+((S&&S.iv)||'');
  const target=()=>muted?0:vol*duck;
  const fades=new Map(),pool=new Map();
  function fade(a,to,ms,done){clearInterval(fades.get(a));const from=a.volume,t0=Date.now();
    const id=setInterval(()=>{const k=Math.min(1,(Date.now()-t0)/ms);try{a.volume=Math.max(0,Math.min(1,from+(to-from)*k));}catch(e){}
      if(k>=1){clearInterval(id);fades.delete(a);done&&done();}},40);fades.set(a,id);}
  function start(a){a.play().then(()=>fade(a,target(),1500)).catch(()=>{});}
  function bed(name,loop){
    if(name===curName)return;curName=name;
    const old=cur;if(old)fade(old,0,1200,()=>old.pause());
    if(!name){cur=null;return;}
    // keep the current scene's bed so it resumes where it was after a rescue; drop older ones
    for(const [k,el] of pool)if(k!==name&&el!==old){el.pause();el.src='';pool.delete(k);}
    let a=pool.get(name);if(!a){a=new Audio(src(name));a.preload='auto';pool.set(name,a);}
    a.loop=loop;clearInterval(fades.get(a));a.volume=0;cur=a;if(unlocked)start(a);
  }
  function sting(name,delay){setTimeout(()=>{if(!unlocked||muted)return;const a=new Audio(src(name));a.volume=Math.min(1,vol*1.15);
    duck=0.2;if(cur)fade(cur,target(),250);
    const back=()=>{duck=1;if(cur)fade(cur,target(),1800);};a.onended=back;a.onerror=back;a.play().catch(back);},delay||0);}
  function sync(){if(!S)return;const p=S.phase;let n='';
    if(p==='lobby'||p==='rules')n='lobby';
    else if(p==='intro'||p==='vote'||p==='roll'||p==='result')n=SCENES[S.scene].id;
    else if(p==='rescue')n='rescue';
    else if(p==='frost')n='frost';
    else if(p==='ending')n=S.ending?'end-'+S.ending.id:'';
    else if(p==='awards'||p==='story')n='awards';
    // result stinger only on a live transition (not when the TV page is reloaded mid-result)
    if(p==='result'&&S.outcome){const k=S.runId+'|'+S.scene;if(lastSting!==k){lastSting=k;if(lastPhase==='roll'||lastPhase==='rescue')sting('st-'+S.outcome.tier,700);}}
    bed(n,p!=='ending');lastPhase=p;
  }
  const unlock=()=>{if(unlocked)return;unlocked=true;if(cur)start(cur);};
  addEventListener('pointerdown',unlock,true);addEventListener('keydown',unlock,true);
  function sfx(name){if(!unlocked||muted)return;try{const a=new Audio(src(name));a.volume=Math.min(1,vol*1.2);a.play().catch(()=>{});}catch(e){}}
  return{sync,sfx,sting,
    get muted(){return muted},get vol(){return vol},
    setVol(v){vol=Math.max(0,Math.min(1,+v||0));ls.set('vf_vol',vol);if(cur){clearInterval(fades.get(cur));cur.volume=target();}},
    toggle(){muted=!muted;ls.set('vf_mute',muted);if(cur){clearInterval(fades.get(cur));cur.volume=target();}return muted;}};
})();
/* ---- TV event feed: toasts for diamonds, thaws, level-ups, purchases; a big banner for legendary boosts ---- */
let feedSeen=-1;
function feedBox(){let b=$('#toasts');if(!b){b=document.createElement('div');b.id='toasts';b.setAttribute('aria-live','polite');$('#host').appendChild(b);}return b;}
function toast(html,cls,ms){const b=feedBox();const el=document.createElement('div');el.className='toast '+(cls||'');el.innerHTML=html;b.appendChild(el);
  while(b.children.length>5)b.firstElementChild.remove();setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),600);},ms||5200);}
const names=ws=>{const n=ws.map(w=>w.n);return n.length>6?esc(n.slice(0,6).join(', '))+` and ${n.length-6} more`:esc(n.join(', '));};
function legendBanner(e){
  const lg=legOf(e.lid)||{en:'Legendary boost',d:''};let o=$('#legend');if(o)o.remove();
  o=document.createElement('div');o.id='legend';o.className='legend';
  o.innerHTML=`<div class="legin">${ico('leg-'+e.c,'legic')}<div class="legtx"><div class="eyebrow">⚡ Legendary! Level 7</div><h2>${esc(e.n)} unleashes the ${esc(lg.en)}</h2><p>${esc(lg.d)}</p></div>${portrait(e.c,'legpor',e.a)}</div>`;
  $('#host').appendChild(o);music.sting('sfx-legend',0);setTimeout(()=>{o.classList.add('out');setTimeout(()=>o.remove(),800);},8000);
}
function processFeed(){
  if(!S||!S.feed)return;const fd=S.feed.filter(e=>typeof e.id==='number'),max=fd.length?fd[fd.length-1].id:0;
  if(feedSeen<0||max<feedSeen){feedSeen=max;return;} // first load or a server restart: don't replay old news
  const now=Date.now();let lvlSound=false;
  for(const e of fd){if(e.id<=feedSeen)continue;feedSeen=e.id;
    switch(e.t){
      case 'dia':toast(`${ico('ui-diamond')}<div><b>Diamond found!</b><span>${esc(e.n)} rolled a critical ${e.r} and pocketed a diamond 💎</span></div>`,'dia',6500);setTimeout(()=>music.sfx('sfx-diamond'),2400);break;
      case 'rev':toast(`${ico('ui-revive')}<div><b>Thawed!</b><span>${esc(e.n)} used a diamond to thaw ${esc(e.m)}!</span></div>`,'rev',7000);music.sfx('sfx-revive');break;
      case 'lvl':{const why={2:'+1 ❤️ healed',3:'Choose your subclass on your phone!',4:'+1 ❤️ healed',5:'Choose a feat on your phone!',6:'+1 ❤️ healed',7:'The top of the mountain!'}[e.L]||'';
        toast(`${ico('ui-levelup')}<div><b>Level ${e.L}!</b><span>${names(e.who)}</span><small>${why}</small></div>`,'lvl',e.L===3||e.L===5?7500:5500);lvlSound=true;break;}
      case 'sub':{const o=subOf(e.c,e.sid);if(o)toast(`${ico('sub-'+o.id)}<div><b>${esc(e.n)}: ${esc(o.en)}</b><small>${esc(o.d)}</small></div>`,'sub',5500);break;}
      case 'feat':{const o=featOf(e.sid);if(o)toast(`${ico('feat-'+o.id)}<div><b>${esc(e.n)}: ${esc(o.en)}</b><small>${esc(o.d)}</small></div>`,'sub',5000);break;}
      case 'buy':{const it=itemOf(e.item);if(it)toast(`${ico('item-'+it.id)}<div><span>${esc(e.n)} bought</span><b>${esc(it.en)}</b></div>`,'buy',3200);break;}
      case 'leg':if(e.late)toast(`${ico('ui-levelup')}<div><b>${esc(e.n)} reached level 7!</b><small>Too late for a legendary boost, but a legend all the same.</small></div>`,'lvl',7000);
        else if(now-e.at<30000)legendBanner(e);break;
    }}
  if(lvlSound)setTimeout(()=>music.sfx('sfx-levelup'),1200);
}
function renderHost(){
  $('#host').hidden=false;
  if(badKey||!hostKey){$('#hostBand').innerHTML='';$('#dmBar').innerHTML='';$('#hostStage').innerHTML=`<div class="err">${esc(tf('hostKeyBad'))}<br>${esc(te('hostKeyBad'))}</div>`;return;}
  if(!S){$('#hostBand').innerHTML=`<div class="brand"><h1>${esc(tf('title'))}</h1><div class="sub">VILPE USA · A Yuletide adventure</div></div>`;$('#hostStage').innerHTML=`<div class="muted">${bki('waking')}</div>`;renderDm();return;}
  setHeat(S.res.m);music.sync();processFeed();
  const r=S.res;
  $('#hostBand').innerHTML=`<div class="brand"><h1>${esc(tf('title'))}</h1><div class="sub">VILPE USA · A Yuletide adventure</div></div>
   <div class="score">
    <div class="meter treas"><span class="lbl">The guild's treasury</span><span class="val num tri"><span title="Gold" style="color:var(--gold)">🪙 ${fmtFi(r.g)}</span><span title="Inspiration" style="color:#c9b8ff">✨ ${fmtFi(r.i||0)}</span><span title="XP" style="color:#ffe48a">⭐ ${fmtFi(r.x||0)}</span></span></div>
    <div class="meter"><span class="lbl">❤️ ${bki('standing')}</span><span class="val num" style="color:#ff8a9a">${(S.players||[]).filter(p=>!p.out).length} <small class="muted" style="font-size:1rem">/ ${(S.players||[]).length}</small></span></div>
    <div class="meter"><span class="lbl">${bki('vents')}</span><span class="val num">${fmtFi(r.v)} <small class="muted" style="font-size:1rem">/ 10,000</small></span><div class="bar"><i style="width:${clamp(r.v/100,0,100)}%"></i></div></div>
    <div class="meter"><span class="lbl">${bki('mood')}</span><span class="val mval">${BI(tf(moodKey(r.m)),te(moodKey(r.m)))}</span><div class="bar mood"><i style="width:${r.m}%"></i></div></div>
   </div>`;
  const sc=SCENES[S.scene],ps=S.players||[],drum=drumming();
  const head=`<div class="scene-no">${BI(tf('scene')+' '+(S.scene+1),te('scene')+' '+(S.scene+1))}</div><h2 class="stitle">${BS(sc.fi.t,sc.en.t)}</h2>`;
  const chosen=()=>{const o=sc.o[S.winner];return `<div class="hopt win"><div class="top"><span class="ttl">${esc(tf('chosen'))}: ${BS(o.fi.t,o.en.t,'sm')}</span></div>
        <div class="chips"><span class="pill">${tagBi(o.tag)}</span>${modChips(o.tag)}</div></div>`;};
  const stage=$('#hostStage');
  const sig=[S.runId,S.phase,S.scene,S.winner,drum?'drum':''].join('|');
  const live={vote:updateVote,roll:updateRoll,rescue:updateRescue,frost:updateFrost}[S.phase];
  if((live||drum||['awards','story','rules','result','intro','ending'].includes(S.phase))&&stage.dataset.sig===sig){if(live)live();renderDm();return;}
  if(S.phase==='awards')awardsRecv=Date.now();
  let h='';
  switch(S.phase){
    case 'lobby':
      h=`<div class="lobby3"><div style="display:grid;gap:10px;justify-items:start">
        <div class="qr">${qrData?`<img src="${qrData}" alt="QR code">`:''}</div>
        <b class="callout" style="font-size:1.6rem">${bks('scanJoin')}</b><span class="muted">${bki('joinUrl')}</span><span class="joinurl">${esc(location.host)}</span>
        <div class="howto"><div class="eyebrow">How a scene works</div><ol>
          <li><span>🛒</span><span>The DM tells the story. Shop in the <b>Yule Market</b> on your phone.</span></li>
          <li><span>🗳️</span><span><b>Vote</b> for the guild's plan. Your best skills help most.</span></li>
          <li><span>🎲</span><span><b>Roll</b> your d20. The guild's average decides the outcome.</span></li>
          <li><span>✨</span><span>Fell short? <b>Rescue</b> it with your inspiration.</span></li>
          <li><span>❄️</span><span>Rough roll? Resist the <b>frost</b> or lose a ❤️.</span></li>
          <li><span>⭐</span><span>Earn <b>XP</b> and level up. A natural 20 gives a 💎 that thaws a frozen friend.</span></li>
        </ol></div></div>
        <div style="display:grid;gap:16px;min-width:0;align-content:start"><div class="eyebrow">VILPE USA · Yuletide</div>
        <div class="narr lobbytxt">${esc(tf('prologue'))}</div>
        <div class="eyebrow">${bki('heroes')} · <span class="num">${ps.length}</span></div>
        <div class="chips">${ps.length?ps.map(p=>`<span class="chip"><span>${cls(p.c).ic}</span><span class="nm">${esc(p.n)}</span><span class="hsm">${hearts(p.hp,p.max)}</span></span>`).join(''):`<span class="muted">${bki('noHeroes')}</span>`}</div></div>
        ${art('lobby','sq')}</div>`;
      break;
    case 'rules':
      h=`<div class="rulespage"><div class="rbanner"><div class="eyebrow">${BI('Ennen kuin seikkailu alkaa','Before the adventure begins')}</div><h2 class="stitle">${BS(RULES.title.fi,RULES.title.en)}</h2></div>
        <div class="rgrid">${RULES.cards.map((c,i)=>`<div class="rcard2" style="--d:${(0.3+i*0.25).toFixed(2)}s"><div class="rch"><span class="ric">${c.ic}</span><span class="rct">${esc(c.en.t)}</span></div>
          <p class="rfi">${esc(c.en.p)}</p></div>`).join('')}</div>
        <div class="rstake">${esc(RULES.stake.en)}</div></div>`;break;
    case 'intro':
      h=`<div class="intro3"><div class="ihead">${head}<div class="marketon">${ico('ui-store')} The Yule Market is open on your phones${S.eagle?` · 🦅 Eagle's Eye: +1 on every roll`:''}${S.wish?` · 🌠 A Wish waits for the next roll`:''}</div>${barHtml()}</div>${twoCol(sc.fi.n,sc.en.n)}${art(sc.id,'sq3')}</div>`;break;
    case 'vote':
      h=`<div class="stage"><div class="left">${head}<div class="callout">${bks('voteOnPhones')}</div>
        <div class="bigcount"><span class="num" id="vCount"></span> <span>${bki('votesCast')}</span> <span class="timer js-timer"></span></div><div class="alldone" id="allDone" hidden>${bks('allVoted')}</div>
        <div class="roster"><div class="eyebrow">⚔️ The guild <span class="muted">· ✓ = voted, choices stay secret</span></div><div class="rosgrid" id="roster">${rosterHtml()}</div></div></div>
        <div class="right vrace">${art(sc.id,'small')}${sc.o.map((o,i)=>`<div class="vrow vrow-l" data-i="${i}"><span class="vletter">${String.fromCharCode(65+i)}</span>
          <div class="vmid"><span class="vttl">${BS(o.fi.t,o.en.t)}</span><div class="vbar"><i style="width:0%"></i></div></div><span class="vcnt num">0</span></div>`).join('')}</div></div>`;break;
    case 'roll':
      h=`<div class="stage"><div class="left">${head}${chosen()}
        ${S.tie?`<div class="muted">${bki('tieBreak')}</div>`:''}
        <div class="callout">${bks('rollOnPhones')}</div>
        <div class="bigcount"><span class="num" id="rCount"></span> <span>${bki('rolledN')}</span> <span class="timer js-timer"></span></div><div class="alldone" id="allDone" hidden>${bks('allRolled')}</div><div id="spirits">${spiritsHtml()}</div></div>
        <div class="right">${duelHtml(S.dc||sc.dc,null,null)}${barHtml()}${(S.hire||[]).length?`<div class="muted hirenote">🎲 A small guild: ${S.hire.length} hireling${S.hire.length>1?'s':''} roll${S.hire.length>1?'':'s'} with you (d20 +${HIRE_MOD})</div>`:''}<div class="dicefield" id="diceField"></div></div></div>`;break;
    case 'rescue':{
      const RL=S.roll,R=S.rescue;
      h=`<div class="stage rescue"><div class="left">${head}
        <div class="callout rtitle">${bks('rescueTitle')}</div>
        <div class="rsub">${bks('rescueSub')}</div>
        <div class="rtarget">${bki('rescueTo')}: <b class="t-${R.target}">${BI(tf('tl_'+R.target),te('tl_'+R.target))}</b></div>
        <div class="rneed" id="rNeed"></div>
        <div class="bigcount"><span class="num rpts" id="rPts">+0</span> <span>${bki('rescuePts')}</span> <span class="timer js-timer"></span></div>
        <div class="rhelp">${bki('rescueHelp')}</div>
        <div class="alldone" id="allDone" hidden>${bks('allGave')}</div></div>
        <div class="right"><div class="zoomwrap">${duelHtml(RL.dc,RL.avg,RL.tier0)}</div><div class="chips" id="rGivers"></div></div></div>`;break;}
    case 'result':{
      const o=sc.o[S.winner],oc=S.outcome,tag=o.tag;
      if(drum){
        h=`<div class="stage"><div class="left">${head}${chosen()}</div><div class="right">${duelHtml(oc.dc,null,null)}</div></div>`;break;
      }
      const fail=oc.tier==='fail'||oc.tier==='severe';
      const risk=new Set(S.frost&&!S.frost.started?S.frost.list.map(e=>e.n):[]);
      const chips=(S.lastRolls||[]).map(x=>`<span class="chip ${x.r===20?'c20':x.r===1?'c1':''}${risk.has(x.n)?' atrisk':''}"><span>${x.c?cls(x.c).ic:'🎲'}</span><span class="nm">${esc(x.n||tf('guild'))}</span><span class="r num">${x.tot}</span>${risk.has(x.n)?'<span>❄️</span>':''}</span>`).join('');
      const fw=S.frost&&!S.frost.started&&S.frost.list.length?`<div class="frostwarn">❄️ <b>${S.frost.list.length}</b> ${S.frost.list.length===1?'hero':'heroes'} must resist the frost: <b>${S.frost.need}+</b> for those who missed the difficulty${S.frost.needA?`, <b>${S.frost.needA}+</b> for the rest`:''} (gear helps)!</div>`:'';
      h=`<div class="stage"><div class="left">${head}<div class="tier pop t-${oc.tier}">${BS(tf('tier_'+oc.tier),te('tier_'+oc.tier))}</div>${oc.rescued?`<div class="rescuedbadge">🛟 ${bki('rescuedNote')} +${oc.pts} · ${esc(String(oc.avg0))} → ${esc(String(oc.avg))}</div>`:''}${oc.tier==='severe'?`<div class="pnote">${bks('severeNote')}</div>`:oc.tier==='partial'?`<div class="pnote">${bks('partialNote')}</div>`:''}
        ${oc.wished?`<div class="rescuedbadge">🌠 A Wish raised the result one level</div>`:''}
        ${oc.celeb?`<div class="rescuedbadge">🎉 The guild celebrates: everyone standing heals 1 ❤️</div>`:''}
        ${twoCol(fail?o.fi.l:o.fi.w,fail?o.en.l:o.en.w,'res')}<div class="bigdeltas">${deltaBi(oc.delta,oc.share)}${oc.xp?`<div class="deltas"><span class="delta xp">+${oc.xp} ⭐ XP for everyone</span>${(oc.dias||[]).map(n=>`<span class="delta dia">💎 ${esc(n)}</span>`).join('')}</div>`:''}</div>${fw}${reactHtml(oc.tier)}</div>
        <div class="right">${duel(oc)}
        <div class="feats">${oc.best?`<div class="feat hero-feat"><span class="eyebrow">${bki('sceneHero')}</span><span class="fw">${esc(oc.best.n)}</span><span class="fs num">${oc.best.t}</span></div>`:''}
        ${oc.crit.length?`<div class="feat"><span class="eyebrow">${bki('crits')}</span><div class="chips">${oc.crit.map(n=>`<span class="chip c20">${esc(n)}</span>`).join('')}</div></div>`:''}
        ${oc.fum.length?`<div class="feat"><span class="eyebrow">${bki('fumbles')}</span><div class="chips">${oc.fum.map(n=>`<span class="chip c1">${esc(n)}</span>`).join('')}</div></div>`:''}</div>
        <div class="chips">${chips}</div></div></div>`;break;}
    case 'frost':{
      const F=S.frost||{list:[],need:0};
      h=`<div class="stage frost"><div class="left">${head}<div class="callout ftitle">❄️ ${esc(tf('frostTitle'))}</div><div class="rsub">${bks('frostSub')}</div>
        ${F.tier==='severe'?`<div class="pnote">${bks('frostSevere')}</div>`:''}
        <div class="fneed">Missed the difficulty: roll ${F.need}+${F.needA?` · beat it: ${F.needA}+`:''}</div><div class="muted">Rings, auras and other gear lower each hero's own target. A miss costs 1 ❤️ (2 on a natural 1).</div>
        <div class="bigcount"><span id="frostCount"></span> <span>${bki('savesRolled')}</span> <span class="timer js-timer"></span></div>
        <div class="deltas" id="frostSum"></div><div class="alldone" id="allDone" hidden>${bks('frostAll')}</div></div>
        <div class="right"><div class="frostgrid" id="frostGrid"></div></div></div>`;break;}
    case 'ending':{
      const e=ENDINGS[S.ending.id];
      h=`<div class="intro3 ending"><div class="ihead"><div class="eyebrow">${bki('theEnd')}</div>
        <h2 class="stitle" style="color:var(--gold)">${BS(e.fi.t,e.en.t)}</h2>
        <div class="deltas"><span class="delta ${S.ending.v>=10000?'up':'down'}">${fmtFi(S.res.v)} / 10 000 ${BI('tuuletinta','vents')}</span><span class="delta">${bki('mood')}: ${BI(tf(moodKey(S.res.m)),te(moodKey(S.res.m)))}</span></div></div>
        ${twoCol(e.fi.n,e.en.n,'end')}${artAnim('ending-'+S.ending.id,'sq3')}</div>`;break;}
    case 'story':{
      const log=S.log||[],e=ENDINGS[S.ending.id],mvp=((S.awards||[]).find(a=>a.k==='mvp'))||null;
      const c20=log.reduce((a,x)=>a+(x.crit||[]).length,0),resc=log.filter(x=>x.rescued).length;
      const card=(x,i)=>{const sc=SCENES[x.s],o=sc.o[x.w];return `<div class="schap" style="--d:${(0.4+i*0.35).toFixed(2)}s">
        ${art(SCENES[x.s].id,'sthumb')}
        <div class="sctx"><span class="eyebrow">${BI(tf('scene')+' '+(x.s+1),te('scene')+' '+(x.s+1))}</span>
          <b class="sct">${esc(sc.en.t)}</b>
          <span class="scp">»${esc(o.fi.t)}«</span>
          <span class="scb"><span class="tierb sm t-${x.tier}">${esc(tf('tl_'+x.tier))}</span>${x.hero?`<span class="chip c20">⭐ <span class="nm">${esc(x.hero.n)}</span><span class="r num">${x.hero.t}</span></span>`:''}${x.rescued?`<span class="chip">🛟 +${x.pts}</span>`:''}${(x.crit||[]).length?`<span class="chip">🎲20 ×${x.crit.length}</span>`:''}${(x.fell||[]).length?`<span class="chip frz">🧊 ${esc(x.fell.join(', '))}</span>`:(x.bit||[]).length?`<span class="chip">❄️ ×${x.bit.length}</span>`:''}${(x.rev||[]).length?`<span class="chip">💎 ×${x.rev.length}</span>`:''}${(x.leg||[]).map(l=>`<span class="chip c20">⚡ ${esc(l.n)}</span>`).join('')}</span></div></div>`;};
      const fi=STORYFIN.fi,en=STORYFIN.en;
      h=`<div class="storypage"><div class="sbanner">${art('ending-'+S.ending.id,'sendimg')}
          <div class="sbtx"><span class="eyebrow">${BI('Killan tarina','The Tale of the Guild')}</span>
          <h2 class="stitle" style="color:var(--gold)">${BS(e.fi.t,e.en.t)}</h2>
          <div class="sbadges">${mvp?`<span class="chip c20">👑 ${cls(mvp.c)?cls(mvp.c).ic+' ':''}<span class="nm">${esc(mvp.n)}</span></span>`:''}<span class="chip">🧑‍🤝‍🧑 ${(S.stats||[]).length}</span><span class="chip">🎲20 ×${c20}</span><span class="chip">🛟 ×${resc}</span></div>
          <p class="sfin">${esc(en)}</p></div></div>
        <div class="sgrid">${log.map(card).join('')}</div></div>`;
      break;}
    case 'awards':{
      const e=ENDINGS[S.ending.id],aws=S.awards||[],st=S.stats||[];
      const revealMs=S.reveal||1,elapsed=(revealMs-(+S.left||0))/1000+(Date.now()-awardsRecv)/1000;
      const step=1.5,regs=aws.filter(a=>a.k!=='mvp'),mvp=aws.find(a=>a.k==='mvp');
      const dl=i=>(1.2+i*step-elapsed).toFixed(2);
      const mvpAt=1.2+regs.length*step+2.6;
      const card=(a,i)=>`<div class="awc" style="--d:${dl(i)}s"><div class="qm" aria-hidden="true">?</div><div class="front">
        <div class="awic">${AWI[a.k]||'🏅'}</div><div class="awtx"><span class="t">${bki('aw_'+a.k)}</span><span class="w">${a.c&&cls(a.c)?cls(a.c).ic+' ':''}${esc(a.n)}</span><span class="ax">${awVal(a)}</span></div></div></div>`;
      const max=Math.max(1,...st.map(p=>p.pts));
      h=`<div class="awstage"><div class="awleft"><div class="awhead"><div class="eyebrow">${BI(e.fi.t,e.en.t)}</div><h2 class="stitle awtitle">${bks('awards')}</h2></div>
        <div class="awgrid">${regs.map((a,i)=>{const r=regs.length%3,last=regs.length-r;const span=i>=last&&r?(r===1?6:3):2;return card(a,i).replace('<div class="awc"',`<div class="awc" data-span="${span}"`).replace('style="--d:',`style="grid-column:span ${span};--d:`);}).join('')}</div>
        ${mvp?`<div class="mvpb" style="--d0:${(mvpAt-2.6-elapsed).toFixed(2)}s;--d:${(mvpAt-elapsed).toFixed(2)}s"><div class="mvpq">👑 ${bks('mvpSuspense')}</div>
          <div class="mvpf"><span class="mvpcrown">👑</span><div class="awtx"><span class="t">${bki('aw_mvp')}</span><span class="w">${mvp.c&&cls(mvp.c)?cls(mvp.c).ic+' ':''}${esc(mvp.n)}</span><span class="ax">${awVal(mvp)}</span></div></div></div>`:''}</div>
        <aside class="awstats"><div class="eyebrow">${bki('statsTitle')}</div>
          <div class="strow sthead"><span>#</span><span></span><span>🎯</span><span>🎲</span><span>⭐</span><span>❤️</span><span>🔥</span></div>
          <div class="strows">${st.map((p,i)=>`<div class="strow" style="--w:${Math.round(p.pts/max*100)}%"><span class="num">${i+1}</span><span class="sn">${cls(p.c)?cls(p.c).ic:''} ${esc(p.n)}</span><span class="num stp">${p.pts}</span><span class="num">${p.avg}</span><span class="num">${p.lvl}</span><span class="num">${p.out?'🧊':p.hp+'/'+p.max}</span><span class="num">${p.st}</span></div>`).join('')}</div>
          <div class="stlegend">🎯 points · 🎲 avg d20 · ⭐ level · ❤️ hit points left · 🔥 best streak</div>
        </aside></div>`;break;}
  }
  const fadeSig=S.phase+S.scene+(drum?'d':'');
  if(stage.dataset.fade!==fadeSig){stage.classList.remove('fade-in');void stage.offsetWidth;stage.classList.add('fade-in');}
  stage.dataset.fade=fadeSig;stage.dataset.sig=sig;
  stage.innerHTML=h;
  startAnims(stage);
  if(live)live();
  renderDm();
  if(S.phase==='rules')fitRules(true);
}
const storyInfo=()=>({seed:S.runId,players:(S.stats||[]).length,ending:S.ending&&S.ending.id,vents:S.res.v,mood:S.res.m,mvp:((S.awards||[]).find(a=>a.k==='mvp')||{}).n});
const STORY_PRO=9,STORY_CH=14;
function storySlide(n){const el=(S.storyMs||0)/1000+(Date.now()-storyRecv)/1000;const auto=el<STORY_PRO?0:1+Math.floor((el-STORY_PRO)/STORY_CH);return clamp(auto+storyOff,0,n-1);}
const STORYFIN={fi:'It was never about the destination. It was about the journey, and the stories that will still be told next Yule.',en:'It was never about the destination. It was about the journey, and the stories that will still be told next Yule.'};
const AWI={snack:'⛄',fumble:'🤦',cold:'🧊',rebel:'🏴',gen:'🛟',insp:'✨',rich:'🪙',streak:'🔥',luck:'🍀',tough:'🧣',mvp:'👑',shop:'🛒',angel:'💎',phoenix:'🌅',sage:'⭐'};
let awardsRecv=Date.now();
function awVal(a){const x=a.x;switch(a.k){
  case 'mvp':case 'snack':return `${x} ${BI(tf('av_pts'),te('av_pts'))}`;
  case 'fumble':return `${x} × ${BI(tf('av_n1'),te('av_n1'))}`;
  case 'luck':return a.hi?`${BI(tf('av_hi'),te('av_hi'))}: ${x}`:`${x} × ${BI(tf('av_n20'),te('av_n20'))}`;
  case 'cold':return `${x} ${BI(tf('av_cd'),te('av_cd'))}`;
  case 'streak':return `${x} ${BI(tf('av_st'),te('av_st'))}`;
  case 'rebel':return `${x} ${BI(tf('av_rb'),te('av_rb'))}`;
  case 'gen':return `${x} ${BI(tf('av_gv'),te('av_gv'))}`;
  case 'tough':return `${x} ${BI(tf('av_sv'),te('av_sv'))}`;
  case 'rich':return `${x} 🪙`;case 'insp':return `${x} ✨`;
  case 'shop':return `${x} ${BI(tf('av_sp'),te('av_sp'))}`;case 'angel':return `${x} ${BI(tf('av_rv'),te('av_rv'))}`;
  case 'phoenix':return `${BI(tf('av_rd'),te('av_rd'))}: ${x}`;case 'sage':return `${BI(tf('av_lvl'),te('av_lvl'))} ${x}`;}return '';}
let dmSig='';
function renderDm(){
  const bar=$('#dmBar');if(!S){dmSig='';bar.innerHTML=`<span class="tag">DM</span><span class="conn off">● ${esc(tf('reconnecting'))}</span>`;return;}
  const connTxt=`● ${connected?tf('live'):tf('reconnecting')} · ${(S.players||[]).length} ${tf('onlineN')}`;
  const sig=[S.runId,S.phase,S.scene,armReset?1:0,drumming()?1:0,S.frost?(S.frost.all?1:0)+':'+(S.frost.started?1:0)+':'+S.frost.list.length:'-'].join('|');
  if(sig===dmSig){const c=$('#dmConn');if(c){c.className='conn '+(connected?'on':'off');c.textContent=connTxt;}return;}
  dmSig=sig;
  const nx=S.scene<SCENES.length-1?'next':'finale';
  const labels={lobby:'showRules',rules:'begin',intro:'openVote',vote:'closeVote',roll:'reveal',rescue:'endRescue',result:S.frost&&!S.frost.started&&S.frost.list.length?'toFrost':nx,frost:S.frost&&!S.frost.all?'settleFrost':nx,ending:'showAwards',awards:'showStory',story:'newGame'};
  let mid='';
  if(false){}
  else if(S.phase==='roll')mid=`<button class="btn ghost small" id="dmGuild" type="button">🎲 ${esc(tf('guildDie'))}</button>`;
  bar.innerHTML=`<span class="tag">DM</span><span id="dmConn" class="conn ${connected?'on':'off'}">${esc(connTxt)}</span>${mid}<span class="grow"></span>
    <span class="dmmusic"><button class="btn ghost small" id="dmMute" type="button" title="Music">${music.muted?'🔇':'🔊'}</button><input id="dmVol" type="range" min="0" max="1" step="0.05" value="${music.vol}" aria-label="Volume"></span>
    <button class="btn ghost small" id="dmFs" type="button">${esc(tf('fullscreen'))}</button>
    ${S.phase!=='lobby'&&S.phase!=='awards'&&S.phase!=='story'?`<button class="btn ghost small" id="dmReset" type="button">${esc(armReset?tf('sure'):tf('newGame'))}</button>`:''}
    <button class="btn" id="dmNext" type="button"${drumming()?' disabled':''}>${esc(tf(labels[S.phase]))}</button>`;
  $('#dmNext').onclick=async e=>{const btn=e.currentTarget;btn.disabled=true;armReset=false;const r=await host('next',{from:S.runId+'|'+S.scene+'|'+S.phase});if(!r||!r.ok){btn.disabled=false;}setTimeout(()=>{if(btn.isConnected&&btn.disabled&&!drumming()){btn.disabled=false;}},3000);};
  $('#dmFs').onclick=()=>{try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p&&p.catch&&p.catch(()=>{});}catch(e){}};
  const rs=$('#dmReset');if(rs)rs.onclick=()=>{if(armReset){armReset=false;dmSig='';host('reset');}else{armReset=true;renderDm();setTimeout(()=>{if(armReset){armReset=false;renderDm();}},4000);}};
  const gd=$('#dmGuild');if(gd)gd.onclick=()=>host('guild');
  $('#dmMute').onclick=e=>{e.currentTarget.textContent=music.toggle()?'🔇':'🔊';};
  $('#dmVol').oninput=e=>music.setVol(e.target.value);
}


/* ---------------- atmosphere: snowfall that turns into a blizzard as the Frost King's mood drops ---------------- */
let heat=0.5,heatShown=0.5,emberCv=null,emberCtx=null,flakes=[];
function setHeat(m){heat=Math.pow(clamp((100-m)/100,0,1),1.1);}
function initEmbers(){
  emberCv=document.createElement('canvas');emberCv.id='embers';emberCv.setAttribute('aria-hidden','true');
  const g1=document.createElement('div');g1.className='glow glow-top';const g2=document.createElement('div');g2.className='glow glow-floor';
  document.body.prepend(g2);document.body.prepend(g1);document.body.prepend(emberCv);
  emberCtx=emberCv.getContext('2d');
  const size=()=>{const d=Math.min(2,window.devicePixelRatio||1);emberCv.width=innerWidth*d;emberCv.height=innerHeight*d;emberCv.style.width=innerWidth+'px';emberCv.style.height=innerHeight+'px';emberCtx.setTransform(d,0,0,d,0,0);};
  size();addEventListener('resize',size);
  const spawn=anyY=>({x:Math.random()*(innerWidth+200)-100,y:anyY?Math.random()*innerHeight:-10,r:0.8+Math.random()*2.6,vy:0.35+Math.random()*0.9,ph:Math.random()*6.28,sw:0.3+Math.random()*0.8});
  let last=performance.now();
  const tick=now=>{
    const dt=Math.min(50,now-last)/16.7;last=now;
    heatShown+=(heat-heatShown)*0.02*dt;const hs=heatShown;
    document.documentElement.style.setProperty('--heat',hs.toFixed(3));
    const target=Math.round((reduceMotion?0.3:1)*(40+260*hs));
    const prime=flakes.length===0;
    while(flakes.length<target)flakes.push(spawn(prime));
    if(flakes.length>target)flakes.length=Math.max(target,flakes.length-2);
    const c=emberCtx;c.clearRect(0,0,innerWidth,innerHeight);
    const speed=(reduceMotion?0.4:1)*(0.6+hs*2.2),wind=(reduceMotion?0.3:1)*(0.2+hs*3.2);
    for(let i=0;i<flakes.length;i++){
      const f=flakes[i];f.ph+=0.02*dt;
      f.y+=f.vy*dt*speed*(0.6+f.r/3);f.x+=(Math.sin(f.ph)*f.sw*0.6+wind*(0.4+f.r/4))*dt;
      if(f.y>innerHeight+10||f.x>innerWidth+60){flakes[i]=spawn(false);continue;}
      const a=0.35+0.5*(f.r/3.4);
      c.fillStyle=`rgba(230,242,255,${(a*0.16).toFixed(3)})`;c.beginPath();c.arc(f.x,f.y,f.r*2.6,0,6.283);c.fill();
      c.fillStyle=`rgba(245,250,255,${a.toFixed(3)})`;c.beginPath();c.arc(f.x,f.y,f.r,0,6.283);c.fill();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// scale the TV layout (designed at 1920x1080) to fit any screen or display-scaling setting
function fitTv(){const z=Math.min(innerWidth/1920,innerHeight/1080);document.documentElement.classList.add('tvfit');const h=$('#host');h.style.zoom=z;h.style.minHeight=(innerHeight/z)+'px';}
if(isHost){fitTv();addEventListener('resize',fitTv);initEmbers();makeQr();setInterval(()=>fetch('/healthz').catch(()=>{}),4*60*1000);}
render();connect();
})();
