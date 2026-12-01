const levels = [
  {name:'The first cycle',short:'The first cycle',region:'THE CONTROL ROOM',title:'Wake the processor.',subtitle:'Every instruction takes a path.',objective:'Move a value into a register and watch one instruction travel through the CPU.',skill:'Instruction cycle',difficulty:'GENTLE',goal:'Write one instruction that stores a value.',brief:'A message for the CPU',description:'The processor is waiting. Write an instruction that places a value in a register. Run it to see the control unit fetch, decode, and execute your instruction.',hint:'Think about which instruction copies a value into a register.',briefHint:'The register is a small storage location inside the CPU. Choose a value and a register for it.',code:'// Put the value 1 in register R1\nMOV R1, 1',check:s=>/\bmov\s+r1\s*,\s*1\b/.test(s),feedback:'Fetched from instruction memory → decoded as MOV → executed. R1 now holds 1.',stages:['FETCH','DECODE','EXECUTE'],readout:'R1 ← 1'},
  {name:'The silver register',short:'The silver register',region:'THE ALU CHAMBER',title:'Let the ALU add.',subtitle:'Registers hold the values. The ALU does the work.',objective:'Give the ALU a value from a register, combine it with another register value, and save the result.',skill:'Registers + ALU',difficulty:'WANDERING',goal:'Use registers and the ALU to calculate a result.',brief:'Two values, one answer',description:'The ALU works with values supplied by registers. Prepare a value, then use the ALU to combine register inputs and save the result somewhere new.',hint:'An arithmetic instruction reads its inputs from registers and writes its answer to a destination register.',briefHint:'Plan the steps: prepare an input value, perform an arithmetic operation, then keep its result.',code:'// Load a value, then add it to itself\nMOV R1, 4\nADD R2, R1, R1',check:s=>{const mov=s.search(/\bmov\s+r1\s*,\s*4\b/),add=s.search(/\badd\s+r2\s*,\s*r1\s*,\s*r1\b/);return mov>=0&&add>mov},feedback:'The ALU read both inputs from R1, added 4 + 4, and wrote 8 back to R2.',stages:['FETCH','DECODE','EXECUTE','WRITEBACK'],readout:'R1 ← 4   ·   R2 ← 8'},
  {name:'The memory store',short:'Save for later',region:'THE MEMORY STORE',title:'Save a value, bring it back.',subtitle:'Registers are quick. Memory keeps data for later.',objective:'Put a value in a register, save it to memory, then load it back into another register.',skill:'Memory read + write',difficulty:'TWISTING',goal:'Store a value, then load it from memory.',brief:'A note for the journey',description:'Registers are small storage spaces inside the CPU. Main memory can hold data between operations. Move a value from a register into memory, then retrieve it into a different register.',hint:'A store copies register data out to memory. A load brings memory data into a register.',briefHint:'Think about the order: create the value first, store it at an address, then read that same address.',code:'// Save a value to memory, then load it back\nMOV R1, 7\nSTORE R1, [0x10]\nLOAD R2, [0x10]',check:s=>{const mov=s.search(/\bmov\s+r1\s*,\s*7\b/),store=s.search(/\bstore\s+r1\s*,\s*\[0x10\]/),load=s.search(/\bload\s+r2\s*,\s*\[0x10\]/);return mov>=0&&store>mov&&load>store},feedback:'R1 was written to memory at 0x10, then read back into R2. The data survived the trip outside the CPU registers.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'MEM[0x10] → R2'},
  {name:'Memory in the mist',short:'Cache the trail',region:'THE CACHE FOREST',title:'Find the cached path.',subtitle:'Nearby memory can save a long trip.',objective:'Read from one memory location twice and observe how the cache changes the second access.',skill:'Cache hit + miss',difficulty:'WANDERING',goal:'Compare two reads from the same memory location.',brief:'A faster way to remember',description:'The cache keeps recently used memory nearby. Read a location, then access it again and compare the two trips.',hint:'A cache miss brings data closer; a later access to that data may be quicker.',briefHint:'Keep the location consistent so you can compare the first and second access.',code:'// First access: miss, fetch block from memory\nLOAD R1, [0x10]\n// Second access: hit in the cache\nLOAD R1, [0x10]',check:s=>(s.match(/\bload\s+r1\s*,\s*\[0x10\]/g)||[]).length>=2,feedback:'First load: cache miss, block fetched from main memory. Second load: cache hit, value returned faster.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'0x10 · MISS → HIT'},
  {name:'A fork in the code',short:'Choose a branch',region:'THE BRANCHING RIDGE',title:'Choose the branch.',subtitle:'A decision can change the next instructions.',objective:'Set up a comparison so the processor chooses the cabin path when the values match.',skill:'Compare + branch',difficulty:'WILDER',goal:'Compare values and take a conditional branch.',brief:'Two paths at twilight',description:'The processor can compare register values and use the result to choose what happens next. Make the values match, then direct execution toward the cabin.',hint:'A comparison updates condition flags. A conditional branch checks those flags.',briefHint:'The comparison must happen after the values are prepared and before the path is chosen.',code:'// Set equal values and compare them\nMOV R1, 5\nMOV R2, 5\nCMP R1, R2\nBEQ cabin',check:s=>{const r1=s.search(/\bmov\s+r1\s*,\s*5\b/),r2=s.search(/\bmov\s+r2\s*,\s*5\b/),cmp=s.search(/\bcmp\s+r1\s*,\s*r2\b/),branch=s.search(/\bbeq\s+cabin\b/);return r1>=0&&r2>r1&&cmp>r2&&branch>cmp},feedback:'CMP sets the equal flag. BEQ is taken; the processor redirects fetch and flushes instructions from the wrong path.',stages:['FETCH','DECODE','EXECUTE','FLUSH'],readout:'Z = 1   ·   BEQ TAKEN'},
  {name:'The last instruction',short:'Pipeline timing',region:'THE PIPELINE PASS',title:'Keep the pipeline moving.',subtitle:'Dependencies can make an instruction wait.',objective:'Write a short sequence that uses freshly loaded data safely before storing the result.',skill:'Pipeline + RAW hazard',difficulty:'UNTAMED',goal:'Avoid a data hazard in the pipeline.',brief:'A value still on its way',description:'A later instruction needs data that an earlier instruction is still fetching. Arrange your sequence so the data is ready before it is used, then store the result.',hint:'A RAW hazard happens when an instruction reads a value before an earlier instruction writes it.',briefHint:'Check the order carefully: the value must be loaded, become available, then be used before storing.',code:'// LOAD produces R1; the next ADD needs it\nLOAD R1, [0x10]\nNOP\nADD R2, R1, R3\nSTORE R2, [0x14]',check:s=>{const load=s.indexOf('load r1, [0x10]'),nop=s.indexOf('nop'),add=s.indexOf('add r2, r1, r3'),store=s.indexOf('store r2, [0x14]');return load>=0&&nop>load&&add>nop&&store>add},feedback:'The NOP creates one bubble. LOAD writes R1 before ADD reads it, resolving the RAW dependency.',stages:['FETCH','DECODE','STALL','EXECUTE','WRITEBACK'],readout:'RAW: R1   ·   1 BUBBLE'},
];

const $ = id => document.getElementById(id);
const storeKey = 'twilight-trails-cpu-progress-v1';
let progress = loadProgress();
if(progress.completed===levels.length){progress={completed:0};localStorage.setItem(storeKey,JSON.stringify({...progress,version:2}))}
let currentLevel = Math.min(progress.completed, levels.length - 1);
const instructionChoices = [
  [{prompt:'Choose an instruction for the register.',answer:'MOV R1, 1',options:['MOV R1, 2','MOV R2, 1','ADD R1, R1, R1']}],
  [{prompt:'Choose how to prepare a register value.',answer:'MOV R1, 4',options:['MOV R2, 4','MOV R1, 2','LOAD R1, [0x10]']},{prompt:'Choose how the ALU combines register values.',answer:'ADD R2, R1, R1',options:['ADD R1, R2, R2','SUB R2, R1, R1','ADD R2, R1, R2']}],
  [{prompt:'Choose a value to put in a register.',answer:'MOV R1, 7',options:['MOV R1, 9','MOV R2, 7','LOAD R1, [0x10]']},{prompt:'Choose where to save that register value.',answer:'STORE R1, [0x10]',options:['STORE R1, [0x20]','STORE R2, [0x10]','LOAD R1, [0x10]']},{prompt:'Choose how to retrieve the value into another register.',answer:'LOAD R2, [0x10]',options:['LOAD R2, [0x20]','LOAD R1, [0x10]','STORE R2, [0x10]']}],
  [{prompt:'Choose the first memory access.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']},{prompt:'Choose the second memory access.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']}],
  [{prompt:'Choose the first value.',answer:'MOV R1, 5',options:['MOV R1, 3','MOV R2, 5','LOAD R1, [0x10]']},{prompt:'Choose the second value.',answer:'MOV R2, 5',options:['MOV R2, 8','MOV R1, 5','LOAD R2, [0x10]']},{prompt:'Choose how to compare the values.',answer:'CMP R1, R2',options:['ADD R1, R2, R1','CMP R2, R1','SUB R1, R2, R1']},{prompt:'Choose the path to take when they match.',answer:'BEQ cabin',options:['BNE cabin','BGT cabin','JMP cabin']}],
  [{prompt:'Choose the memory instruction that produces the needed value.',answer:'LOAD R1, [0x10]',options:['LOAD R3, [0x10]','LOAD R1, [0x14]','STORE R1, [0x10]']},{prompt:'The next step needs that value. How can you make it wait?',answer:'NOP',options:['ADD R2, R1, R3','MOV R1, 0','STORE R1, [0x10]']},{prompt:'Choose the instruction that uses the loaded value.',answer:'ADD R2, R1, R3',options:['ADD R3, R2, R1','ADD R2, R3, R3','SUB R2, R1, R3']},{prompt:'Choose where to store the result.',answer:'STORE R2, [0x14]',options:['STORE R1, [0x10]','STORE R2, [0x10]','LOAD R2, [0x14]']}]
];
let selectedChoices = [];
let activeOptions = [];
let exampleRevealed = false;
let audioContext = null;
let musicGain = null;
let effectsGain = null;
let soundOn = true;
let musicStep = 0;
let musicTimer = null;
const twilightChords = [
 [164.81,196,246.94,293.66], [130.81,164.81,196,246.94],
 [146.83,220,293.66,329.63], [110,164.81,196,246.94]
];
const twilightMelody = [329.63,392,493.88,392,329.63,293.66,246.94,293.66];

function ensureAudio(){
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass)return false;
 if(audioContext)return true;
 audioContext=new AudioContextClass();
 const master=audioContext.createGain(); master.gain.value=.72; master.connect(audioContext.destination);
 musicGain=audioContext.createGain(); musicGain.gain.value=0; musicGain.connect(master);
 effectsGain=audioContext.createGain(); effectsGain.gain.value=.55; effectsGain.connect(master);
 const lowpass=audioContext.createBiquadFilter(); lowpass.type='lowpass'; lowpass.frequency.value=950; lowpass.connect(musicGain);
 // A slow, warm chord bed gives the forest a calm twilight mood.
 audioContext._twilightOscillators=[];
 twilightChords[0].forEach((frequency,index)=>{
   const oscillator=audioContext.createOscillator(), envelope=audioContext.createGain();
   oscillator.type=index===0?'triangle':'sine'; oscillator.frequency.value=frequency;
   oscillator.detune.value=index%2?3:-3; envelope.gain.value=index===0?.12:.075;
   oscillator.connect(envelope); envelope.connect(lowpass); oscillator.start(); audioContext._twilightOscillators.push(oscillator);
 });
 musicTimer=window.setInterval(tickMusic,1500);
 tickMusic();
 return true;
}
function tickMusic(){
 if(!audioContext||audioContext.state!=='running'||!soundOn)return;
 const now=audioContext.currentTime, chordIndex=Math.floor(musicStep/8)%twilightChords.length;
 if(musicStep%8===0){
   const chord=twilightChords[chordIndex];
   audioContext._twilightOscillators?.forEach((oscillator,index)=>oscillator.frequency.setTargetAtTime(chord[index],now,1.8));
 }
 const frequency=twilightMelody[musicStep%twilightMelody.length];
 const oscillator=audioContext.createOscillator(), envelope=audioContext.createGain(), filter=audioContext.createBiquadFilter();
 oscillator.type='sine'; oscillator.frequency.value=frequency;
 filter.type='lowpass'; filter.frequency.value=1800;
 envelope.gain.setValueAtTime(.0001,now); envelope.gain.exponentialRampToValueAtTime(.035,now+.035); envelope.gain.exponentialRampToValueAtTime(.0001,now+1.05);
 oscillator.connect(filter); filter.connect(envelope); envelope.connect(musicGain); oscillator.start(now); oscillator.stop(now+1.1);
 musicStep++;
}

function setSound(enabled){
 soundOn=enabled;
 const button=$('sound-toggle');
 if(enabled&&ensureAudio()){
   audioContext.resume().then(()=>{
     if(!soundOn)return;
     musicGain.gain.setTargetAtTime(.42,audioContext.currentTime,.8);
     $('sound-label').textContent='Sound on';
   }).catch(()=>{$('sound-label').textContent='Tap for sound'});
   if(audioContext.state!=='running')$('sound-label').textContent='Tap for sound';
 }else if(!enabled&&audioContext){
   musicGain.gain.setTargetAtTime(0,audioContext.currentTime,.25);
 }
 button?.setAttribute('aria-pressed',String(soundOn));
 button?.setAttribute('aria-label',soundOn?'Turn sound off':'Turn sound on');
 if(!soundOn)$('sound-label').textContent='Sound off';
}
function playSound(kind){
 if(!soundOn||!audioContext||audioContext.state!=='running')return;
 const notes={select:[587.33],run:[392,523],success:[523.25,659.25,783.99],error:[220,196]};
 (notes[kind]||[]).forEach((frequency,index)=>{
   const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),start=audioContext.currentTime+index*.11;
   oscillator.type=kind==='error'?'triangle':'sine'; oscillator.frequency.setValueAtTime(frequency,start);
   gain.gain.setValueAtTime(.0001,start); gain.gain.exponentialRampToValueAtTime(kind==='success'?.055:.026,start+.04);
   gain.gain.exponentialRampToValueAtTime(.0001,start+.32); oscillator.connect(gain); gain.connect(effectsGain);
   oscillator.start(start); oscillator.stop(start+.34);
 });
}

function loadProgress(){ try { const p=JSON.parse(localStorage.getItem(storeKey)); const completed=p?.version===2?Math.min(levels.length,p.completed||0):Math.min(2,p?.completed||0); return {completed:Math.max(0,completed)}; } catch { return {completed:0}; } }
function saveProgress(){ localStorage.setItem(storeKey,JSON.stringify({...progress,version:2})); }
function render(){
  const level=levels[currentLevel];
  $('level-name').textContent=level.name; $('level-subtitle').textContent=level.subtitle;
  $('journey-count').textContent=`${String(currentLevel+1).padStart(2,'0')} / ${String(levels.length).padStart(2,'0')}`;
  $('start-button').querySelector('span').textContent=`Start stage ${currentLevel+1}`;
  $('map-region').textContent=level.region; $('mission-title').innerHTML=level.title.replace(' ', ' <br>'); $('mission-number').textContent=String(currentLevel+1).padStart(2,'0');
  $('objective-text').textContent=level.objective; $('skill-label').textContent=level.skill; $('difficulty-label').textContent=level.difficulty;
  $('hint-text').innerHTML=level.hint; $('brief-title').textContent=level.brief; $('brief-copy').textContent=level.description; $('brief-goal').textContent=level.goal; $('brief-hint').innerHTML=level.briefHint;
  $('map-scene').dataset.level=String(currentLevel+1); $('goal-marker').textContent=currentLevel===levels.length-1?'FINISH':currentLevel===4?'CABIN':'LIGHT';
  $('cpu-readout').innerHTML='PC 0x00 <i>·</i> IDLE'; $('pipeline').querySelectorAll('.pipe-stage').forEach(stage=>stage.classList.remove('active','bubble'));
  $('difficulty-dots').querySelectorAll('i').forEach((dot,i)=>dot.classList.toggle('lit',i<=currentLevel));
  $('header-progress').textContent=`${progress.completed} / ${levels.length}`; $('progress-label').textContent=`${progress.completed} of ${levels.length} stages complete`; $('progress-fill').style.width=`${progress.completed/levels.length*100}%`;
  $('level-list').innerHTML=levels.map((item,i)=>{const done=i<progress.completed,unlocked=i<=progress.completed;return `<button class="level-row ${i===currentLevel?'selected':''} ${done?'completed':''}" data-level="${i}" ${unlocked?'':'disabled'}><span class="level-index">${done?'✓':String(i+1).padStart(2,'0')}</span><span class="level-meta"><b>${item.short}</b><small>${['CPU cycle','Registers + ALU','Memory storage','Cache','Branching','Pipeline'][i]}</small></span><span class="level-state">${done?'DONE':unlocked?'NOW':'· · ·'}</span></button>`}).join('');
  $('level-list').querySelectorAll('.level-row').forEach(button=>button.addEventListener('click',()=>{currentLevel=Number(button.dataset.level);playSound('select');render();resetScene()}));
}
function resetScene(){ $('runner').className='runner'; $('scene-caption').textContent='Instructions move through the CPU datapath.'; $('cpu-readout').innerHTML='PC 0x00 <i>·</i> IDLE'; $('pipeline').querySelectorAll('.pipe-stage').forEach(stage=>stage.classList.remove('active','bubble')); $('console').className='console'; $('console').innerHTML='<span class="console-mark">›</span> Your playground is ready when you are.'; }
function prepareChoices(){
 const groups=instructionChoices[currentLevel];
 activeOptions=groups.map(group=>{const options=[group.answer,...group.options];for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}return options});
 selectedChoices=Array(groups.length).fill(-1);
}
function showPipeline(level){
 const map={FETCH:'IF',DECODE:'ID',EXECUTE:'EX',MEMORY:'MEM',WRITEBACK:'WB',FLUSH:'EX',STALL:'ID'};
 const active=new Set(level.stages.map(stage=>map[stage]));
 $('pipeline').querySelectorAll('.pipe-stage').forEach(stage=>{const code=stage.querySelector('span').textContent;stage.classList.toggle('active',active.has(code));stage.classList.toggle('bubble',level.stages.includes('STALL')&&code==='ID')});
 $('cpu-readout').textContent=level.readout;
}
function renderBuilder(){
 const groups=instructionChoices[currentLevel];
 if(activeOptions.length!==groups.length)prepareChoices();
 $('instruction-builder').innerHTML=groups.map((group,i)=>`<section class="choice-step"><b><span>${i+1}</span>${group.prompt}</b><div>${activeOptions[i].map((option,j)=>`<button type="button" class="instruction-choice ${selectedChoices[i]===j?'chosen':''}" data-step="${i}" data-choice="${j}" aria-pressed="${selectedChoices[i]===j}"><code>${option}</code></button>`).join('')}</div></section>`).join('');
 $('instruction-builder').querySelectorAll('.instruction-choice').forEach(button=>button.addEventListener('click',()=>{selectedChoices[Number(button.dataset.step)]=Number(button.dataset.choice);playSound('select');renderBuilder();$('code-editor').value=selectedChoices.map((choice,i)=>choice<0?'':activeOptions[i][choice]).filter(Boolean).join('\n');updateLines()}));
}
function openPlayground(){ $('playground').hidden=false; $('playground-level').textContent=currentLevel+1;prepareChoices();exampleRevealed=false;renderBuilder();$('manual-code').open=false;$('code-editor').value=''; $('run-button').disabled=false;$('run-button').innerHTML='<span>▶</span> Run code'; $('console').className='console'; $('console').innerHTML='<span class="console-mark">›</span> Choose an instruction for each step, then run your code.'; updateLines(); $('playground').scrollIntoView({behavior:'smooth',block:'start'}); }
function updateLines(){const n=$('code-editor').value.split('\n').length;$('line-numbers').innerHTML=Array.from({length:n},(_,i)=>i+1).join('<br>')}
function runCode(){
 if(selectedChoices.some(choice=>choice<0)&&!$('manual-code').open&&!exampleRevealed){$('console').className='console';$('console').innerHTML='<span class="console-mark">›</span> Choose one instruction for every step, or open the code editor to write your own.';return}
 const code=$('code-editor').value.toLowerCase().replace(/\/\/.*$/gm,'');
 const attemptedLevel=currentLevel;
 $('run-button').disabled=true;
 playSound('run');
 $('runner').className='runner moving'; $('console').className='console'; $('console').innerHTML='<span class="console-mark">›</span> Stepping through the processor…'; $('scene-caption').textContent='Instructions move through the CPU datapath.';
 window.setTimeout(()=>{const level=levels[attemptedLevel];if(level.check(code)){playSound('success');$('runner').className='runner success';$('console').className='console success';$('console').innerHTML=`<span class="console-mark">✓</span> ${level.feedback}`;$('scene-caption').textContent=level.readout;showPipeline(level);
   if(attemptedLevel>=progress.completed){progress.completed=Math.min(levels.length,attemptedLevel+1);saveProgress();render();showPipeline(level)}
   const isFinalStage=attemptedLevel===levels.length-1;
   $('run-button').innerHTML=isFinalStage?'✦ Journey complete':'✦ Stage complete — next stage →';
   $('run-button').disabled=isFinalStage;
   if(isFinalStage)window.setTimeout(()=>{if(!$('finish-dialog').open)$('finish-dialog').showModal()},1200);
 }else{playSound('error');$('runner').className='runner';$('console').className='console error';$('console').innerHTML='<span class="console-mark">↻</span> Not quite yet. Check the instruction order and try again.';$('scene-caption').textContent='The processor is waiting for a valid instruction sequence.';$('run-button').disabled=false;}},650);
}
$('start-button').addEventListener('click',openPlayground); $('close-playground').addEventListener('click',()=>$('playground').hidden=true);
$('run-button').addEventListener('click',()=>{if($('run-button').textContent.includes('next stage')){currentLevel=Math.min(progress.completed,levels.length-1);render();resetScene();openPlayground();return}if(progress.completed===levels.length&&$('run-button').textContent.includes('All stages complete'))return;runCode()}); $('code-editor').addEventListener('input',updateLines); $('reset-code').addEventListener('click',()=>{selectedChoices=Array(instructionChoices[currentLevel].length).fill(-1);exampleRevealed=false;renderBuilder();$('code-editor').value='';updateLines();resetScene()}); $('show-solution').addEventListener('click',()=>{exampleRevealed=true;$('code-editor').value=levels[currentLevel].code;updateLines();$('console').className='console';$('console').innerHTML='<span class="console-mark">✧</span> Example revealed. Edit it or run it to see what the CPU does.'});
$('code-editor').addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();runCode()}if(e.key==='Tab'){e.preventDefault();const a=e.target,s=a.selectionStart;a.setRangeText('    ',s,a.selectionEnd,'end');updateLines()}});
$('guide-button').addEventListener('click',()=>$('guide-dialog').showModal());
$('close-guide').addEventListener('click',()=>$('guide-dialog').close());
$('guide-dialog').addEventListener('click',event=>{if(event.target===$('guide-dialog'))$('guide-dialog').close()});
$('sound-toggle').addEventListener('click',()=>setSound(!soundOn));
function requestRestart(){if(!$('restart-confirm').open){$('restart-confirm').showModal();$('restart-cancel').focus()}}
function restartGame(){progress={completed:0};currentLevel=0;saveProgress();selectedChoices=[];activeOptions=[];exampleRevealed=false;$('playground').hidden=true;if($('restart-confirm').open)$('restart-confirm').close();if($('finish-dialog').open)$('finish-dialog').close();render();resetScene();window.scrollTo({top:0,behavior:'smooth'})}
$('restart-game').addEventListener('click',restartGame);
$('restart-top').addEventListener('click',requestRestart);
$('restart-cancel').addEventListener('click',()=>$('restart-confirm').close());
$('restart-confirm-button').addEventListener('click',restartGame);
$('finish-dialog').addEventListener('cancel',event=>event.preventDefault());
$('map-button').addEventListener('click',()=>$('level-list').scrollIntoView({behavior:'smooth',block:'center'}));
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&!$('playground').hidden){e.preventDefault();runCode()}});
render();
setSound(true);
const resumeAudio=()=>{if(soundOn&&audioContext?.state==='suspended')audioContext.resume().then(()=>{if(soundOn)$('sound-label').textContent='Sound on'}).catch(()=>{})};
document.addEventListener('pointerdown',resumeAudio,{passive:true});
document.addEventListener('keydown',resumeAudio);
