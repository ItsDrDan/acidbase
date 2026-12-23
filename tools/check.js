/* node tools/check.js : loads the game's logic in Node and checks
   1) every generated question (answer in options, unique options, a reason for every wrong choice, hint, why, known video, no NaN/undefined)
   2) typed answers display correctly (pH decimal places, sig figs) and the checker accepts them
   3) chemistry against Dr. Dan's Lecture 26–27 slide examples
   4) the titration lab (drop-by-drop reaches faint pink within 0.15 mL of equivalence; big steps overshoot)
   5) the buffer lab (water swings, buffers hold, capacity runs out) */
const fs=require('fs'),path=require('path'),S=path.join(__dirname,'src');
global.window={};global.matchMedia=undefined;
const cp=path.join(__dirname,'..','..','games','brand','chemparse.v2.js');if(fs.existsSync(cp)){(0,eval)(fs.readFileSync(cp,'utf8'))}
global.state={quiz:{plan:[],i:0}};
const src=['1-data.js','2-labs.js','3-questions.js','3b-more.js'].map(f=>fs.readFileSync(path.join(S,f),'utf8')).join('\n;\n');
(0,eval)(src.replace(/^const (\w+)=/gm,'var $1=').replace(/^function (\w+)/gm,'var $1=globalThis.$1=function $1'));
let fails=0,n=0;const bad=m=>{n++;if(fails++<40)console.log('FAIL',m)},ok=(c,m)=>{n++;if(!c)bad(m)};
const txt=q=>[q.prompt,q.html,q.why,q.hint,...(q.options||[]),...Object.values(q.whys||{})].join(' ');
console.log('chemparse:',window.ChemParse?'shared v2':'local fallback');
/* 1) generators */
const gens={p12aFromPH:prac12aFromPHQ,p12aToPH:prac12aToPHQ,p12aCab:prac12aCabbageQ,p12aStd:prac12aStandardsQ,p12aMass:prac12aMassQ,p12bStd:prac12bStandardizeQ,p12bCit:prac12bCitricQ,p12bTech:prac12bTechniqueQ,p12a:prac12aQ,p12b:prac12bQ,abg:abgQ,cases:caseQ,stomach:stomachBloodQ,cabColor:cabbageColorQ,cabMatch:cabbageMatchQ,massPH:massPHQ,excessPH:excessPHQ,citric:citricQ,prelab:prelabQ,ionConc:ionConcQ,defs:defsQ,massTit:massTitQ,id:idQ,ph:phQ,calc:calcModeQ,pairs:pairsQ,titrate:titrateQ,buffer:bufferQ,classify:classifyQ,family:familyQ,strong:strongPickQ,beaker:beakerQ,phColor:phColorQ,pOHLab:pOHLabQ,ratio:ratioLabQ,pink:pinkLabQ,conc:concClassQ,label:labelQ,conj:conjQ,arr:arrEqQ,pairPick:pairPickQ,titLab:titLabQ,titCalc:titCalcQ,neut:neutQ,metal:metalQ,bufCmp:bufCompareQ,bufPart:bufPartQ,bufCap:bufCapQ,isBuf:isBufferQ,blood:bloodCalcQ};
Object.keys(TOPICS).forEach(t=>gens['quiz:'+t]=()=>topicQ(t));
for(const [k,g] of Object.entries(gens))for(let i=0;i<2500;i++){let q;try{q=g()}catch(e){bad(k+' throws '+e.stack.split('\n').slice(0,2).join(' '));break}
 ok(q.prompt&&q.hint&&(q.why||q.mkWhy),k+': missing prompt/hint/why');ok(!q.video||VIDEO_FOR[q.video],k+': unknown video '+q.video);
 if(q.type!=='label')ok(!/undefined|\bNaN\b|Infinity|\[object/.test(txt(q)),k+': bad text: '+txt(q).slice(0,200));
 if(k.startsWith('quiz:'))ok(!q.lab&&!q.task,k+': quiz question needs a lab');
 if(q.task)ok(q.lab&&LABS[q.lab.kind],k+': task without lab');
 if(q.type==='num'){ok(isFinite(q.answer)&&q.answer>0,k+': bad answer '+q.answer+' '+q.prompt);
  if(q.kind==='log'){ok(q.dp>=1&&q.dp<=4,k+': dp '+q.dp);const sh=q.answer.toFixed(q.dp);ok(Math.abs(Number(sh)-q.answer)<=0.5001*10**-q.dp,k+' shown '+sh)}
  else{const sh=nf(q.answer,q.sf);ok(NUM.sfCount(sh)===q.sf,`${k}: shown ${sh} has ${NUM.sfCount(sh)} sf, need ${q.sf}`);ok(Math.abs(NUM.parseValue(sh)-Number((q.answer*(1+1e-12)).toPrecision(q.sf)))<=q.answer*1e-9,k+': shown '+sh+' != '+q.answer)}
  /* a slip equal to the answer is ignored by the checker (slipOf requires a different value) */continue}
 if(q.type==='label'){const roles=q.rows.map(r=>r.want).sort().join();ok(roles==='A,B,CA,CB',k+': roles '+roles);continue}
 ok(q.options.includes(q.answer),k+': answer not in options '+q.prompt);ok(new Set(q.options).size===q.options.length,k+': duplicate options '+q.options.join(' | '));
 ok(q.options.length>=3,k+': fewer than 3 options');ok(q.options.filter(o=>o!==q.answer).every(o=>q.whys[o]),k+': missing wrong reason: '+q.prompt.slice(0,60))}
/* every fixed item has exactly one right answer */
[['PROPS',PROPS],['PH_IDEAS',PH_IDEAS],['ARR_IDEAS',ARR_IDEAS],['TIT_IDEAS',TIT_IDEAS],['BUF_IDEAS',BUF_IDEAS]].forEach(([nm,L])=>L.forEach((it,i)=>ok(it.c.filter(c=>c[1]).length===1&&it.c.every(c=>c[2]),nm+' '+i+' right/why')));
/* 2) the pH checker logic: correct dp passes, wrong dp flagged */
for(let i=0;i<3000;i++){const q=calcQ();if(q.kind!=='log')continue;const sh=q.answer.toFixed(q.dp),v=Number(sh);ok(Math.abs(v-q.answer)<=1.0001*10**-q.dp&&dpCount(sh)===q.dp,'log accept '+sh)}
/* 2b) excess reactant pH: Dr. Dan's subtraction rule (fewest decimal places). Digits counted here from the numbers in the prompt. */
{const place=v=>{const r=Number(v.toPrecision(3));return Math.floor(Math.log10(r)+1e-9)-2};
 for(let i=0;i<4000;i++){const q=excessPHQ(),t=(q.prompt+' '+q.html).replace(/<[^>]*>/g,''),m=t.match(/([\d.]+) g HCl and ([\d.]+) g .*? mixed in ([\d.]+) L/),mm=[...t.matchAll(/([\d.]+) g\/mol/g)].map(x=>+x[1]);
  const a=+m[1]/mm[0],b=2*m[2]/mm[1],p=10**Math.max(place(a),place(b)),d=Math.round(Math.abs(a-b)/p),sf=String(d).length;ok(sf>=2&&q.dp===sf,`excess pH: ${q.dp} decimal places, the subtraction leaves ${sf}: ${t}`);
  const x=d*p/m[3],r=Number((a>b?-Math.log10(x):14+Math.log10(x)).toFixed(sf));ok([q.answer,...q.alts].some(v=>Math.abs(r-v)<=1.0001*10**-sf),'excess pH: rule-rounded answer '+r+' not accepted: '+t)}}
/* 3) slide examples */
const near=(a,b,t,m)=>ok(Math.abs(a-b)<=t,m+`: got ${a}, want ${b}`);
near(pHof(0.0050),2.30,0.005,'L26 s22 lemon pH');near(pHof(3.2e-11),10.49,0.005,'L26 s22 ammonia pH');near(pHof(4.0e-8),7.40,0.005,'L26 s22 blood pH');
near(14-pHof(2.4e-5),9.38,0.005,'L26 s31 pOH');near(pHof(1.5e-7),6.82,0.005,'L26 s24 pH 1.5e-7');near(10**-3.45,3.5e-4,0.06e-4,'L26 s26 [H+] from pH 3.45');
near(pHof(1.7e-3),2.77,0.005,'L26 s36 aspirin');near(pHof(5.01e-8),7.300,0.0005,'L26 s37 blood (acidosis)');ok(pHof(5.01e-8)<7.35,'s37 acidosis');
near(KW/1.0e-4,1.0e-10,1e-14,'L26 s20 [OH-]');near(pHof(2.0e-4),3.70,0.005,'L26 s30 HCl pH');
near(titAns({cfg:{Cb:0.100,r:1,Va:20.0}},80.00),0.400,1e-9,'L27 s20 HCl 0.400 M');near(titAns({cfg:{Cb:0.200,r:2,Va:20.0}},60.0),0.300,1e-9,'L27 s22 H2SO4 0.300 M');
ok(saltF(CATIONS.Ca,ANIONS.NO3)==='Ca(NO₃)₂','salt Ca(NO3)2 '+saltF(CATIONS.Ca,ANIONS.NO3));ok(saltF(CATIONS.Na,ANIONS.SO4)==='Na₂SO₄','salt Na2SO4');ok(saltF(CATIONS.Ba,ANIONS.SO4)==='BaSO₄','salt BaSO4');ok(saltF(CATIONS.Mg,ANIONS.Cl)==='MgCl₂','salt MgCl2');ok(saltF(CATIONS.K,ANIONS.Br)==='KBr','salt KBr');
ok(baseF(CATIONS.Ba)==='Ba(OH)₂'&&acidF(ANIONS.SO4)==='H₂SO₄','formulas');
/* indicators */
ok(phth(7)[0]==='colorless'&&phth(8.1)[0]==='colorless'&&phth(8.3)[0]==='faint'&&phth(12.5)[0]==='pink','phenolphthalein colors');ok(litmus(2)[0]==='red'&&litmus(11)[0]==='blue'&&litmus(7)[0]==='purple','litmus colors');
/* conjugate ladders: each step removes exactly one H and lowers the charge by 1 */
const hCount=b=>{const m=b.match(/H([₀-₉]?)/g);return (b.match(/H([₀-₉]*)/g)||[]).reduce((s,t)=>s+(t.length>1?SUBS.indexOf(t[1]):1),0)};
LADDERS.forEach(L=>{for(let i=0;i+1<L.length;i++){ok(L[i][1]-L[i+1][1]===1,'ladder charge '+L[i][0]);ok(hCount(L[i][0])-hCount(L[i+1][0])===1,'ladder H '+L[i][0]+' '+hCount(L[i][0])+' → '+L[i+1][0]+' '+hCount(L[i+1][0]))}});
/* BL reactions: atoms and charge balance (H count and charge) */
const chOf=f=>{const m=f.match(/([²³]?)([⁺⁻])$/);return m?(m[1]==='²'?2:m[1]==='³'?3:1)*(m[2]==='⁺'?1:-1):0},bodyOf=f=>f.replace(/[²³]?[⁺⁻]$/,'');
BL_RX.forEach(rx=>{const h=s=>hCount(bodyOf(s)),A=rx.find(x=>x[1]==='A')[0],B=rx.find(x=>x[1]==='B')[0],CA=rx.find(x=>x[1]==='CA')[0],CB=rx.find(x=>x[1]==='CB')[0];
 ok(h(A)-h(CB)===1&&chOf(A)-chOf(CB)===1,'BL acid→conj base '+A+'→'+CB);ok(h(CA)-h(B)===1&&chOf(CA)-chOf(B)===1,'BL base→conj acid '+B+'→'+CA)});
/* v1.3 spot checks: lab manual post-lab 2a/2b/2c (1.82 g HCl, 4.56 g Sr(OH)2) and cabbage colors */
{const nH=1.82/36.46,nOH=2*4.56/121.64;near(-Math.log10(nH/0.500),1.000,0.002,'EXP 12a 2a HCl pH');near(14+Math.log10(nOH/0.500),13.177,0.002,'EXP 12a 2b Sr(OH)2 pH');
 near(14+Math.log10((nOH-nH)/0.700),12.5,0.2,'EXP 12a 2c excess base pH');ok(cabName(1.5)==='Red'&&cabName(7)==='Purple'&&cabName(8.3)==='Blue'&&cabName(9.5)==='Blue-green'&&cabName(12)==='Green'&&cabName(13)==='Yellow','cabbage names');
 /* pH Lab names and the lab practical's scale (P12_CAB) agree at every whole pH */
 P12_CAB.forEach(([,nm,rg])=>{const [lo,hi]=rg.split('–').map(Number);for(let x=lo;x<=(hi||lo);x++)ok(cabName(x)===nm,`cabbage pH ${x}: ${cabName(x)} vs practical ${nm}`)})}
for(let i=0;i<3000;i++){const q=GEN.calc();if(q.kind==='log'){ok(q.answer>0&&q.answer<14.5,'calc pH range '+q.answer+' '+q.prompt.slice(0,60))}}
for(const g of [conjQ,arrEqQ,bufPartQ,bufBloodQ])for(let i=0;i<300;i++){const q=g();if(g!==arrEqQ||/Arrhenius acid/.test(q.prompt))ok(q.after&&/blReveal/.test(q.after)&&!/undefined/.test(q.after),'after picture '+q.prompt.slice(0,50))}
/* 3b) titrations the class way (v1.7): every worked answer is ONE dimensional-analysis chain. Multiply the chain that is shown
   back out (start × each top ÷ each bottom), check that the units cancel step by step into the unit it claims, that the shown result
   matches, and that the shown final answer equals the graded answer. Independent of how the generator computed the answer. */
{const SN=/^([-\d.]+)(?:\s*×\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?\s*/,sup=e=>Number([...e].map(c=>c==='⁻'?'-':'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));
 const num=t=>{const m=t.replace(/<[^>]*>/g,'').trim().match(SN);return m?Number(m[1])*(m[2]?10**sup(m[2]):1):NaN},unit=t=>t.replace(/<[^>]*>/g,'').trim().replace(SN,'');
 const frs=h=>[...h.matchAll(/<span class="dd-fr"><span>([\s\S]*?)<\/span><span>([\s\S]*?)<\/span><\/span>/g)].map(m=>[m[1],m[2]]);
 /* the parts of a centered line, split at its × and = signs, with each stacked fraction kept whole */
 const nws=h=>{const F=[];const t=h.replace(/<span class="dd-fr"><span>[\s\S]*?<\/span><span>[\s\S]*?<\/span><\/span>/g,m=>'\u0003'+(F.push(m)-1)+'\u0003').replace(/<[^>]*>/g,'');
  return t.split(/ (?=(?:× (?!10)|= )\S)/).map(x=>x.replace(/\u0003(\d+)\u0003/g,(m,i)=>F[i]))};
 const close=(a,b,rel)=>Math.abs(a-b)<=Math.abs(b)*rel;
 const TG={titLab:titLabQ,titCalc:titCalcQ,massTit:massTitQ,citric:citricQ,p12bStd:prac12bStandardizeQ,p12bCit:prac12bCitricQ};let chains=0;
 global.document={querySelectorAll:()=>[]};
 for(const [k,g] of Object.entries(TG))for(let i=0;i<3000;i++){const q=g();if(q.type!=='num'||q.topic!=='tit')continue;
  if(q.onTask&&Math.random()<0.5)q.onTask({endV:Number((q.V+(Math.random()-0.5)*0.3).toFixed(2))});
  const lines=[...q.why.matchAll(/<div class="dachain">([\s\S]*?)<\/div>/g)].map(m=>m[1]);ok(lines.length>=1,k+': no chain line');if(!lines.length)continue;
  ok(!/M × L|÷ 2 =|÷ 3 =|× 2 =/.test(q.why+q.hint),k+': formula-style step left: '+q.why.replace(/<[^>]*>/g,'').slice(0,120));
  ok(/dd-fr/.test(q.hint)&&/mol/.test(q.hint),k+': hint is not a chain');
  /* line 1: start × fractions = result */
  const p=nws(lines[0]),start=p[0],end=p[p.length-1].replace(/^= /,''),F=frs(lines[0]);chains++;
  ok(F.length>=2&&p.length===F.length+2,k+': chain shape '+p.length+'/'+F.length);
  let v=num(start),u=unit(start);
  for(const [t,b] of F){const ub=unit(b),ut=unit(t),[bw,...bs]=ub.split(' '),[uw,...us]=u.split(' ');
   ok(bw===uw&&(!bs.length||!us.length||bs.join(' ')===us.join(' ')),`${k}: units do not cancel: ${u} × …/${ub}`);
   v=v*num(t)/num(b);u=ut.split(' ').length>1?ut:ut+(us.length?' '+us.join(' '):'')}
  const endU=unit(end);ok(u===endU,`${k}: chain ends in ${u}, says ${endU}`);
  const shown=num(end);ok(close(v,shown,0.006),`${k}: chain multiplies to ${v}, shows ${shown}`);
  if(q.unit==='mL'){ok(close(shown,Number((q.answer*(1+1e-12)).toPrecision(q.sf)),1e-9),k+': chain answer '+shown+' ≠ graded '+q.answer);ok(lines.length===1,k+': extra line')}
  else{/* line 2: [X] = mol / L = answer */ok(lines.length===2,k+': need the mol ÷ L line');if(lines.length<2)continue;
   const F2=frs(lines[1]);ok(F2.length===1&&close(num(F2[0][0]),shown,1e-9)&&unit(F2[0][1])==='L',k+': second line must divide the chain result by liters');
   const m2=num(nws(lines[1]).pop().replace(/^= /,''));ok(close(num(F2[0][0])/num(F2[0][1]),m2,0.006),k+': mol ÷ L shows '+m2);
   ok(close(m2,Number((q.answer*(1+1e-12)).toPrecision(q.sf)),1e-9),`${k}: shown ${m2} ≠ graded ${q.answer}`)}}
 /* Lecture 27 slides 17–19 exactly: 80.00 mL × (1 L/1000 mL) × (0.100 mol NaOH/1 L) × (1 mol HCl/1 mol NaOH) = 0.00800 mol HCl; 0.00800 ÷ 0.0200 L = 0.400 M */
 {const w=titChainWhy({vb:'80.00',cb:'0.100',bf:'NaOH',af:'HCl',ra:1,rb:1,mol:0.00800,msf:3,va:'0.0200',ans:0.400}).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ');
  ok(/80\.00 mL NaOH × 1 L 1000 mL × 0\.100 mol NaOH 1 L NaOH × 1 mol HCl 1 mol NaOH = 0\.00800 mol HCl/.test(w)&&/\[HCl\] = 0\.00800 mol HCl 0\.0200 L = 0\.400 M/.test(w),'L27 slide chain text: '+w)}
 console.log('titration chains multiplied back:',chains)}
/* 4) titration lab */
let overs=0,runs=0;
for(const [af,r,Ka] of TIT_ACIDS)for(let i=0;i<400;i++){const nn=titNums(r),c={acidF:af,baseF:'NaOH',r,m:1,Ka,Ca:nn.Ca,Va:nn.Va,Cb:nn.Cb};TitLab.cfg=c;const Veq=TitLab.Veq();
 ok(Math.abs(Veq-nn.Veq)<1e-9&&Veq>10&&Veq<44,'Veq range '+Veq);
 ok(phth(TitLab.pHat(0))[0]==='colorless','starts colorless '+af);
 /* drops of 0.05 mL: first pink must be faint and within 0.15 mL of equivalence */
 let V=0,col;while(V<50){V=Math.round((V+0.05)*100)/100;col=phth(TitLab.pHat(V))[0];if(col!=='colorless')break}
 ok(col==='faint','drop titration first color '+col+' '+af+' Cb '+c.Cb);ok(Math.abs(V-Veq)<=0.15,'endpoint '+V+' vs Veq '+Veq.toFixed(2)+' '+af);
 /* the answer from that reading is within 1.2% of the true molarity */
 ok(Math.abs(titAns({cfg:c},V)-c.Ca)<=c.Ca*0.012,'titration answer within 1.2% '+af);
 /* 0.10 mL steps can still land on faint pink; 1 mL steps usually overshoot */
 V=0;while(V<50){V=Math.round((V+0.10)*100)/100;col=phth(TitLab.pHat(V))[0];if(col!=='colorless')break}ok(col==='faint','0.10 mL step overshoots '+af+' Cb '+c.Cb+' V '+V);
 V=0;while(V<50){V=V+1;col=phth(TitLab.pHat(V))[0];if(col!=='colorless')break}runs++;if(col==='pink')overs++}
console.log(`titration: 1 mL steps overshoot to dark pink in ${(overs/runs*100).toFixed(0)}% of runs`);
/* 5) buffer lab */
for(const sys of Object.keys(BUF_SYS)){const B=Object.create(BufLab);B.sys=sys;B.acid=0;B.base=0;const w0=B.pHw(),b0=B.pHb();near(w0,7,0.005,'water starts at 7');
 if(sys==='blood')near(b0,7.40,0.02,'blood buffer starts at 7.40');
 B.acid=2;ok(Math.abs(B.pHw()-w0)>3,sys+' water swings with 2 acid');ok(Math.abs(B.pHb()-b0)<0.5,sys+' buffer holds with 2 acid: '+(B.pHb()-b0).toFixed(2));
 B.acid=0;B.base=sys==='blood'?0:2;if(sys!=='blood')ok(Math.abs(B.pHb()-b0)<0.5,sys+' buffer holds with 2 base');
 /* capacity: acid until broken */
 const s=BUF_SYS[sys];let k=0;B.base=0;B.acid=0;while(Math.abs(B.pHb()-b0)<=1&&k<40){B.acid++;k++}ok(sys==='blood'?k>=8&&k<=s.b:k<=s.b+1&&k>=s.b,sys+' acid capacity taps '+k+' (A⁻ = '+s.b+')');
 B.acid=0;k=0;while(Math.abs(B.pHb()-b0)<=1&&k<40){B.base++;k++}ok(k<=s.a+1&&k>=s.a,sys+' base capacity taps '+k+' (HA = '+s.a+')')}
console.log(fails?`❌ ${fails} of ${n} checks failed`:`✅ all ${n} checks passed`);process.exit(fails?1:0);
