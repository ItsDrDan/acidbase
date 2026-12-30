/* ============================== ENGINE (practice card) ============================== */
const REFERENCE=[
 ['Strong acids and bases (green sheet)',`<b>Strong acids:</b> ${STRONG_LIST}. Every other acid is weak.<br><b>Strong bases:</b> soluble hydroxides: LiOH, NaOH, KOH, Ca(OH)₂, Sr(OH)₂, Ba(OH)₂.<br>Strong = 100% ions (strong electrolyte). Weak = mostly whole molecules.`],
 ['Spotting acids and bases','<b>Acids:</b> binary (HCl), oxyacids (H₂SO₄), carboxylic acids (–COOH).<br><b>Bases:</b> OH⁻ (NaOH), CO₃²⁻/HCO₃⁻ (baking soda), amines (–NH₂, N lone pair).<br>An alcohol –OH (CH₃OH) is <b>not</b> hydroxide.'],
 ['Definitions','<table><tr><td></td><td><b>Acid</b></td><td><b>Base</b></td></tr><tr><td>Arrhenius</td><td>makes H⁺ in water</td><td>makes OH⁻ in water</td></tr><tr><td>Brønsted–Lowry</td><td>H⁺ donor</td><td>H⁺ acceptor</td></tr><tr><td>Taste, litmus</td><td>sour, red</td><td>bitter, blue</td></tr><tr><td>Phenolphthalein</td><td>colorless</td><td>pink</td></tr></table>'],
 ['Conjugate pairs','HA + B ⇌ A⁻ + BH⁺<br>Acid → conjugate base (one H⁺ less). Base → conjugate acid (one H⁺ more). A pair differs by exactly one H⁺.'],
 ['The pH four corners','pH = −log[H⁺] &nbsp;·&nbsp; [H⁺] = 10<sup>−pH</sup><br>pOH = −log[OH⁻] &nbsp;·&nbsp; [OH⁻] = 10<sup>−pOH</sup><br>pH + pOH = 14.00 &nbsp;·&nbsp; [H⁺][OH⁻] = 1.0 × 10⁻¹⁴<br>pH &lt; 7 acidic, 7 neutral, &gt; 7 basic. Decimal places in pH = sig figs in [H⁺].'],
 ['Neutralization and titration','Acid + base → salt + water (H⁺ + OH⁻ → H₂O). Metal + acid → salt + H₂(g).<br>Titration is one mole-map chain: '+DA.inline('mL base',[['1 L','1000 mL'],['mol base','1 L base'],['mol acid','mol base']],'mol acid')+', with the mole ratio from the balanced equation written as a fraction. Then [acid] = mol acid ÷ L acid. Or write the molarity as mol per 1000 mL. M₁V₁ = M₂V₂ is for dilutions only, never titrations. Endpoint = faint pink that stays.'],
 ['Buffers','Weak acid + its conjugate base (or weak base + conjugate acid). The base part grabs added H⁺; the acid part neutralizes added OH⁻. Blood: H₂CO₃ / HCO₃⁻, pH 7.35–7.45.']];
let ui={};try{ui=JSON.parse(localStorage.getItem(GAME_KEY+'-ui')||'{}')}catch(e){}
const saveUI=()=>{try{localStorage.setItem(GAME_KEY+'-ui',JSON.stringify(ui))}catch(e){}};
const state={mode:MODES.some(m=>m.id===ui.mode)?ui.mode:MODES[0].id,q:null,sel:null,done:false,correct:0,streak:0,assist:0,taskOk:true,taskAt:0,logged:false,lab:null};
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)}
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;if(window.ddParty&&ddParty.celebrate())return;/* shared celebrations (games/brand/party.v1.js) */const c=['#ff7d73','#70b7e8','#8fd8c8','#f7c968','#e9a3cc'];for(let i=0;i<50;i++){const p=document.createElement('i');p.className='confetti';p.style.left=Math.random()*100+'vw';p.style.background=c[i%5];p.style.animationDelay=Math.random()*.5+'s';document.body.appendChild(p);setTimeout(()=>p.remove(),3600)}}
const JK=GAME_KEY+'-journey',jBlank=()=>({xp:0,correct:0,best:0,modes:{},badges:{}});let J=jBlank();try{J=Object.assign(jBlank(),JSON.parse(localStorage.getItem(JK)||'{}'))}catch(e){}
const BADGES=[['first','🌱','First Answer','Answer a question',j=>j.correct>=1],['ten','🔟','Ten Correct','10 on your own',j=>j.correct>=10],['fifty','🏅','Fifty Correct','50 on your own',j=>j.correct>=50],
 ['s5','🔥','Hot Streak','5 in a row',j=>j.best>=5],['s10','⚡','On Fire','10 in a row',j=>j.best>=10],
 ['id','🔍','Acid Spotter','10 in Acid or Base?',j=>(j.modes.id||0)>=10],['ph','🌈','pH Painter','5 in pH Lab',j=>(j.modes.ph||0)>=5],['calc','🧮','Log Master','10 in pH Calculator',j=>(j.modes.calc||0)>=10],
 ['pairs','🔄','Proton Matchmaker','10 in Proton Pairs',j=>(j.modes.pairs||0)>=10],['titrate','⚗️','Faint Pink','5 in Titration Lab',j=>(j.modes.titrate||0)>=5],['buffer','🛡️','Buffer Guard','5 in Buffer Lab',j=>(j.modes.buffer||0)>=5],
 ['quiz','🎯','Skill Check Star','8+ on a Skill Check',j=>(j.bestQuiz||0)>=8],['all','🧭','Explorer','Every mode',j=>MODES.every(m=>j.modes[m.id])]];
function renderJ(){const l=Math.floor(J.xp/100)+1,i=J.xp%100;$('jChip').textContent=`Level ${l} • ${J.xp} XP`;$('lvl').textContent='Level '+l;$('xpFill').style.width=i+'%';$('xpTxt').textContent=i+' / 100 XP';
 $('badges').innerHTML=BADGES.map(([id,em,t,d])=>`<div class="bdg ${J.badges[id]?'got':''}"><img src="assets/ach-${id}.webp" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'em',textContent:'${em}'}))"><span><b>${t}</b>${d}</span></div>`).join('')}
function checkBadges(){BADGES.forEach(([id,em,t,,ok])=>{if(!J.badges[id]&&ok(J)){J.badges[id]=1;toast('Badge earned: '+em+' '+t)}})}
function award(assisted){const before=Math.floor(J.xp/100);if(assisted)J.xp+=2;else{J.xp+=10+Math.min(state.streak,5)*2;J.correct++;J.best=Math.max(J.best,state.streak);J.modes[state.mode]=(J.modes[state.mode]||0)+1}
 checkBadges();if(Math.floor(J.xp/100)>before)toast('Level up!');try{localStorage.setItem(JK,JSON.stringify(J))}catch(e){}renderJ()}
function stats(){[['nCorrect',state.correct],['nStreak',state.streak],['nAssist',state.assist]].forEach(([id,v])=>{const e=$(id);if(e.textContent!==String(v)){e.textContent=v;const p=e.parentElement;p.classList.remove('pop');void p.offsetWidth;p.classList.add('pop')}})}
function fb(k,h){$('fb').className='fb '+k;$('fb').innerHTML=h}
function log(ok,how){if(state.logged)return;state.logged=true;try{window.ddTrack&&ddTrack({game:'acidbase',course:'3A',mode:MODES.find(m=>m.id===state.mode).title,topic:state.q.topic||state.q.video||'',correct:!!ok,...(typeof qItem==='function'?qItem(state.q,ok,how,state.sel):{})})}catch(e){}}
const qFmt=q=>{try{if(!state.logged)q.fmt1=1}catch(e){}};/* first slip was sig figs / decimal places only → question code outcome 2 */
/* Learn → Practice → Test yourself (button standard, 2026-12-08); ids and ?mode= keys unchanged */
const MODE_GROUPS=[['Learn',['id','ph']],['Practice',['calc','pairs','titrate','buffer']],['Test yourself',['quiz']]];
/* 🧪 Lab Benches (2026-12-09): the CHEM 3A lab practical's own hands-on stations (ItsDrDan/labpractical ?bench=), shown through
   games/brand/labbench.v1.js. Each sits right after the game's own lab it goes with (pH Lab, Titration Lab). ?mode=cabbage|soda opens one. */
const BENCHES=[
 {key:'cabbage',id:'ph',after:'ph',exp:'12a',icon:'🥬',mb:'#f3ecfa',ma:'#8a4bb0',title:'Lab Bench: Red Cabbage pH',name:'Red Cabbage Indicator',short:'Lab practical station (Exp 12a)',
  say:'This is the same hands-on station you will see on the <b>CHEM 3A lab practical</b> (Exp 12a, pH of Household Items). Add a household product to a test tube, add red cabbage juice, read the color, then decide acid or base and calculate [H₃O⁺] or [OH⁻]. The <b>🌈 pH Lab</b> above is for exploring the whole pH scale; this bench is the practical, step by step. Pick <b>Beginner</b> if this is your first time.'},
 {key:'soda',id:'titrate',after:'titrate',exp:'12b',icon:'🥤',mb:'#fdf0f5',ma:'#c2507f',title:'Lab Bench: Titrate the Soda',name:'Titrate the Soda',short:'Lab practical station (Exp 12b)',
  say:'This is the same hands-on station you will see on the <b>CHEM 3A lab practical</b> (Exp 12b, Citric Acid in Soda). Pipet the soda into the flask, add phenolphthalein, read the buret, titrate with standardized NaOH to the first light pink that stays, then find the molarity of citric acid. The <b>⚗️ Titration Lab</b> above shows the pH curve and the particles; this bench is the practical, step by step. Pick <b>Beginner</b> if this is your first time.'}];
state.bench=null;state.prac=null;
function benchBtn(B){return `<button type="button" class="mode bench ${state.bench===B?'on':''}" aria-pressed="${state.bench===B}" data-b="${B.key}" style="--mb:${B.mb};--ma:${B.ma}"><span class="ic" aria-hidden="true">${B.icon}</span><b>${B.title}</b><small>${B.short}</small></button>`}
function mgroup(h){return '<div class="mgroup" style="--n:'+(h.split('<button').length-1)+'">'+h+'</div>'}
function buildModes(){const fresh=!J.xp&&!J.correct&&!J.bestQuiz;$('modes').innerHTML=MODE_GROUPS.map(([g,ids],gi)=>mgroup(`<h3 class="dd-group"><i>${gi+1}</i>${g}</h3>`+ids.map(id=>MODES.find(m=>m.id===id)).map(m=>`<button type="button" class="mode ${!state.bench&&m.id===state.mode?'on':''}" aria-pressed="${!state.bench&&m.id===state.mode}" data-m="${m.id}" style="--mb:${m.mb};--ma:${m.ma}"><span class="ic art" aria-hidden="true"><img src="assets/mode-${m.id}.webp" alt="" onerror="this.parentNode.classList.remove('art');this.parentNode.textContent='${m.icon}'"></span><b>${m.title}${fresh&&m.id==='id'?'<span class="dd-start">Start here</span>':''}</b><small>${m.short}</small></button>`+BENCHES.filter(B=>B.after===m.id).map(benchBtn).join('')).join(''))).join('');
 $('modes').querySelectorAll('.mode[data-m]').forEach(b=>b.onclick=()=>{exitBench();state.prac=null;state.mode=b.dataset.m;ui.mode=state.mode;saveUI();buildModes();next()});
 $('modes').querySelectorAll('.mode[data-b]').forEach(b=>b.onclick=()=>enterBench(b.dataset.b))}
let benchRuns={};try{benchRuns=JSON.parse(localStorage.getItem(GAME_KEY+'-benchRuns')||'{}')}catch(e){}
function exitBench(){if(!state.bench)return;state.bench=null;$('benchCard').classList.add('hidden');$('practice').classList.remove('hidden')}
function enterBench(key){const B=BENCHES.find(x=>x.key===key);if(!B)return;stopLabs();state.lab=null;state.bench=B;buildModes();
 $('practice').classList.add('hidden');$('benchCard').classList.remove('hidden');$('benchTitle').textContent='🧪 '+B.title;$('benchSay').innerHTML=B.say;
 const n=benchRuns[B.key]||0;$('benchCount').textContent=n?n+' finished':'New';
 $('benchMounts').querySelectorAll('[data-mount]').forEach(e=>e.hidden=e.dataset.mount!==B.key);
 let el=$('benchMounts').querySelector(`[data-mount="${B.key}"]`);
 if(!el){el=document.createElement('div');el.dataset.mount=B.key;el.id='benchMount-'+B.key;$('benchMounts').appendChild(el);
  if(window.ddBench)ddBench.mount(el,B.id,{note:'',
   onStep:(ok,step)=>{try{window.ddTrack&&ddTrack({game:'acidbase',course:'3A',mode:B.title,topic:B.name+' · '+step,correct:!!ok,item:'bench.'+B.id+'.'+String(step).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),pick:ok?0:1,key:0,ver:'out1'})}catch(e){}},
   onDone:()=>{benchRuns[B.key]=(benchRuns[B.key]||0)+1;try{localStorage.setItem(GAME_KEY+'-benchRuns',JSON.stringify(benchRuns))}catch(e){}if(state.bench===B)$('benchCount').textContent=benchRuns[B.key]+' finished'}});
  else{el.innerHTML=`<p class="tip">The lab bench could not load. <a href="https://itsdrdan.github.io/labpractical/?bench=${B.id}" target="_blank" rel="noopener">Open it in a new tab ↗</a></p>`}}
 if(window.ddView)ddView.toQuestion($('benchCard'))}
/* 📝 the written questions from that lab: the matching mode, lab practical questions only, until another mode is picked */
$('benchQs').onclick=()=>{const B=state.bench;if(!B)return;exitBench();state.prac=B.exp;state.mode=B.after;buildModes();next();toQ()};
/* labs: a fresh lab for every question, so each task starts from the same baseline */
const labHost=document.createElement('div');
function stopLabs(){Object.values(LABS).forEach(L=>L.stop())}
function mountLab(spec){stopLabs();const L=LABS[spec.kind];L.onEvent=null;L.mount(labHost,spec.cfg||{});L.start();L.onEvent=ev=>taskEvent(ev,L);state.lab=L;return L}
function taskEvent(ev,L){const t=state.q&&state.q.task;if(!t||state.taskOk||state.done)return;const ok=typeof t.need==='function'?t.need(L):ev===t.need;if(!ok)return;
 if(state.q.onTask)state.q.onTask(L);state.taskOk=true;const el=$('taskBox');if(el){el.className='task done';el.innerHTML='✅ Done! Now answer below.'}$('checkBtn').disabled=false;
 if(state.q.type==='num'&&$('numIn')){$('numIn').disabled=false;$('numIn').placeholder='Your answer'}}
function startQuiz(){state.quiz={plan:shuf(QUIZ_PLAN.slice(0,4)).concat(shuf(QUIZ_PLAN.slice(4,7)),shuf(QUIZ_PLAN.slice(7))),i:0,res:[],over:false}}
function quizSummary(){const Q=state.quiz,n=Q.res.filter(r=>r.ok).length;Q.over=true;if(window.ddParty&&n>=Math.ceil(Q.res.length*.8))ddParty.celebrate({big:true});/* finished a Skill Check: big celebration (party.v1.js) */J.bestQuiz=Math.max(J.bestQuiz||0,n);checkBadges();try{localStorage.setItem(JK,JSON.stringify(J))}catch(e){}renderJ();
 const miss={};Q.res.forEach(r=>{if(!r.ok)miss[r.topic]=(miss[r.topic]||0)+1});
 const rows=Object.keys(TOPICS).filter(t=>Q.res.some(r=>r.topic===t)).map(t=>{const R=Q.res.filter(r=>r.topic===t),k=R.filter(r=>r.ok).length;return `<tr><td>${k===R.length?'✅':'❌'}</td><td>${TOPICS[t][0]}</td><td>${k} / ${R.length}</td></tr>`}).join('');
 const plan=Object.keys(miss).map(t=>`<div class="item"><b>📌 ${TOPICS[t][0]}</b><br><button type="button" class="btn hint" data-go="${t}">Practice this</button><button type="button" class="btn dd-btn-quiet" data-vid="${t}">🎥 Watch Dr. Dan</button></div>`).join('');
 const msg=n>=9?'🌟 Excellent! You are ready.':n>=7?'👍 Solid. Review the topics below.':n>=5?'📚 Getting there. Practice the topics below, then try again.':'🧭 Start with the topics below; the labs help a lot.';
 $('qArea').innerHTML=`<div class="qsum"><p class="prompt">Skill Check complete</p><div class="big">${n} / ${Q.res.length}</div><p>${msg}</p><table>${rows}</table>
  <h3 style="margin:14px 0 4px">Your study plan</h3>${plan?`<div class="plan">${plan}</div>`:'<p>Nothing to review: every topic was right. Try another Skill Check to be sure!</p>'}
  <button type="button" class="btn check dd-btn" id="againBtn" style="margin-top:14px">🎯 Start a new Skill Check</button></div>`;
 ['checkBtn','hintBtn','showBtn'].forEach(id=>$(id).disabled=true);$('btnRow').classList.add('hidden');fb('','');$('newBtn').textContent='New Skill Check ↻';$('practice').classList.add('quizdone');$('modeTitle').textContent='Skill Check results';
 $('qArea').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{state.mode=TOPICS[b.dataset.go][1];ui.mode=state.mode;saveUI();buildModes();next();toQ()});
 $('qArea').querySelectorAll('[data-vid]').forEach(b=>b.onclick=()=>{state.q={video:TOPICS[b.dataset.vid][2]};video();openVideo()});
 $('againBtn').onclick=()=>{startQuiz();next();toQ()};$('againBtn').focus({preventScroll:true})}
/* label builder (Brønsted–Lowry roles) */
function lbHTML(q){return `<div class="lb" id="lb">${q.rows.map((x,i)=>`<div class="lbrow" data-row="${i}"><span class="lbsp">${x.f}</span><span class="seg" role="group" aria-label="Role of ${esc(x.f)}">${Object.keys(ROLE_NAME).map(r=>`<button type="button" data-r="${r}" aria-pressed="false">${ROLE_NAME[r]}</button>`).join('')}</span></div>`).join('')}</div>`}
function lbSync(q){$('lb').querySelectorAll('.lbrow').forEach((row,i)=>row.querySelectorAll('[data-r]').forEach(b=>b.setAttribute('aria-pressed',q.st[i]===b.dataset.r)))}
function lbWire(q){$('lb').querySelectorAll('.lbrow').forEach((row,i)=>row.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{if(state.done)return;q.st[i]=b.dataset.r;row.classList.remove('bad','ok');lbSync(q)}))}
function lbErrors(q){return q.rows.map((x,i)=>q.st[i]===x.want?null:[i,q.st[i]?`<b>${x.f}</b> is not the ${ROLE_LONG[q.st[i]]}. ${q.msg[x.want]}`:`Choose a role for <b>${x.f}</b> first.`]).filter(Boolean)}
/* show proton-transfer pictures: fade in, then run the H⁺ ball along its arrow (reduced motion: ball at the end) */
function blShow(){document.querySelectorAll('.blReveal').forEach(g=>{if(g.dataset.shown)return;g.dataset.shown=1;g.style.opacity=1;const ball=g.querySelector('.blBall'),am=ball&&ball.querySelector('animateMotion'),mp=am&&am.querySelector('mpath'),arc=mp&&document.getElementById((mp.getAttribute('href')||'').slice(1));
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!am||!am.beginElement){if(arc&&arc.getPointAtLength){const p=arc.getPointAtLength(arc.getTotalLength());ball.setAttribute('transform',`translate(${p.x},${p.y})`)}return}
 try{am.beginElement()}catch(e){}})}
function showAfter(q){if(!q.after)return;$('fb').insertAdjacentHTML('beforeend',`<div class="afterpic">${q.after}</div>`);blShow()}
function next(){stopLabs();state.lab=null;
 $('practice').classList.toggle('quizmode',state.mode==='quiz');$('practice').classList.remove('quizdone');$('newBtn').textContent='Skip ↻';$('btnRow').classList.remove('hidden');
 if(state.mode==='quiz'){if(!state.quiz||state.quiz.over)startQuiz();else if(state.done&&state.q&&state.q.qi===state.quiz.i)state.quiz.i++;
  if(state.quiz.i>=state.quiz.plan.length){state.q={};state.done=true;return quizSummary()}$('newBtn').textContent='Next question →'}
 const q=GEN[state.mode]();if(state.mode==='quiz')q.qi=state.quiz.i;state.q=q;state.sel=null;state.done=false;state.logged=false;
 $('modeTitle').textContent=MODES.find(m=>m.id===state.mode).title+(state.mode==='quiz'?` · ${state.quiz.i+1} of ${state.quiz.plan.length}`:'')+(state.prac?` · 🧪 Lab practical (Exp ${state.prac})`:'');
 $('hintBox').className='hintbox';fb('','');
 let h=(state.mode==='quiz'?`<div class="qprog" aria-hidden="true">${state.quiz.plan.map((t,i)=>`<i class="${i<state.quiz.res.length?(state.quiz.res[i].ok?'ok':'no'):i===state.quiz.i?'now':''}"></i>`).join('')}</div><p class="tip">One try per question. No hints until the end.</p>`:'');
 if(q.task)h+=`<div class="task" id="taskBox" role="status" aria-live="polite"><span>👉 ${q.task.say}</span></div>`;
 if(q.lab)h+='<div id="labHere"></div>';
 h+=`<p class="prompt">${MF.ts(q.prompt)}</p>`;
 if(q.html)h+=`<div class="qbox">${MF.ts(q.html)}</div>`;
 if(q.type==='label')h+=lbHTML(q);
 else if(q.type==='num')h+=numHTML(q);
 else h+=`<div class="options">${q.options.map((o,i)=>`<button type="button" class="opt" aria-pressed="false" data-i="${i}"><span class="L" aria-hidden="true">${i+1}</span><span>${MF.ts(o)}</span></button>`).join('')}</div>`;
 $('qArea').innerHTML=h;['checkBtn','hintBtn','showBtn'].forEach(id=>$(id).disabled=false);
 if(q.lab){$('labHere').appendChild(labHost);mountLab(q.lab)}
 state.taskOk=!q.task;if(q.task){$('checkBtn').disabled=true;if(q.type==='num'&&$('numIn')){$('numIn').disabled=true;$('numIn').placeholder='Do the lab step first'}}
 wireIns();if(q.type==='label'){lbWire(q);lbSync(q)}
 $('qArea').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(state.done)return;state.sel=q.options[+b.dataset.i];$('qArea').querySelectorAll('.opt').forEach(x=>{x.classList.toggle('sel',x===b);x.setAttribute('aria-pressed',x===b);x.classList.remove('wrong')})});
 video();stats()}
function numHTML(q){const log=q.kind==='log';return `<div class="numrow"><label for="numIn" class="sr-only">Your answer</label><input id="numIn" class="num" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your answer">${q.unit?`<span class="unit">${q.unit}</span>`:''}${log?'':'<button type="button" class="chip ins" data-ins="E" aria-label="×10ⁿ: insert E for times ten to the power">×10ⁿ</button><button type="button" class="chip ins" data-ins="-" aria-label="− minus sign">−</button>'}</div>
 <p class="tip">${log?`Give <b>${q.dp} decimal place${q.dp>1?'s':''}</b> (log rule: decimal places = sig figs in the concentration).`:`Round to <b>${q.sf} significant figures</b>. Scientific notation: tap <b>×10ⁿ</b> (or type E), like <span style="white-space:nowrap">2.4E-5</span> for 2.4 × 10⁻⁵.`}</p>`}
/* ×10ⁿ and − buttons: the iPhone number keypad has no E or minus key. Keep the keypad open and add to the end (iOS reports a stale cursor). */
function wireIns(){$('qArea').querySelectorAll('[data-ins]').forEach(b=>{if(b.dataset.w)return;b.dataset.w=1;const keep=e=>e.preventDefault();b.addEventListener('pointerdown',keep);b.addEventListener('mousedown',keep);
  b.onclick=()=>{const n=$('numIn');if(!n||n.readOnly||n.disabled)return;n.value+=b.dataset.ins;n.focus();const L=n.value.length;try{n.setSelectionRange(L,L)}catch(e){}}})}
const ansText=q=>q.type==='num'?(q.kind==='log'?q.answer.toFixed(q.dp):nf(q.answer,q.sf)+(q.unit?' '+q.unit:'')):q.type==='label'?q.rows.map(x=>`${x.f} = ${ROLE_LONG[x.want]}`).join(', '):q.answer;
function whyList(q){const others=q.options.filter(o=>o!==q.answer&&q.whys[o]);return others.length?`<ul class="why">${others.map(o=>`<li>❌ <b>${MF.ts(o)}</b>: ${MF.ts(q.whys[o])}</li>`).join('')}</ul>`:''}
/* "📋 How we solve it in class" card (shared games/brand/methods.v1.js), picked from the question code (q.item), else its topic.
   Shown only in the answer box (after Check, a Skill Check miss, or Show answer), never before. No card where his class teaches no method (red cabbage colors, lab technique, ABG). */
const METHOD_BY_ITEM=[[/^id\.(classify|family)/,'acid.spot'],[/^id\./,'acid.strong'],[/^ph\.(cabbage|excessPH)/,''],[/^ph\.massPH/,'acid.massPH'],[/^ph\.(waterLab|concClass)/,'acid.kw'],[/^ph\.pOHLab/,'acid.pH'],[/^ph\./,'acid.indicators'],
 [/^calc\.(Hfrom|HfrompOH)$/,'acid.invLog'],[/^calc\.OHfromH$/,'acid.kw'],[/^calc\.stomachBlood/,'acid.indicators'],[/^calc\./,'acid.pH'],
 [/^pairs\.(arrEq|defs)/,'acid.defs'],[/^pairs\./,'acid.conj'],[/^tit\.massTit/,'acid.titrVolume'],[/^tit\.(neut|metal)/,'acid.reactions'],[/^tit\./,'acid.titration'],
 [/^prac\.12a\.fromPH/,q=>q.kind==='log'?'acid.pH':'acid.invLog'],[/^prac\.12a\.toPH/,'acid.pH'],[/^prac\.12a\.(acid|base)Mass/,'acid.massPH'],[/^prac\.12a\./,''],
 [/^prac\.12b\.technique/,''],[/^prac\.12b\./,'acid.titration'],[/^buf\.abg/,''],[/^buf\./,'acid.buffer']];
const METHOD_BY_TOPIC={strong:'acid.strong',arr:'acid.defs',conj:'acid.conj',ind:'acid.indicators',phc:'acid.pH',conc:'acid.invLog',neut:'acid.reactions',tit:'acid.titration',buf:'acid.buffer'};
function methodId(q){if(!q)return '';const it=String(q.item||'');
 if(q.topic==='tit'&&q.unit==='mL')return 'acid.titrVolume';/* volume wanted: mL in, mL out */
 if(it){for(const [re,id] of METHOD_BY_ITEM)if(re.test(it))return typeof id==='function'?id(q):id}
 const t=q.topic||'id';/* the Acid or Base? properties bank has no topic of its own */
 if(t==='id')return /COOH|amine|–NH|ester/.test(q.prompt)?'acid.spot':q.video==='strength'?'acid.strong':'acid.indicators';
 if(t==='phc'&&q.video==='strength')return 'acid.kw';/* [H⁺] up → [OH⁻] down */
 return METHOD_BY_TOPIC[t]||''}
function methodCard(q){const id=methodId(q);return id&&window.ddMethod?ddMethod.html(id):''}
function finish(revealed,quizWrong){state.done=true;['checkBtn','hintBtn','showBtn'].forEach(id=>$(id).disabled=true);/* one filled button at a time (button standard, 2026-12-08): the answer row hides and Next question → shows under the explanation */$('btnRow').classList.add('hidden');const q=state.q;if($('numIn'))$('numIn').readOnly=true;
 if(state.mode==='quiz'&&state.quiz&&q.qi===state.quiz.i&&state.quiz.res.length===state.quiz.i)state.quiz.res.push({topic:q.topic,ok:!revealed&&!quizWrong});
 if(state.mode==='quiz'){const last=state.quiz.i+1>=state.quiz.plan.length;$('newBtn').textContent=last?'See my results →':'Next question →'}
 if(q.type==='label'){blShow();$('lb').classList.add('locked');if(revealed||quizWrong){q.rows.forEach((x,i)=>q.st[i]=x.want);lbSync(q)}$('lb').querySelectorAll('.lbrow').forEach(r=>{r.classList.remove('bad');r.classList.add('ok')})}
 const ansTxt=MF.ts(ansText(q)),why=MF.disp(q.why),more=(q.type==='mc'?whyList(q):'')+methodCard(q);
 $('qArea').querySelectorAll('.opt').forEach(b=>{b.disabled=true;if(q.options[+b.dataset.i]===q.answer)b.classList.add('right')});
 if(quizWrong){state.streak=0;log(false);stats();fb('bad',`❌ Not this time. The answer is <b>${ansTxt}</b>.<br>${why}${more}`);showAfter(q);return}
 if(revealed){state.assist++;state.streak=0;log(false,'shown');fb('good',`👀 <b>${ansTxt}</b><br>${why}${more}<br><small>Assisted: no point this time. <button class="linkbtn" onclick="openVideo()">🎥 Review with Dr. Dan</button></small>`);award(true)}
 else{state.correct++;state.streak++;log(true);confetti();fb('good','✅ Correct! '+why+more);award(false)}stats();showAfter(q);
 const a=document.activeElement;if(!a||a===document.body||a.disabled||!a.getClientRects().length)$('nextBottom').focus({preventScroll:true})}
function checkNum(q){const raw=$('numIn').value.trim();if(!raw)return fb('bad','Type your answer first.');
 if(NUM.decimalComma(raw))return fb('bad','Use a period for decimals (type 1.5, not 1,5). Commas only for thousands, like 1,200.');
 const v=NUM.parseValue(raw);if(!isFinite(v))return fb('bad','Type one number, like 4.62 or 2.4E-5.');
 const slipOf=()=>(q.slips||[]).find(([x,m])=>m&&isFinite(x)&&(q.kind==='log'?Math.abs(v-x)<=0.02&&Math.abs(x-q.answer)>0.02:Math.abs(v-x)<=Math.abs(x)*0.012&&Math.abs(x-q.answer)>Math.abs(q.answer)*0.012));
 if(q.kind==='log'){const d=dpCount(raw),err=Math.abs(v-q.answer);
  /* q.alts: the answer a student gets by rounding the shown middle steps; also right */
  const near=t=>[q.answer,...(q.alts||[])].some(x=>Math.abs(t-x)<=t2(x)),t2=()=>1.0001*10**-q.dp;
  if(near(v)&&d===q.dp)return finish(false);
  /* right math, wrong number of decimal places: rounding the typed value to the right places (or the key to the typed places) agrees */
  if(d!==q.dp&&(d>q.dp?near(Number(v.toFixed(q.dp))):[q.answer,...(q.alts||[])].some(x=>Math.abs(v-x)<=0.5001*10**-d+10**-q.dp)))return qFmt(q),fb('bad',`✏️ Your math is right! Now give <b>${q.dp} decimal place${q.dp>1?'s':''}</b>: the concentration has ${q.dp} sig figs, and a log keeps that many decimal places.`)}
 else{const close=(a,b)=>Math.abs(a-b)<=Math.abs(b)*0.012,target=Number(q.answer.toPrecision(q.sf)),up=Number((q.answer*(1+1e-12)).toPrecision(q.sf));   /* up: an exact tie rounded half up (1.25 → 1.3) is right too */
  if(close(v,q.answer)||close(v,target)||close(v,up)||(q.alts||[]).some(x=>close(v,x))){if(NUM.sfCount(raw)!==q.sf)return qFmt(q),fb('bad',`✏️ Your math is right! Now round to <b>${q.sf} significant figure${q.sf>1?'s':''}</b>. (Trailing zeros only count with a decimal point; use E notation if needed, like 1.20E3.)`);return finish(false)}}
 if(state.mode==='quiz')return finish(false,true);
 const slip=slipOf();state.streak=0;log(false);stats();return fb('bad',`🔎 Not quite. ${slip?MF.ts(slip[1])+' ':''}<br>💡 ${MF.ts(q.hint)}`)}
function checkLabel(q){const errs=lbErrors(q);if(errs.length&&q.st.every(t=>!t))return fb('bad','Tap a role for each species first.');
 if(q.st.some(t=>!t))return fb('bad','Choose a role for every species first.');
 const rows=$('lb').querySelectorAll('.lbrow');rows.forEach((r,i)=>{r.classList.toggle('bad',errs.some(([j])=>j===i));r.classList.toggle('ok',!errs.some(([j])=>j===i))});
 if(!errs.length)return finish(false);if(state.mode==='quiz')return finish(false,true);
 state.streak=0;log(false);stats();return fb('bad',`🔎 Almost. Fix the rows in red:<ul class="why">${errs.slice(0,2).map(([,m])=>`<li>${m}</li>`).join('')}</ul>💡 ${MF.ts(q.hint)}`)}
function check(){if(state.done)return;const q=state.q;if(!state.taskOk)return fb('bad','👉 Do the lab step in the gold box first, then answer.');
 if(q.type==='num')return checkNum(q);if(q.type==='label')return checkLabel(q);
 if(!state.sel)return fb('bad','Choose an answer first.');
 const i=q.options.indexOf(state.sel);
 if(state.sel!==q.answer&&state.mode==='quiz'){$('qArea').querySelector(`.opt[data-i="${i}"]`)?.classList.add('wrong');return finish(false,true)}
 if(state.sel!==q.answer){state.streak=0;log(false);stats();$('qArea').querySelector(`.opt[data-i="${i}"]`)?.classList.add('wrong');const w=q.whys[state.sel];state.sel=null;return fb('bad',`🔎 Not quite. ${w?MF.ts(w)+' ':''}<br>💡 ${MF.ts(q.hint)}`)}
 finish(false)}
function hint(){if(state.done)return;$('hintBox').innerHTML='💡 '+MF.ts(state.q.hint)+(VIDEO_FOR[state.q.video]?` <button class="linkbtn" onclick="openVideo()">🎥 Watch Dr. Dan explain it</button>`:'');$('hintBox').className='hintbox on'}
const mmss=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
function video(){const v=VIDEO_FOR[state.q?.video];const src=v?`https://www.youtube.com/embed/${v[0]}?start=${v[1]}&rel=0`:`https://www.youtube.com/embed/${FALLBACK_VIDEO}?rel=0`;
 $('vidCard').innerHTML=v?`<small>🎯 Matched to this topic</small><b>${esc(v[2])}</b>${v[1]?`<div class="tip">Starts at ${mmss(v[1])}</div>`:''}`:'<small>📺 The pH scale</small>';
 $('player').dataset.want=src;if($('videoPanel').open&&$('player').src!==src)$('player').src=src}
function openVideo(){$('videoPanel').open=true;$('player').src=$('player').dataset.want;if(window.ddView)ddView.reveal($('videoPanel'),{block:'center'})}
$('videoPanel').addEventListener('toggle',()=>{if($('videoPanel').open&&!$('player').src)$('player').src=$('player').dataset.want});
$('refBody').innerHTML=REFERENCE.map(([t,d])=>`<div class="refcard"><b>${t}</b><div>${MF.ts(d)}</div></div>`).join('');
/* Next puts the new question at the top of the screen; Check shows the feedback without pushing the question off the top (ddView: embed.js, also inside Canvas) */
function toQ(){if(window.ddView)ddView.toQuestion($('practice'))}
function checkShow(){check();if(window.ddView&&$('fb').innerHTML)ddView.reveal($('fb'),{keep:$('qArea').querySelector('.prompt')||$('practice')})}
$('checkBtn').onclick=checkShow;$('hintBtn').onclick=hint;
$('showBtn').onclick=()=>{if(state.done)return;if(!state.taskOk){state.taskOk=true;const el=$('taskBox');if(el){el.className='task done';el.textContent='Skipped the lab step.'}}finish(true);if(window.ddView)ddView.reveal($('fb'),{keep:$('qArea').querySelector('.prompt')||$('practice')})};
$('newBtn').onclick=()=>{if(state.mode==='quiz'&&state.quiz&&!state.quiz.over&&!state.done)return fb('bad','Answer this question first. (Each question gets one try.)');next();toQ()};
/* Next question → under the explanation (Dr. Dan, 2026-12-08; button standard): shows once the question is finished (right, shown, or a Skill Check miss) while the answer row hides. A wrong try keeps Check up; Skip ↻ is at the top. Does what the top button does. */
(function(){const b=$('nextBottom'),f=$('fb');if(!b||!f)return;const sync=()=>{const on=!!(state.done&&f.textContent.trim()&&!$('practice').classList.contains('quizdone'));b.classList.toggle('hidden',!on);$('newBtn').classList.toggle('hidden',on);const t=state.mode==='quiz'?$('newBtn').textContent:'Next question →';if(on&&b.textContent!==t)b.textContent=t};new MutationObserver(sync).observe(f,{childList:true,subtree:true,characterData:true});new MutationObserver(sync).observe($('practice'),{attributes:true,attributeFilter:['class']});b.onclick=()=>{$('newBtn').click();/* jump, not smooth: iOS Safari cancels a smooth scroll while the new question draws (same as Equilibrium Park) */if(window.ddView){ddView.toQuestion($('practice'),{behavior:'auto'});if(!ddView.inCanvas())setTimeout(()=>ddView.toQuestion($('practice'),{behavior:'auto'}),250)}}})();
{let armed=0;$('resetBtn').onclick=()=>{if(!armed){$('resetBtn').textContent='Tap again to confirm';armed=setTimeout(()=>{armed=0;$('resetBtn').textContent='Reset progress'},4000);return}clearTimeout(armed);armed=0;J=jBlank();try{localStorage.setItem(JK,JSON.stringify(J))}catch(e){}$('resetBtn').textContent='Reset progress';renderJ()}}
if(!matchMedia('(max-width:1000px)').matches){$('journey').open=true;$('videoPanel').open=true}
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||state.bench)return;const t=e.target.tagName;if(e.target.id==='numIn'&&e.key==='Enter'){e.preventDefault();state.done?$('newBtn').click():checkShow();return}if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT'||e.target.isContentEditable)return;
 const bs=[...$('qArea').querySelectorAll('.opt')];if(/^[1-9]$/.test(e.key)&&bs[e.key-1]&&!bs[e.key-1].disabled){bs[e.key-1].click();return}
 if(e.key==='Enter'&&!/^(BUTTON|SUMMARY|A)$/.test(t)){e.preventDefault();state.done?$('newBtn').click():checkShow()}});
/* disabled buttons: stop iOS double-tap zoom */
document.addEventListener('touchend',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&b.disabled)e.preventDefault()},{passive:false});
/* Deep links: ?mode=id|ph|calc|pairs|titrate|buffer|quiz opens that mode for this visit only (for textbook Explore It boxes). */
/* ?prelab=12a: the pH Lab shows only EXP 12a pre-lab items (red cabbage, mass → pH, excess reactant) */
var PRELAB=new URLSearchParams(location.search).get('prelab')==='12a';if(PRELAB)state.mode='ph';
/* a ?mode= deep link (textbook Explore It boxes) opens on that mode's lab question first, then plays normally */
const FEATURE={id:()=>beakerQ(),ph:()=>pick([phColorQ,pOHLabQ,ratioLabQ,pinkLabQ,cabbageColorQ])(),pairs:()=>labelQ(),titrate:()=>titLabQ(),buffer:()=>bufCompareQ()};
(()=>{const m=new URLSearchParams(location.search).get('mode');if(FEATURE[m]&&!PRELAB){const orig=GEN[m];GEN[m]=()=>{GEN[m]=orig;return FEATURE[m]()}}})();
/* ?mode=cabbage|soda: open that Lab Bench (after load, so the deferred labbench.v1.js is there) */
(()=>{const m=(new URLSearchParams(location.search).get('mode')||'').toLowerCase();if(!PRELAB&&BENCHES.some(B=>B.key===m))addEventListener('load',()=>enterBench(m))})();
(()=>{const m=new URLSearchParams(location.search).get('mode');if(PRELAB||MODES.some(x=>x.id===m)){state.mode=PRELAB?'ph':m;addEventListener('load',()=>setTimeout(()=>{const e=$('modes');if(e)scrollTo(0,e.getBoundingClientRect().top+scrollY-8)},150))}})();
/* The shared Feedback pill is fixed bottom-right; on phones it covered Show Answer. Hide it while the answer buttons are on screen. */
(()=>{const row=document.querySelector('.btnrow');if(!row||!('IntersectionObserver' in window))return;let vis=false;const apply=()=>{const f=document.querySelector('.ddfb-float');if(f)f.classList.toggle('eq-hide',vis)};
 new IntersectionObserver(es=>{vis=es[0].isIntersecting;apply()}).observe(row);new MutationObserver(apply).observe(document.body,{childList:true})})();
buildModes();renderJ();next();
/* first-time tour (games/brand/tour.v2.js): once per device for a new student; never over a ?mode= or ?prelab= deep link (textbook boxes); 🧭 Tour replays it */
if(window.ddTour)ddTour.init({id:'acidbase',button:'#tourSlot',isNew:()=>!J.xp&&!J.correct&&!J.bestQuiz,auto:()=>{const P=new URLSearchParams(location.search);return !P.get('mode')&&!P.get('prelab')},steps:()=>[
 ['#modes','The modes go in order: <b>Learn</b>, then <b>Practice</b>, then <b>Test yourself</b>. New? Start with <b>Acid or Base?</b>. Tap a mode to switch any time. The two <b>🧪 Lab Bench</b> buttons (next to <b>pH Lab</b> and <b>Titration Lab</b>) are stations from the lab practical.'],
 ['#modes [data-b="cabbage"]','<b>🧪 Lab Bench: Red Cabbage pH</b> is a real station from the <b>CHEM 3A lab practical</b> (Exp 12a): add a household product and red cabbage juice to a test tube, read the color, then do the pH math. Practice it now so lab day feels familiar.'],
 ['#modes [data-b="soda"]','<b>🧪 Lab Bench: Titrate the Soda</b> is the practical\'s titration station (Exp 12b): read the buret, drip NaOH to the first light pink that stays, then find the citric acid molarity. Each bench also has <b>📝 Written questions</b> from that lab.'],
 ['#newBtn','Want a different question? Tap <b>Skip ↻</b>. (Not in a Skill Check: answer each one.)'],
 ['#qArea','Your question is here. Read it, then pick or type your answer.'],
 ['#taskBox','In a lab, this box says <b>👉 what to do in the lab</b>. Do it first, then answer.'],
 ['#btnRow','<b>Check Answer</b> when you are ready. <b>💡 Hint</b> gives a clue. <b>👀 Show answer</b> reveals it but earns no point. Under the answer, <b>📋 How we solve it in class</b> lists the steps the way Dr. Dan does them in class. After you check, <b>Next question →</b> shows up right under the explanation.'],
 ['.dd-tips','<b>More tips</b>: lab steps, decimal places for pH, and typing 2.4E-5.'],
 ['#refPanel','<b>🧠 Reference</b>: strong acids and bases, the pH four corners, and buffers. Tap to open it.'],
 ['#journey','<b>🌟 Chemistry Journey</b>: your XP, level, and badges. Progress saves on this device.'],
    ['#ddWatchBtn', '<b>🎬 Watch It Happen</b>: see two water molecules trade an H⁺, and what K<sub>w</sub> means, one step at a time.']
  ].filter(([q])=>{const e=document.querySelector(q);return e&&e.getClientRects().length})});
