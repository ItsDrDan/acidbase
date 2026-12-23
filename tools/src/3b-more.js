/* ============================== v1.3 ADDITIONS ==============================
   🩺 patient cases (blood gases, DKA, aspirin, antacids, vomiting, diarrhea, lactic acid)
   🧪 EXP 12a pre-lab (red cabbage indicator, mass → pH, excess reactant) and EXP 12b (citric acid in soda)
   ➰ proton-transfer pictures reused after Arrhenius, conjugate and buffer questions */

/* ---------- reusable reaction picture with an H⁺ arrow ----------
   sp: species, ops: operators between them, arrow: [from, to] species indexes, note: arrow label */
let RXPIC_N=0;
function rxPic(sp,ops,arrow,note='H⁺ moves',tags){const n=sp.length,U=660/(4*n-1),id='rxArc'+(++RXPIC_N);const X=[],OX=[];let x=0;
 for(let i=0;i<n;i++){X.push(x+1.5*U);x+=3*U;if(i<n-1){OX.push(x+U/2);x+=U}}
 const fs=n>=4?25:27,[a,b]=arrow,t=(x,y,s,o='')=>`<text x="${x}" y="${y}" text-anchor="middle" ${o}>${s}</text>`;
 const up=Math.max(30,74-Math.abs(X[b]-X[a])*0.32),peak=0.75*up+0.25*76;
 const alt=sp.map((s,i)=>s+(i<n-1?' '+ops[i]+' ':'')).join('');
 return `<svg class="blsvg" viewBox="0 0 660 ${tags?150:124}" role="img" aria-label="${esc(alt)}. ${esc(note)}: from ${esc(sp[a])} to ${esc(sp[b])}."><defs><marker id="${id}h" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e0675a"/></marker></defs>
 <g font-family="Inter,system-ui,sans-serif" font-weight="900" font-size="${fs}" fill="#22313b">${sp.map((s,i)=>t(X[i],108,s)).join('')}${ops.map((o,i)=>t(OX[i],108,o)).join('')}</g>
 <g class="blReveal" aria-hidden="true" style="opacity:0;transition:opacity .4s"><path id="${id}" d="M${X[a]},76 C${X[a]},${up} ${X[b]},${up} ${X[b]},76" fill="none" stroke="#e0675a" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#${id}h)"/>
 ${t((X[a]+X[b])/2,Math.max(15,peak-11),note,`font-family="Inter,system-ui,sans-serif" font-size="17" font-weight="800" fill="#c0504a"`)}
 <g class="blBall"><circle r="13" fill="#f9c4bf" stroke="#e0675a" stroke-width="2.5"/>${t(0,5,'H⁺',`font-family="Inter,system-ui,sans-serif" font-size="12" font-weight="900" fill="#22313b"`)}<animateMotion dur="1.4s" begin="indefinite" fill="freeze"><mpath href="#${id}"/></animateMotion></g>
 ${tags?tags.map(([i,s,c])=>t(X[i],138,s,`font-family="Inter,system-ui,sans-serif" font-size="16" font-weight="800" fill="${c}"`)).join(''):''}</g></svg>`}

/* ---------- 🩺 patient cases ---------- */
const CASE_TAG='<span class="tagchip">🩺 Patient case</span> ';
const ABG_NORMAL='Normal: pH 7.35–7.45 · PaCO₂ 35–45 mmHg · HCO₃⁻ 22–26 mEq/L';
const ABG_TYPES={RA:['Respiratory acidosis','CO₂ is high. Extra CO₂ makes extra H₂CO₃, which releases H⁺ (CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻), so pH drops. The lungs are the problem (breathing too little).'],
 RB:['Respiratory alkalosis','CO₂ is low. Breathing too fast blows off CO₂, the equilibrium shifts left, H⁺ is used up and pH rises. The lungs are the cause.'],
 MA:['Metabolic acidosis','HCO₃⁻ is low. Bicarbonate (the base part of the blood buffer) has been used up by extra acid or lost from the body, so pH drops. CO₂ is normal, so breathing did not cause it.'],
 MB:['Metabolic alkalosis','HCO₃⁻ is high. Too much base (bicarbonate) or lost stomach acid raises pH. CO₂ is normal, so breathing did not cause it.']};
const ABG_WRONG={RA:'That needs high CO₂ (above 45 mmHg) with a low pH.',RB:'That needs low CO₂ (below 35 mmHg) with a high pH.',MA:'That needs low HCO₃⁻ (below 22 mEq/L) with a low pH.',MB:'That needs high HCO₃⁻ (above 26 mEq/L) with a high pH.'};
const ABG_STORY={RA:['an older patient with severe COPD who is drowsy and breathing slowly','a patient who took too much of an opioid pain medicine and is barely breathing'],
 RB:['a student having a panic attack and breathing very fast','a hiker who just arrived at high altitude and is breathing fast'],
 MA:['a patient with uncontrolled type 1 diabetes (DKA) who just arrived in the ER','a patient with several days of severe diarrhea'],
 MB:['a patient who has been vomiting for two days','a patient who took far too much baking-soda antacid']};
function abgQ(){const k=pick(Object.keys(ABG_TYPES)),r=(a,b,d=0)=>Number((a+Math.random()*(b-a)).toFixed(d));
 const pH=k==='RA'||k==='MA'?r(7.18,7.32,2):r(7.48,7.58,2),co2=k==='RA'?r(52,68):k==='RB'?r(24,31):r(37,43),hco3=k==='MA'?r(11,18):k==='MB'?r(31,38):r(23,26);
 return mc({topic:'buf',video:'bufBlood',keepOrder:true,prompt:`${CASE_TAG}Arterial blood gas for ${pick(ABG_STORY[k])}: pH ${pH.toFixed(2)}, PaCO₂ ${co2} mmHg, HCO₃⁻ ${hco3} mEq/L. Which problem is this?`,
  html:`<div class="givens"><span>${ABG_NORMAL}</span></div>`,hint:'Step 1: pH below 7.35 = acidosis, above 7.45 = alkalosis. Step 2: is CO₂ (lungs, acts like an acid) or HCO₃⁻ (kidneys, a base) out of range in the matching direction?',
  choices:Object.keys(ABG_TYPES).map(x=>[ABG_TYPES[x][0],x===k,x===k?`pH ${pH.toFixed(2)} is ${pH<7.35?'below 7.35 (acidosis)':'above 7.45 (alkalosis)'}. ${ABG_TYPES[x][1]}`:`${ABG_WRONG[x]} Here pH is ${pH.toFixed(2)}, CO₂ is ${co2} and HCO₃⁻ is ${hco3}.`])})}
const CASES=[
 {p:'A patient in diabetic ketoacidosis (DKA) is breathing very deep and fast (Kussmaul breathing). Why does breathing harder help?',h:'CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻. What happens when CO₂ is removed?',c:[['Removing CO₂ shifts the buffer left, using up H⁺',true,'Ketoacids add H⁺. Breathing out CO₂ pulls CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻ to the left, which uses up H⁺ and raises pH back toward normal.'],['Fast breathing adds extra OH⁻ ions to the blood',false,'Breathing does not add OH⁻. It removes CO₂, which removes acid.'],['Extra O₂ neutralizes the ketoacids',false,'Oxygen does not neutralize acids. Losing CO₂ is what lowers [H⁺].'],['Fast breathing raises CO₂, making the blood more basic',false,'More CO₂ would make blood MORE acidic. Fast breathing lowers CO₂.']]},
 {p:'Aspirin is acetylsalicylic acid, a weak acid. In a large overdose, what happens to blood pH, and which IV treatment helps?',h:'Extra acid lowers pH. What base is used in hospitals?',c:[['pH drops; IV sodium bicarbonate (HCO₃⁻) helps',true,'The salicylic acid adds H⁺, lowering pH (acidosis). Bicarbonate is a base: HCO₃⁻ + H⁺ → H₂CO₃ → CO₂ + H₂O.'],['pH rises; IV hydrochloric acid brings it back down',false,'Aspirin is an acid, so it lowers pH. Giving more acid would make the acidosis worse.'],['pH drops; IV sodium hydroxide (NaOH) is the best fix',false,'NaOH is a strong, caustic base; it would damage tissue. Bicarbonate is the gentle, buffering base used.'],['pH stays the same; aspirin is neutral',false,'Aspirin has a –COOH group: it is an acid.']]},
 {p:'Heartburn: an antacid tablet contains calcium carbonate, CaCO₃. What does it do to stomach acid (HCl)?',h:'Carbonate is a base. What gas fizzes out?',c:[['Neutralizes it: CaCl₂ + H₂O + CO₂ form',true,'CaCO₃ + 2 HCl → CaCl₂ + H₂O + CO₂. Carbonate takes up H⁺, so the stomach pH rises (and you may burp CO₂).'],['Makes the stomach more acidic',false,'Carbonate is a base: it takes H⁺ away, raising pH.'],['Turns HCl into a stronger acid',false,'Antacids neutralize acid; they do not strengthen it.'],['Nothing; CaCO₃ does not react with acid',false,'Carbonates fizz in acid, giving off CO₂.']]},
 {p:'Why are antacids made with weak bases like Mg(OH)₂ or CaCO₃ instead of NaOH?',h:'Think about what a strong base does to tissue.',c:[['NaOH is a strong, caustic base that burns tissue',true,'NaOH releases all its OH⁻ and would damage the mouth and esophagus. Mg(OH)₂ barely dissolves and CaCO₃ is a weak base, so they neutralize gently.'],['NaOH is an acid, not a base',false,'NaOH is a strong base.'],['Weak bases always neutralize far more acid per gram',false,'The reason is safety, not capacity: strong bases are caustic.'],['NaOH does not react with stomach HCl at all',false,'NaOH + HCl → NaCl + H₂O reacts very quickly; it is just unsafe to swallow.']]},
 {p:'After two days of vomiting, a patient loses a lot of stomach acid (HCl). Which blood problem is most likely?',h:'Losing acid leaves the body with relatively more base.',c:[['Metabolic alkalosis (pH too high)',true,'Losing H⁺ (stomach HCl) leaves extra HCO₃⁻ behind, so blood pH rises: metabolic alkalosis.'],['Metabolic acidosis (pH too low)',false,'Losing acid makes blood more basic, not more acidic.'],['Respiratory acidosis',false,'Breathing (CO₂) is not the cause here.'],['No change; the stomach is separate',false,'The H⁺ comes from the blood, so losing it changes blood pH.']]},
 {p:'Severe diarrhea removes bicarbonate (HCO₃⁻) from the body. What happens to blood pH?',h:'HCO₃⁻ is the base part of the blood buffer.',c:[['It drops: metabolic acidosis',true,'Losing HCO₃⁻ (the base) leaves less to absorb H⁺, so pH falls.'],['It rises: metabolic alkalosis',false,'Losing a base lowers pH.'],['It rises: respiratory alkalosis',false,'The cause is lost bicarbonate, not breathing.'],['It stays exactly 7.40',false,'The buffer loses its base part, so pH drops.']]},
 {p:'During a hard sprint, muscles release lactic acid. Which buffer reaction protects blood pH right away?',h:'Which blood buffer part grabs H⁺?',c:[['H⁺ + HCO₃⁻ → H₂CO₃ → H₂O + CO₂',true,'Bicarbonate grabs the H⁺; the H₂CO₃ breaks into water and CO₂, which you breathe out (that is why you pant).'],['H₂CO₃ + OH⁻ → HCO₃⁻ + H₂O',false,'That handles added BASE, not acid.'],['H⁺ + Cl⁻ → HCl',false,'Cl⁻ is not a base; it does not grab H⁺ back.'],['Lactic acid + O₂ → CO₂ + H₂O only',false,'That ignores the instant buffering step by HCO₃⁻.']]},
 {p:'In chronic COPD, CO₂ stays high for weeks. How do the kidneys help (compensate)?',h:'Which buffer part would raise pH back up?',c:[['They keep more HCO₃⁻, raising pH toward normal',true,'The kidneys hold on to bicarbonate (a base), which offsets the extra acid from CO₂ (metabolic compensation).'],['They get rid of HCO₃⁻ so the blood pH drops further',false,'That would make the acidosis worse.'],['They breathe out extra CO₂',false,'Breathing is the lungs\' job; the kidneys adjust HCO₃⁻.'],['Nothing at all; the kidneys cannot change blood pH',false,'Kidneys control blood bicarbonate, so they do affect pH.']]}];
function caseQ(){if(Math.random()<0.45)return abgQ();const it=pickNew('case',CASES);return mc({topic:'buf',video:'bufBlood',prompt:CASE_TAG+it.p,hint:it.h,choices:it.c})}
function stomachBloodQ(){const s=pick([1.5,1.8,2.0,2.2]),b=7.4,d=b-s,f=10**d;const show=x=>Number(x.toPrecision(2)).toLocaleString('en-US');
 return mc({topic:'phc',video:'ph',prompt:`${CASE_TAG}Stomach acid is about pH ${s.toFixed(1)} and blood is pH 7.4. About how many times more H⁺ is in stomach acid?`,hint:'Each pH unit is 10×. Find the difference, then use 10<sup>difference</sup>.',
  choices:[[show(f)+'×',true,`7.4 − ${s.toFixed(1)} = ${d.toFixed(1)} pH units, so 10<sup>${d.toFixed(1)}</sup> ≈ ${show(f)}× more H⁺. That is why the stomach lining needs protection.`],[d.toFixed(1)+'×',false,'pH is a log scale: subtracting pH values gives the exponent, not the ratio.'],[show(f/10)+'×',false,`That is one pH unit too few (10<sup>${(d-1).toFixed(1)}</sup>).`],[show(f*10)+'×',false,`That is one pH unit too many (10<sup>${(d+1).toFixed(1)}</sup>).`]]})}

/* ---------- 🧪 EXP 12a: red cabbage indicator ---------- */
const LAB12='<span class="tagchip">🧪 EXP 12a pre-lab</span> ';
/* same scale as the lab practical's P12_CAB (Red 1–2, Pink 3–4, Purple 5–7, Blue 8, Blue-green 9–10, Green 11–12, Yellow 13–14) */
const CAB_NAMES=[[2.5,'Red'],[4.5,'Pink'],[7.5,'Purple'],[8.5,'Blue'],[10.5,'Blue-green'],[12.5,'Green'],[15,'Yellow']];
const cabName=p=>CAB_NAMES.find(([m])=>p<m)[1];
function cabbageColorQ(){const h=pick(HOUSE.filter(x=>![2.5,4.5,7.5,8.5,10.5,12.5].some(m=>Math.abs(x[1]-m)<0.2))),right=cabName(h[1]);
 const names=CAB_NAMES.map(c=>c[1]),i=names.indexOf(right),others=shuf(names.filter(n=>n!==right)).slice(0,3);
 const why=n=>`Red cabbage is ${n.toLowerCase()} at pH ${['1–2','3–4','5–7','8','9–10','11–12','13–14'][names.indexOf(n)]}.`;
 return mc({topic:'ind',video:'ind',lab:{kind:'ph',cfg:{pH0:7,ind:'uni'}},task:{need:L=>L.picked===h[0]&&L.ind==='cab',say:`Pick <b>${h[2]} ${h[0]}</b>, then tap <b>Red cabbage</b>.`},
  prompt:`${LAB12}What color does red cabbage juice turn in ${h[0].toLowerCase()}?`,hint:'Red cabbage goes red → pink → purple → blue → blue-green → green → yellow as pH rises.',
  choices:[[right,true,`${h[0]} is pH ${h[1].toFixed(2)}. ${why(right)}`],...others.map(n=>[n,false,`${why(n)} ${h[0]} is pH ${h[1].toFixed(2)}.`])]})}
function cabbageMatchQ(){const p=rnd(4,24)/2,ps=[p,...shuf([2,3,4,5,6,7,8,9,10,11,12].filter(x=>Math.abs(x-p)>=1.5&&cabName(x)!==cabName(p))).slice(0,3)];const sw=x=>`<span class="cabsw" style="background:${cabbage(x)}"></span>`;
 return mc({topic:'ind',video:'ind',prompt:`${LAB12}A test tube with red cabbage juice looks like the tube on the left. Using the standards, estimate its pH to the nearest 0.5.`,
  html:`<div class="cabrow"><div class="cabtube" style="background:${cabbage(p)}" role="img" aria-label="Unknown tube, ${cabName(p).toLowerCase()} color"></div><div class="cabstd">${[2,3,4,5,6,7,8,9,10,11,12].map(x=>`<span>${sw(x)}<small>${x}</small></span>`).join('')}</div></div>`,hint:'Find the standard with the closest color; if it is between two, use the half step.',
  choices:ps.map(x=>[x.toFixed(1),x===p,x===p?`The tube's ${cabName(p).toLowerCase()} color matches pH ${p.toFixed(1)} on the standards.`:`A pH ${x.toFixed(1)} tube would be ${cabName(x).toLowerCase()}, not ${cabName(p).toLowerCase()}.`])})}
/* post-lab style: grams of strong acid or base in a solution → pH */
const SA_MM={'HCl':36.46,'HNO₃':63.02,'HBr':80.91},SB_MM={NaOH:40.00,KOH:56.11,'Ca(OH)₂':74.10,'Sr(OH)₂':121.63,'Ba(OH)₂':171.35};
function massPHQ(){const acid=Math.random()<0.5,f=pick(Object.keys(acid?SA_MM:SB_MM)),MM=(acid?SA_MM:SB_MM)[f],n=/\(OH\)₂/.test(f)?2:1,ca=f==='Ca(OH)₂',
 /* Ca(OH)₂ dissolves only about 1.7 g per liter, so its items stay under 1.5 g in 1.00 L */
 V=ca?1.00:pick([0.250,0.500,0.750,1.00]),g=ca?rnd(500,1500)/1000:Number((rnd(100,600)/100).toFixed(2)),gs=ca?g.toFixed(3):g.toFixed(2),mol=g/MM,C=mol/V*n,a=acid?-Math.log10(C):14+Math.log10(C);
 /* a student who rounds each step to 3 sig figs lands here; accept it too */
 const r3=x=>Number(x.toPrecision(3)),C3=r3(n*r3(r3(mol)/V)),alt=acid?-Math.log10(C3):14+Math.log10(C3);
 return {type:'num',kind:'log',dp:3,topic:'phc',video:'stoich',prompt:`${LAB12}What is the pH of ${gs} g ${f} dissolved in ${V.toFixed(3)} L of total solution?`,html:`<div class="givens"><span>Molar mass ${f} = ${MM.toFixed(2)} g/mol</span></div>`,answer:a,alts:[alt],
  hint:`grams → mol (÷ ${MM.toFixed(2)}) → M (÷ ${V.toFixed(3)} L) → ${acid?'[H⁺] (strong acid, 1 : 1)':`[OH⁻] (strong base${n===2?', × 2 OH⁻':''})`} → ${acid?'pH = −log[H⁺]':'pOH, then pH = 14.00 − pOH'}. Three sig figs → 3 decimal places. Keep an extra digit in the middle steps.`,
  why:`${gs} g ÷ ${MM.toFixed(2)} g/mol = ${nf(mol,4)} mol ÷ ${V.toFixed(3)} L = ${nf(mol/V,4)} M ${f} (keep extra digits). ${acid?`[H⁺] = ${nf(C,4)} M → pH = <b>${a.toFixed(3)}</b>.`:`[OH⁻] = ${n===2?'2 × ':''}${nf(mol/V,4)} = ${nf(C,4)} M → pOH = ${(14-a).toFixed(3)} → pH = <b>${a.toFixed(3)}</b>.`}`,
  slips:[[acid?14+Math.log10(C):-Math.log10(C),acid?'An acid gives H⁺: pH = −log[H⁺] directly.':'That is the pOH. Finish with pH = 14.00 − pOH.'],...(n===2?[[14+Math.log10(C/2),`Each ${f} gives 2 OH⁻: double the molarity.`]]:[]),[acid?-Math.log10(g/V):14+Math.log10(g/V),'Change grams to moles first, using the molar mass.']]}}
/* post-lab 2c style: HCl + Sr(OH)₂ (or Ba(OH)₂) mixed; find the pH from the excess.
   The moles are good to 3 sig figs; the subtraction keeps only the shared decimal place, so the excess (and the pH's decimal places) can drop to 2.
   New numbers are picked when only 1 sig fig would be left, or when rounding the middle steps would change the count. */
function excessPHQ(){const [bf,MMb]=pick([['Sr(OH)₂',121.63],['Ba(OH)₂',171.35],['Ca(OH)₂',74.10]]),V=pick([0.500,0.700,1.00]);let ga,gb,nH,nOH,sf;
 const r3=x=>Number(x.toPrecision(3)),place=x=>Math.floor(Math.log10(r3(x))+1e-9)-2,
  sfLeft=(a,b)=>{const p=10**Math.max(place(a),place(b)),d=Math.abs(a-b)/p,n=String(Math.round(d)).length;return d>=1&&String(Math.floor(d+1e-9)).length===n?n:0};
 for(let k=0;k<400;k++){ga=Number((rnd(100,300)/100).toFixed(2));gb=Number((rnd(150,600)/100).toFixed(2));nH=ga/36.46;nOH=2*gb/MMb;
  /* leftover Ca(OH)₂ must stay dissolved (about 0.02 M at most) */
  sf=sfLeft(nH,nOH);if(sf<2||sfLeft(r3(nH),r3(2*r3(gb/MMb)))!==sf)continue;
  if(Math.abs(nH-nOH)/Math.max(nH,nOH)>0.15&&!(bf==='Ca(OH)₂'&&nOH>nH&&(nOH-nH)/2/V>0.02))break}
 const ex=Math.abs(nH-nOH)/V,acidLeft=nH>nOH,a=acidLeft?-Math.log10(ex):14+Math.log10(ex);
 const h3=r3(nH),o3=r3(2*r3(gb/MMb)),dPos=Math.max(place(h3),place(o3)),d3=Math.round(Math.abs(h3-o3)/10**dPos)*10**dPos,dp=sf,
  phX=mol=>acidLeft?-Math.log10(mol/V):14+Math.log10(mol/V),alts=[phX(d3),phX(Math.round(Math.abs(nH-nOH)/10**dPos)*10**dPos)];   /* rounding the moles, or only the moles left over, is fine too */
 return {type:'num',kind:'log',dp,topic:'neut',video:'stoich',prompt:`${LAB12}${ga.toFixed(2)} g HCl and ${gb.toFixed(2)} g ${bf} are mixed in ${V.toFixed(3)} L of total solution. What is the pH?`,
  html:`<div class="rxn">2 HCl + ${bf} → ${bf.replace('(OH)₂','Cl₂')} + 2 H₂O</div><div class="givens"><span>HCl 36.46 g/mol</span><span>${bf} ${MMb.toFixed(2)} g/mol</span></div>`,answer:a,alts,
  hint:'Find mol H⁺ (from HCl) and mol OH⁻ (2 per base). They cancel 1 : 1; whichever is left over sets the pH. Divide the leftover by the total volume. A subtraction keeps the decimal place, not the sig figs, so the excess may have fewer sig figs.',
  why:`H⁺: ${ga.toFixed(2)} ÷ 36.46 = ${nf(nH,4)} mol. OH⁻: 2 × (${gb.toFixed(2)} ÷ ${MMb.toFixed(2)}) = ${nf(nOH,4)} mol (keep extra digits). ${acidLeft?'H⁺':'OH⁻'} is in excess by ${nf(Math.abs(nH-nOH),4)} mol ÷ ${V.toFixed(3)} L = ${nf(ex,4)} M${dp<3?` (the subtraction leaves ${dp} sig fig${dp>1?'s':''}, so ${dp} decimal place${dp>1?'s':''} in the pH)`:''} → ${acidLeft?`pH = <b>${a.toFixed(dp)}</b>`:`pOH = ${(14-a).toFixed(dp)}, pH = <b>${a.toFixed(dp)}</b>`}.`,
  slips:[[acidLeft?-Math.log10(nH/V):14+Math.log10(nOH/V),'Subtract first: the H⁺ and OH⁻ neutralize each other, and only the excess sets the pH.'],[14-a,'Check which one is left over: an excess of acid gives a pH below 7, an excess of base above 7.']]}}
/* EXP 12b: citric acid (triprotic) in soda by titration with NaOH */
function citricQ(){const Vs=pick([10.0,20.0,25.0]),Cb=pick([0.0500,0.100]),Vb=rnd(400,2200)/100,mol=Cb*Vb/1000/3,M=mol/(Vs/1000);
 return {type:'num',kind:'conc',sf:3,unit:'M',topic:'tit',video:'titrRatio',prompt:`<span class="tagchip">🧪 EXP 12b</span> Citric acid in soda: ${Vs.toFixed(1)} mL of soda needs ${Vb.toFixed(2)} mL of ${Cb.toFixed(4)} M NaOH to reach the endpoint. What is the molarity of citric acid?`,
  html:'<div class="rxn">H₃C₆H₅O₇ + 3 NaOH → Na₃C₆H₅O₇ + 3 H₂O</div>',answer:M,hint:titChainHint(Vb.toFixed(2),Cb.toFixed(4),'NaOH','citric acid',1,3,(Vs/1000).toFixed(4)).replace('Write the mole ratio','Citric acid gives 3 H⁺ each. Write the mole ratio'),
  why:titChainWhy({vb:Vb.toFixed(2),cb:Cb.toFixed(4),bf:'NaOH',af:'citric acid',ra:1,rb:3,mol,va:(Vs/1000).toFixed(4),ans:M}),
  slips:[[M*3,'Citric acid is triprotic: divide the moles of NaOH by 3.'],[M*1000,'Convert mL to L before dividing, or write the molarity as mol per 1000 mL.'],[M*9,'Divide by 3 once (1 citric acid : 3 NaOH).']]}}
function prelabQ(){return pick([cabbageColorQ,cabbageColorQ,cabbageMatchQ,cabbageMatchQ,massPHQ,excessPHQ])()}

/* ---------- ➰ pictures added after existing question types ---------- */
const withPic=(q,pic)=>{q.after=pic;return q};
const _arrEqQ=arrEqQ;arrEqQ=function(){const q=_arrEqQ();const m=q.answer.match(/^(.+?)\(aq\) → H⁺\(aq\) \+ (.+?)\(aq\)$/);
 if(m)q.after=rxPic([m[1],'H₂O','H₃O⁺',m[2]],['+','→','+'],[0,1],'H⁺ moves to water',[[0,'Arrhenius acid','#c0392b'],[2,'hydronium','#1f6aa5']])+'<p class="tip">In water the H⁺ does not float alone: it jumps onto H₂O, making H₃O⁺. That is why "makes H⁺" and "makes H₃O⁺" mean the same thing.</p>';return q};
const _conjQ=conjQ;conjQ=function(){const q=_conjQ(),base=/conjugate base/.test(q.prompt),x=(q.prompt.match(/ of (.+)\?$/)||[])[1];if(!x)return q;
 q.after=base?rxPic([x,'H₂O',q.answer,'H₃O⁺'],['+','⇌','+'],[0,1],'H⁺ leaves',[[0,'acid','#c0392b'],[2,'conjugate base','#c0392b']]):rxPic([x,'H₃O⁺',q.answer,'H₂O'],['+','⇌','+'],[1,0],'H⁺ joins',[[0,'base','#1f6aa5'],[2,'conjugate acid','#1f6aa5']]);return q};
const _bufPartQ=bufPartQ;bufPartQ=function(){const q=_bufPartQ(),s=BUF_SYS[q.lab.cfg.sys],acid=/added HCl/.test(q.prompt);
 q.after=acid?rxPic(['H₃O⁺',s.A,'H₂O',s.HA],['+','→','+'],[0,1],'added H⁺ is grabbed',[[1,'buffer base part','#1f6aa5']]):rxPic([s.HA,'OH⁻',s.A,'H₂O'],['+','→','+'],[0,1],'H⁺ neutralizes OH⁻',[[0,'buffer acid part','#c0392b']]);return q};
const _bufBloodQ=bufBloodQ;bufBloodQ=function(){const q=_bufBloodQ();q.after=rxPic(['H₃O⁺','HCO₃⁻','H₂O','H₂CO₃'],['+','→','+'],[0,1],'H⁺ moves',[[1,'bicarbonate','#1f6aa5'],[3,'→ CO₂ + H₂O (exhaled)','#5c6a75']]);return q};
/* ---------- 🧪 From the CHEM 3A lab practical: Exp 12a (pH of household items, red cabbage) and Exp 12b (citric acid in soda) ----------
 Copied from the practical's own generators (ItsDrDan/labpractical index.html, K12a and K12b, with its wrong-answer notes),
 so the values, sig-fig rules and units match the practical exactly. Shown in the pH Lab (12a) and Titration Lab (12b),
 and on their own from a Lab Bench card ("📝 Written questions from this lab"). */
const PRAC=x=>`<span class="tagchip">🧪 From the lab practical · Exp ${x}</span> `;
const prnd=(a,b,d)=>Number((a+Math.random()*(b-a)).toFixed(d));
const P12_ITEMS=[['Lemon juice',2.0,2.6],['Vinegar',2.4,3.2],['Soda',2.5,3.5],['Orange juice',3.3,4.2],['Coffee',4.8,5.4],['Milk',6.4,6.8],['Baking soda solution',8.2,8.6],['Antacid',9.2,10.2],['Window cleaner',10.5,11.5],['Bleach',12.2,12.8]];
const P12_CAB=[['#c8213a','Red','1–2',0],['#e0559a','Pink','3–4',0],['#8a4bb0','Purple','5–7',1],['#3d6fd6','Blue','8',2],['#20a99c','Blue-green','9–10',2],['#4bb54b','Green','11–12',2],['#e8cf2f','Yellow','13–14',2]];
const P12_ACID=['Acidic','About neutral','Basic'],P12_ACIDWHY={Acidic:'red or pink (about pH 1–4)','About neutral':'purple (about pH 5–7)',Basic:'blue, blue-green, green or yellow (pH 8 and up)'};
const P12_STD={1:'#c8213a',2:'#d23c62',3:'#dd5590',4:'#b85aa8',5:'#9a52b2',6:'#8a4bb0',7:'#7650b8',8:'#3d6fd6',9:'#2d8fbf',10:'#20a99c',11:'#3fb36a',12:'#8cc63a',13:'#e8cf2f'};
const pMix=(a,b)=>'#'+[1,3,5].map(i=>Math.round((parseInt(a.substr(i,2),16)+parseInt(b.substr(i,2),16))/2).toString(16).padStart(2,'0')).join('');
const pTube=(c,lab)=>`<span><span class="cabsw" style="background:${c}"></span><small>${lab}</small></span>`;
/* Exp 12a: measured pH → pOH, [H₃O⁺] or [OH⁻] */
function prac12aFromPHQ(){const d=pick([1,2,2]),it=pick(P12_ITEMS),pH=prnd(it[1],it[2],d),want=pick(['h3o','poh','oh']),pOH=Number((14-pH).toFixed(d));
 const P=PRAC('12a')+`The pH of <b>${it[0].toLowerCase()}</b> was measured as <b>${pH.toFixed(d)}</b>. Calculate `;
 if(want==='poh')return {type:'num',kind:'log',dp:d,topic:'phc',video:'ph',prompt:P+'the pOH.',answer:pOH,
  hint:'pOH = 14 − pH. Keep the same decimal places.',why:`pOH = 14 − ${pH.toFixed(d)} = <b>${pOH.toFixed(d)}</b>.`,slips:[[pH,'That is the pH you were given. Subtract it from 14.']]};
 const h=Math.pow(10,-pH),oh=Math.pow(10,-pOH),v=want==='h3o'?h:oh;
 return {type:'num',kind:'conc',sf:d,unit:'M',topic:'conc',video:'inv',prompt:P+(want==='h3o'?'[H₃O⁺].':'[OH⁻].'),answer:v,
  hint:`${want==='h3o'?'[H₃O⁺] = 10^(−pH)':'Find pOH = 14 − pH, then [OH⁻] = 10^(−pOH)'}. The number of decimal places in pH = the number of sig figs in the concentration.`,
  why:want==='h3o'?`10<sup>−${pH.toFixed(d)}</sup> = <b>${nf(v,d)} M</b> (${d} decimal place${d>1?'s':''} in pH → ${d} sig fig${d>1?'s':''}).`:`pOH = 14 − ${pH.toFixed(d)} = ${pOH.toFixed(d)}; 10<sup>−${pOH.toFixed(d)}</sup> = <b>${nf(v,d)} M</b>.`,
  slips:want==='h3o'?[[oh,'That is [OH⁻]. For [H₃O⁺] use 10^(−pH) directly.']]:[[h,'That is [H₃O⁺]. Find pOH = 14 − pH first, then [OH⁻] = 10^(−pOH).']]}}
/* Exp 12a: concentration → pH */
function prac12aToPHQ(){const sf=pick([2,3]),e=rnd(2,11),coef=prnd(1.1,9.8,sf-1),c=coef*Math.pow(10,-e),base=Math.random()<0.4,pOH=-Math.log10(c),pH=base?14+Math.log10(c):-Math.log10(c);
 const cs=c>=1e-3?nf(c,sf):`${coef.toFixed(sf-1)} × 10<sup>−${e}</sup>`;
 return {type:'num',kind:'log',dp:sf,topic:'phc',video:'log',prompt:`${PRAC('12a')}A solution has ${base?'[OH⁻]':'[H₃O⁺]'} = <b>${cs} M</b>. What is its pH?`,answer:pH,
  hint:`${base?'pOH = −log[OH⁻], then pH = 14 − pOH.':'pH = −log[H₃O⁺].'} ${sf} sig figs in the concentration → ${sf} decimal places in the pH.`,
  why:base?`pOH = −log(${cs}) = ${pOH.toFixed(sf)}; pH = 14 − ${pOH.toFixed(sf)} = <b>${pH.toFixed(sf)}</b>.`:`pH = −log(${cs}) = <b>${pH.toFixed(sf)}</b>.`,
  slips:base?[[pOH,'That is the pOH. Finish with pH = 14 − pOH.']]:[[14-pH,'[H₃O⁺] gives the pH directly: pH = −log[H₃O⁺]. No 14 − step.']]}}
/* Exp 12a: read the red cabbage color */
function prac12aCabbageQ(){const k=rnd(0,P12_CAB.length-1),c=P12_CAB[k],askRange=Math.random()<0.5;
 const html=`<div class="cabrow"><div class="cabtube" style="background:${c[0]}" role="img" aria-label="A test tube with ${c[1].toLowerCase()} liquid"></div></div>`;
 const base={topic:'ind',video:'ind',keepOrder:true,html,hint:'Red cabbage: red/pink in acid → purple near neutral → blue, green, then yellow as it gets more basic.',
  prompt:`${PRAC('12a')}A few drops of red cabbage juice are added to a household product and it turns <b>${c[1].toLowerCase()}</b>. ${askRange?'About what pH is it?':'Is the product acidic, about neutral, or basic?'}`};
 if(askRange){const others=shuf(P12_CAB.filter((x,j)=>j!==k)).slice(0,3),set=P12_CAB.filter(x=>x===c||others.includes(x));
  return mc(Object.assign(base,{choices:set.map(x=>[`pH ${x[2]}`,x===c,x===c?`${c[1]} → about <b>pH ${c[2]}</b> (${P12_ACID[c[3]].toLowerCase()}).`:`Red cabbage is ${x[1].toLowerCase()} at about pH ${x[2]}, not ${c[1].toLowerCase()}.`])}))}
 return mc(Object.assign(base,{choices:P12_ACID.map((a,j)=>[a,j===c[3],j===c[3]?`${c[1]} → about <b>pH ${c[2]}</b> (${a.toLowerCase()}).`:`${a} would be ${P12_ACIDWHY[a]}. ${c[1]} is about pH ${c[2]}.`])}))}
/* Exp 12a: a color between two standards → estimate between them */
function prac12aStandardsQ(){const a=pick([1,2,3,4,7,8,9,10,11,12]),mid=pMix(P12_STD[a],P12_STD[a+1]),who=pick(['Dante','Mai','Rosa','Jordan','Priya','Luis']),r=(a+0.5).toFixed(1),out=a>=2?(a-0.5).toFixed(1):(a+1.5).toFixed(1);
 return mc({topic:'ind',video:'ind',keepOrder:true,prompt:`${PRAC('12a')}${who} adds red cabbage juice to a household product and holds the test tube between the two closest-matching <b>standard solutions</b>. Its color is between the two. How should ${who} record the pH of the test tube?`,
  html:`<div class="cabrow"><div class="cabstd">${pTube(P12_STD[a],'pH '+a)}${pTube(mid,'Test tube')}${pTube(P12_STD[a+1],'pH '+(a+1))}</div></div>`,
  hint:'The standards are whole pH units apart. If the color falls between them, estimate between them (one decimal place), like reading between marks on a scale.',
  choices:[[String(a),false,`pH ${a} is the standard on one side. The color is between the two standards, so the pH is between them too.`],[r,true,`It falls between pH ${a} and pH ${a+1}, so record about <b>pH ${r}</b>.`],[String(a+1),false,`pH ${a+1} is the standard on the other side. The color is between the two, so estimate between them.`],[out,false,`pH ${out} is outside the two standards. The color sits between pH ${a} and pH ${a+1}.`]].sort((x,y)=>Number(x[0])-Number(y[0]))})}
/* Exp 12a: grams of a strong acid or base → pH (the practical uses Sr(OH)₂ = 121.63 g/mol) */
function prac12aMassQ(){if(Math.random()<0.5){const g=prnd(0.8,3.5,2),V=pick([0.250,0.500,0.750]),M=g/36.46/V,pH=-Math.log10(M),sf=Math.min(3,NUM.sfCount(g.toFixed(2)));
  return {type:'num',kind:'log',dp:sf,topic:'phc',video:'stoich',prompt:`${PRAC('12a')}<b>${g.toFixed(2)} g HCl</b> is dissolved in water to make <b>${V.toFixed(3)} L</b> of solution. What is the pH?`,html:'<div class="givens"><span>HCl = 36.46 g/mol</span></div>',answer:pH,
   hint:`g HCl → mol (36.46 g/mol) → M. HCl is a strong acid, so [H₃O⁺] = M. Then pH = −log[H₃O⁺]. ${sf} sig figs → ${sf} decimal places.`,
   why:`${g.toFixed(2)} ÷ 36.46 ÷ ${V.toFixed(3)} = ${nf(M,sf+2)} M (keep extra digits). pH = −log(${nf(M,sf+2)}) = <b>${pH.toFixed(sf)}</b>.`,
   slips:[[-Math.log10(g/V),'Change grams to moles first, using the molar mass.'],[14-pH,'HCl is an acid: pH = −log[H₃O⁺] directly.']]}}
 const g=prnd(2.0,6.0,2),V=pick([0.500,0.750,1.00]),M=g/121.63/V,oh=2*M,pOH=-Math.log10(oh),pH=14-pOH,Vs=V.toFixed(V<1?3:2);
 return {type:'num',kind:'log',dp:3,topic:'phc',video:'stoich',prompt:`${PRAC('12a')}<b>${g.toFixed(2)} g Sr(OH)₂</b> is dissolved to make <b>${Vs} L</b> of solution. What is the pH?`,html:'<div class="givens"><span>Sr(OH)₂ = 121.63 g/mol</span></div>',answer:pH,
  hint:'Sr(OH)₂ = 121.63 g/mol, and each one gives 2 OH⁻. Find pOH, then pH = 14 − pOH.',
  why:`${g.toFixed(2)} ÷ 121.63 ÷ ${Vs} = ${nf(M,5)} M Sr(OH)₂ → [OH⁻] = 2 × that = ${nf(oh,5)} M (keep extra digits). pOH = ${pOH.toFixed(4)}, pH = 14 − pOH = <b>${pH.toFixed(3)}</b>.`,
  slips:[[14+Math.log10(M),'Each Sr(OH)₂ releases <b>2</b> OH⁻. Double the molarity first.'],[pOH,'That is the pOH. Finish with pH = 14 − pOH.']]}}
/* Exp 12b: standardize the NaOH with oxalic acid dihydrate */
function prac12bStandardizeQ(){const Vs=prnd(18,42,2),M=prnd(0.09,0.12,4),m=Number((M*Vs/1000/2*126.06).toFixed(4)),mol=m/126.06,Mx=mol*2/(Vs/1000);
 return {type:'num',kind:'conc',sf:4,unit:'M',topic:'tit',video:'titrRatio',prompt:`${PRAC('12b')}<b>${m.toFixed(4)} g</b> of oxalic acid dihydrate needed <b>${Vs.toFixed(2)} mL</b> of NaOH to reach the endpoint. What is the molarity of the NaOH?`,
  html:'<div class="rxn">H₂C₂O₄·2H₂O(aq) + 2 NaOH(aq) → Na₂C₂O₄(aq) + 4 H₂O(l)</div><div class="givens"><span>H₂C₂O₄·2H₂O = 126.06 g/mol</span></div>',answer:Mx,
  hint:`Mole map: ${DA.inline(`${m.toFixed(4)} g H₂C₂O₄·2H₂O`,[['1 mol H₂C₂O₄·2H₂O','126.06 g H₂C₂O₄·2H₂O'],['2 mol NaOH','1 mol H₂C₂O₄·2H₂O']],'mol NaOH')}. Then divide by the liters of NaOH (${(Vs/1000).toFixed(5)} L).`,
  why:`Mole map: start with the grams of oxalic acid (the given with no denominator), go to moles with the molar mass, then use the mole ratio from the balanced equation, so the units cancel:`
   +DA.line(`${m.toFixed(4)} g H₂C₂O₄·2H₂O`,[['1 mol H₂C₂O₄·2H₂O','126.06 g H₂C₂O₄·2H₂O'],['2 mol NaOH','1 mol H₂C₂O₄·2H₂O']],`${nf(mol*2,5)} mol NaOH`)
   +`Then divide the moles by the liters of NaOH from the buret:`+DA.eq('[NaOH] =',DA.fr(`${nf(mol*2,5)} mol NaOH`,`${(Vs/1000).toFixed(5)} L`),`= <b>${nf(Mx,4)} M</b>`),
  slips:[[Mx/2,'Use the 1 : 2 ratio: each oxalic acid reacts with 2 NaOH.'],[Mx/1000,'Convert mL to L before dividing, or write the molarity as mol per 1000 mL.']]}}
/* Exp 12b: citric acid in a 10.00 mL soda sample, from the buret readings */
function prac12bCitricQ(){const Mb=prnd(0.09001,0.11499,5),Vi=prnd(0.5,4,2),Vf=Number((Vi+prnd(5,13,2)).toFixed(2)),Vb=Vf-Vi,sf=Math.min(4,NUM.sfCount(Vb.toFixed(2))),C=Mb*Vb/1000/3/0.01000;
 return {type:'num',kind:'conc',sf,unit:'M',topic:'tit',video:'titrRatio',prompt:`${PRAC('12b')}A 10.00 mL soda sample was titrated with <b>${Mb.toFixed(5)} M NaOH</b>. The buret went from <b>${Vi.toFixed(2)} mL</b> to <b>${Vf.toFixed(2)} mL</b>. What is the molarity of citric acid in the soda?`,
  html:'<div class="rxn">H₃C₆H₅O₇(aq) + 3 NaOH(aq) → Na₃C₆H₅O₇(aq) + 3 H₂O(l)</div>',answer:C,
  hint:'Volume dispensed = final − initial. '+titChainHint('',Mb.toFixed(5),'NaOH','citric acid',1,3,'0.01000').replace('Write the mole ratio','Citric acid gives 3 H⁺ each. Write the mole ratio'),
  why:titChainWhy({pre:`NaOH used = final − initial = ${Vf.toFixed(2)} − ${Vi.toFixed(2)} = ${Vb.toFixed(2)} mL. `,vb:Vb.toFixed(2),cb:Mb.toFixed(5),bf:'NaOH',af:'citric acid',ra:1,rb:3,mol:Mb*Vb/3000,msf:5,va:'0.01000',ans:C,sf}),
  slips:[[C*3,'Each citric acid reacts with <b>3</b> NaOH, so divide mol NaOH by 3.'],[Mb*Vf/1000/3/0.01,'Use the volume used (final − initial), not the final reading.']]}}
/* Exp 12b: titration technique and words (the practical's own choices and wrong-answer notes) */
const P12B_TECH=[
 ['What does the <b>endpoint</b> look like with phenolphthalein in this titration?',['A faint pink color that stays (persists) throughout the flask','Phenolphthalein is colorless in acid and pink in base. The endpoint is a <b>faint pink that lasts</b>. Bright pink means you overshot: redo it.'],[['Bright, dark pink','Dark pink means extra NaOH went in: you overshot. The endpoint is the first faint pink that lasts.'],['The solution turns clear after being pink','Pink that fades back to clear means you aren’t there yet. The endpoint is pink that stays.']]],
 ['Why do you rinse the buret <b>three times with the NaOH solution</b> before filling it?',['So only NaOH is in the buret: leftover water would dilute it','Rinsing with the titrant leaves <b>only NaOH</b> in the buret, so it isn’t diluted by leftover water.'],[['To warm the buret','Rinsing doesn’t change the temperature. It replaces leftover water with NaOH so the NaOH isn’t diluted.'],['To make the endpoint pink','Phenolphthalein makes the pink. Rinsing keeps the NaOH from being diluted by leftover water.']]],
 ['Why do you open the stopcock and run some NaOH into the waste beaker before the first reading?',['To push the air bubble out of the buret tip','Filling the tip removes the <b>air bubble</b>. A bubble that leaves during the titration would make the volume read wrong.'],[['To measure the NaOH','You measure with the buret readings, not the waste beaker. Running some out pushes the air bubble out of the tip.'],['To cool the NaOH','It isn’t about temperature. It clears the air bubble from the tip.']]],
 ['A student uses about 15 mL of DI water to dissolve the oxalic acid instead of 10 mL. Does this change the moles of NaOH needed?',['No: water is not a reactant, so the moles of acid (and NaOH needed) are the same','Water is <b>not a reactant</b>. The moles of oxalic acid didn’t change, so the NaOH needed is the <b>same</b>.'],[['Yes: more water means more NaOH','Water isn’t a reactant. Only the moles of oxalic acid decide how much NaOH reacts.'],['Yes: more water means less NaOH','Water isn’t a reactant, so the NaOH needed stays the same.']]],
 ['Why put a white piece of paper under the Erlenmeyer flask?',['To see the faint pink endpoint more easily','White paper makes the <b>faint pink</b> easier to see.'],[['To catch spills','The paper is for seeing color, not catching drips. The faint pink shows up against white.'],['To keep the flask warm','Paper doesn’t matter for temperature. White paper makes the faint pink easier to see.']]],
 ['In this titration, which chemical is the <b>titrant</b> (the one with a known molarity, added from the buret)?',['NaOH (sodium hydroxide)','The <b>titrant</b> is NaOH: it goes in the buret and its molarity is known.'],[['Citric acid','Citric acid is what you are finding (it is in the flask), not what you add from the buret.'],['Oxalic acid','Oxalic acid is weighed into the flask to standardize the NaOH. It isn’t added from the buret.'],['Phenolphthalein','Phenolphthalein is the indicator: just 2–3 drops in the flask.']]],
 ['What is the point of <b>standardizing</b> the NaOH with oxalic acid?',['To find the exact molarity of the NaOH','<b>Standardization</b> finds the NaOH’s exact molarity, using an acid you can weigh precisely.'],[['To make the soda less acidic','Standardizing happens before the soda, with oxalic acid. It finds something about the NaOH.'],['To turn the indicator pink','The pink comes at the endpoint of every titration. Standardizing is about the NaOH itself.'],['To find the mass of the soda','The soda is measured by volume (10.00 mL), not mass, and that is Part II. Standardizing is about the NaOH.']]],
 ['Which flask is used to hold the sample during a titration?',['Erlenmeyer flask','An <b>Erlenmeyer flask</b>: you can swirl it without splashing.'],[['Volumetric flask','A volumetric flask holds one exact volume when filled to its line. You make solutions in it; you don’t pour out a measured amount or titrate in it.'],['Beaker','Beaker marks are rough and it splashes when swirled: good for holding and mixing, not for exact volumes or titrating.'],['Filter flask','A filter flask (side arm) is for vacuum filtration, not titration.']]]];
function prac12bTechniqueQ(){const t=pickNew('p12bTech',P12B_TECH);
 return mc({topic:'tit',video:'titr',prompt:PRAC('12b')+t[0],hint:'Think about the procedure steps in the lab manual.',choices:[[t[1][0],true,t[1][1]],...t[2].map(([w,y])=>[w,false,y])]})}
function prac12aQ(){return pick([prac12aFromPHQ,prac12aToPHQ,prac12aCabbageQ,prac12aStandardsQ,prac12aMassQ])()}
function prac12bQ(){return pick([prac12bStandardizeQ,prac12bCitricQ,prac12bCitricQ,prac12bTechniqueQ,prac12bTechniqueQ])()}
/* blend the new items into the modes */
/* state.prac ('12a'/'12b'): only the lab practical's questions (from a Lab Bench card); otherwise they mix in now and then */
const pracOn=x=>typeof state!=='undefined'&&state.prac===x;
GEN.ph=()=>pracOn('12a')?prac12aQ():(typeof PRELAB!=='undefined'&&PRELAB)||Math.random()<0.25?prelabQ():Math.random()<0.12?prac12aQ():phQ();
GEN.calc=()=>{const r=Math.random();return r<0.07?stomachBloodQ():r<0.17?pick([massPHQ,excessPHQ])():calcModeQ()};
GEN.titrate=()=>pracOn('12b')?prac12bQ():Math.random()<0.08?citricQ():Math.random()<0.12?prac12bQ():titrateQ();
GEN.buffer=()=>Math.random()<0.3?caseQ():bufferQ();
const _topicQ=topicQ;topicQ=function(t){if(t==='buf'&&Math.random()<0.3){const q=caseQ();q.topic='buf';q.lab=null;q.task=null;return q}if(t==='tit'&&Math.random()<0.15){const q=citricQ();q.topic='tit';return q}return _topicQ(t)};
/* ---------- question codes for Dr. Dan's class report (games/stats.html, "Questions to check") ----------
 item: a fixed bank question → bank + a short slug of its stored prompt; a generated question → mode.template (never its random numbers).
 Fixed multiple choice (same stem and choices every time) sends pick/key in the stored choice order and ver = a wording fingerprint.
 Everything else sends outcome buckets (key 0, ver 'out1'): pick 0 right on the first try · 1 wrong · 2 sig figs / decimal places only · 3 shown without a try. */
const Q_BANKS=[['props',PROPS],['phi',PH_IDEAS],['arr',ARR_IDEAS],['tit',TIT_IDEAS],['bi',BUF_IDEAS],['case',CASES]];
const qSlug=(s,n=40)=>String(s).replace(/<[^>]*>/g,' ').normalize('NFKD').toLowerCase().replace(/[^a-z0-9+]+/g,'-').replace(/^-+/,'').slice(0,n).replace(/-+$/,'');
const qBank=(p,n)=>{const f=qSlug(p,999);return f.length<=n?f:f.slice(0,n-8).replace(/-+$/,'')+'-'+f.slice(-7).replace(/^-+/,'')};/* start + end of the prompt, so two prompts that begin alike stay apart */
const qBold=q=>qSlug((String(q.prompt).match(/<b>(.*?)<\/b>/)||[])[1]||'',24);
function qver(stem,choices){let h=2166136261>>>0;const t=String(stem)+'|'+choices.join('|');for(const ch of t){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h.toString(36)}
/* template codes; a function gets the question (for codes that name a fixed bank entry). Q_FIXED: same stem and choices every time → scheme A */
const Q_TEMPLATES={classifyQ:q=>'id.classify.'+qBold(q),familyQ:q=>'id.family.'+qBold(q),strongPickQ:q=>/strong acid/.test(q.prompt)?'id.strongPick.acid':'id.strongPick.base',beakerQ:'id.beaker',ionConcQ:'id.ionConc',
 phColorQ:'ph.indicatorColor',pOHLabQ:'ph.pOHLab',ratioLabQ:'ph.ratioLab',pinkLabQ:'ph.pinkLab',bloodLabQ:'ph.bloodLab',waterLabQ:'ph.waterLab',concClassQ:'ph.concClass',
 cabbageColorQ:'ph.cabbageColor',cabbageMatchQ:'ph.cabbageMatch',massPHQ:'ph.massPH',excessPHQ:'ph.excessPH',stomachBloodQ:'calc.stomachBlood',bloodCalcQ:'calc.bloodPH',
 labelQ:'pairs.label',conjQ:q=>/conjugate base/.test(q.prompt)?'pairs.conj.base':'pairs.conj.acid',arrEqQ:q=>/Arrhenius acid/.test(q.prompt)?'pairs.arrEq.acid':'pairs.arrEq.base',pairPickQ:'pairs.pairPick',defsQ:'pairs.defs',
 titLabQ:'tit.lab',titCalcQ:'tit.calc',neutQ:'tit.neut',metalQ:'tit.metal',massTitQ:'tit.massTit',citricQ:'tit.citric',
 prac12aFromPHQ:'prac.12a.fromPH',prac12aToPHQ:'prac.12a.toPH',prac12aCabbageQ:'prac.12a.cabbage',prac12aStandardsQ:'prac.12a.standards',prac12aMassQ:q=>/HCl/.test(q.prompt)?'prac.12a.acidMass':'prac.12a.baseMass',
 prac12bStandardizeQ:'prac.12b.standardize',prac12bCitricQ:'prac.12b.citric',prac12bTechniqueQ:q=>'prac.12b.technique.'+qSlug(q.prompt.replace(/^<span[^>]*>.*?<\/span>/,''),24),
 bufCompareQ:'buf.compare',bufPartQ:'buf.part',bufCapQ:'buf.capacity',bufBloodQ:'buf.bloodLab',isBufferQ:'buf.isBuffer',abgQ:'buf.abg'};
const Q_FIXED=new Set(['classifyQ','familyQ','pinkLabQ','bloodLabQ','waterLabQ','bufBloodQ']);
Object.keys(Q_TEMPLATES).forEach(n=>{try{const f=globalThis[n],c=Q_TEMPLATES[n];if(typeof f!=='function')return;
 globalThis[n]=function(){const q=f.apply(this,arguments);try{if(q&&!q.item){q.item=typeof c==='function'?c(q):c;if(Q_FIXED.has(n))q.qfix=1}}catch(e){}return q}}catch(e){}});
/* what the ddTrack call adds: ok = counted right; how 'shown' = Show Answer; sel = the chosen option text (multiple choice) */
function qItem(q,ok,how,sel){try{let item=q.item,fixed=!!q.qfix;
 if(q.type==='mc'&&q.choices)for(const [b,L] of Q_BANKS){const e=L.find(e=>e.c===q.choices);if(e){item=b+'.'+qBank(e.p,39-b.length);fixed=true;break}}
 item=String(item||'other').slice(0,40);
 if(fixed&&q.type==='mc'){const ch=q.choices.map(c=>c[0]),p=how==='shown'?-1:ch.indexOf(sel);return {item,pick:p>=0?p:'',key:q.choices.findIndex(c=>c[1]),ver:qver(q.prompt,ch)}}
 return {item,pick:q.fmt1?2:ok?0:how==='shown'?3:1,key:0,ver:'out1'}}catch(e){return {}}}
