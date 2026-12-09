/* node tools/check-mathfmt.js : the OpenStax-style equation pass (shared games/brand/mathfmt.v1.js, MF in src/1-data.js)
   changes the look only. For every generator (and the reference cards) it runs the same transforms the page runs
   (MF.ts on prompt, picture, options, hint, wrong-choice reasons and slips; MF.disp on the worked answer) and fails if
   ddMath.verify finds changed wording or broken tags, a centered line is empty, nested or inside an option,
   or a letter that is not a variable here (an element, unit or phase label) is set in italic. */
const fs=require('fs'),path=require('path'),S=path.join(__dirname,'src');
global.window={};global.matchMedia=undefined;
(0,eval)(fs.readFileSync(path.join(__dirname,'..','..','games','brand','chemparse.v2.js'),'utf8'));
const M=require('../../games/brand/mathfmt.v1.js');window.ddMath=M;global.document={querySelectorAll:()=>[]};/* after the module: the titration task (onTask) touches the page */
global.state={quiz:{plan:[],i:0}};
const src=['1-data.js','2-labs.js','3-questions.js','3b-more.js'].map(f=>fs.readFileSync(path.join(S,f),'utf8')).join('\n;\n');
(0,eval)(src.replace(/^const (\w+)=/gm,'var $1=').replace(/^function (\w+)/gm,'var $1=globalThis.$1=function $1'));
const eng=fs.readFileSync(path.join(S,'4-engine.js'),'utf8'),REF=(0,eval)(eng.slice(eng.indexOf('const REFERENCE=[')+16,eng.indexOf(']];',eng.indexOf('const REFERENCE=['))+2));
let n=0,fails=0,eqs=0,frs=0,its=0;const bad=m=>{if(fails++<30)console.log('FAIL',m)};
function look(before,after,where,block){n++;
 const v=M.verify(before,after);if(v.length)bad(where+': '+v.join('; ')+' :: '+String(before).slice(0,160));
 if(/<span class="dd-eq">(?:<span class="dd-nw">)?\s*<\/span>/.test(after))bad(where+': empty centered line');
 if(!block&&after.includes('dd-eq'))bad(where+': centered line inside a short text/option');
 {const stack=[];let max=0;for(const t of after.match(/<span\b[^>]*>|<\/span>/g)||[]){if(t[1]==="/")stack.pop();else{stack.push(t.includes("dd-eq"));max=Math.max(max,stack.filter(Boolean).length)}}if(max>1)bad(where+": centered line inside a centered line")}
 for(const m of after.matchAll(/<i class="dd-v">([^<]*)<\/i>(.{0,6})/g)){its++;const [_,x,next]=m;
  if(!['x','V','K'].includes(x))bad(where+': italic "'+x+'"');
  if(x==='K'&&!next.startsWith('<sub>w'))bad(where+': italic K outside Kw (potassium?) :: '+after.slice(Math.max(0,m.index-40),m.index+60));}
 eqs+=(after.match(/dd-eq/g)||[]).length;frs+=(after.match(/dd-fr/g)||[]).length}
const gens={...GEN,abg:abgQ,cases:caseQ,stomach:stomachBloodQ,cabColor:cabbageColorQ,cabMatch:cabbageMatchQ,massPH:massPHQ,excessPH:excessPHQ,citric:citricQ,prelab:prelabQ,ionConc:ionConcQ,defs:defsQ,massTit:massTitQ,blood:bloodCalcQ,titLab:titLabQ,titCalc:titCalcQ,neut:neutQ,metal:metalQ,conj:conjQ,arr:arrEqQ,label:labelQ};
Object.keys(TOPICS).forEach(t=>gens['quiz:'+t]=()=>topicQ(t));
for(const [k,g] of Object.entries(gens))for(let i=0;i<400;i++){const q=g();
 if(q.onTask){q.onTask({endV:20+Math.random()*20})}
 for(const [f,t] of [['prompt',q.prompt],['html',q.html],['hint',q.hint],...(q.options||[]).map(o=>['option',o]),...Object.values(q.whys||{}).map(o=>['reason',o]),...(q.slips||[]).map(s=>['slip',s[1]])])if(t)look(t,MF.ts(t),k+' '+f,false);
 if(q.why)look(q.why,MF.disp(q.why),k+' why',true)}
REF.forEach(([t,d])=>look(d,MF.ts(d),'reference '+t,false));
/* hand-picked lines: the slide examples students see most */
for(const [w,want] of [['Water autoionizes a tiny bit. [H⁺] = [OH⁻] = x and x² = 1.0 × 10⁻¹⁴, so x = 1.0 × 10⁻⁷ M.',1],['mol NaOH = 0.150 M × 0.03013 L = 0.00452 mol. 1 : 1, so mol HCl = 0.00452 mol. M = 0.00452 mol ÷ 0.0200 L = <b>0.226 M</b>.',3]]){
 const o=MF.disp(w);look(w,o,'sample',true);const c=(o.match(/<span class="dd-eq">/g)||[]).length;if(c!==want)bad(`sample: ${c} centered lines, want ${want}: ${w}`);if(/\d <span class="dd-nw">× 10/.test(o))bad('sample: a number can wrap inside × 10ⁿ')}
console.log(fails?`❌ ${fails} of ${n} mathfmt checks failed`:`✅ mathfmt: ${n} texts checked (${eqs} centered lines, ${frs} fractions, ${its} italic variables), wording unchanged`);
process.exit(fails?1:0);
