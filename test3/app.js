let levels = [
  {name:'The first cycle',short:'The first cycle',region:'THE CONTROL ROOM',title:'Wake the processor.',subtitle:'Every instruction takes a path.',objective:'Use MOV to put the value 1 into register R1.',skill:'Instruction cycle',difficulty:'GENTLE',goal:'Put 1 in R1 using MOV.',brief:'A message for the CPU',description:'The processor is waiting. Write an instruction that places a value in a register. Run it to see the control unit fetch, decode, and execute your instruction.',hint:'Example: MOV R3, 2 puts 2 into R3. Match the register and value in your task.',briefHint:'Registers are named storage spots inside the CPU. Which one does the goal ask you to change?',code:'// Put the value 1 in register R1\nMOV R1, 1',check:s=>/\bmov\s+r1\s*,\s*1\b/.test(s),feedback:'Fetched from instruction memory → decoded as MOV → executed. R1 now holds 1.',stages:['FETCH','DECODE','EXECUTE'],readout:'R1 ← 1'},
  {name:'The silver register',short:'The silver register',region:'THE ALU CHAMBER',title:'Let the ALU add.',subtitle:'Registers hold the values. The ALU does the work.',objective:'Put 4 in R1, then add R1 to itself to produce 8 in R2.',skill:'Registers + ALU',difficulty:'WANDERING',goal:'Produce 8 in R2 by adding R1 to itself after putting 4 in R1.',brief:'Two values, one answer',description:'The ALU works with values supplied by registers. Prepare a value, then use the ALU to combine register inputs and save the result somewhere new.',hint:'Example: MOV R1, 3 followed by ADD R2, R1, R1 adds a prepared value to itself. Adapt the value and destination to your goal.',briefHint:'Check that the arithmetic instruction reads the register you prepared and writes to the requested result register.',code:'// Load a value, then add it to itself\nMOV R1, 4\nADD R2, R1, R1',check:s=>{const mov=s.search(/\bmov\s+r1\s*,\s*4\b/),add=s.search(/\badd\s+r2\s*,\s*r1\s*,\s*r1\b/);return mov>=0&&add>mov},feedback:'The ALU read both inputs from R1, added 4 + 4, and wrote 8 back to R2.',stages:['FETCH','DECODE','EXECUTE','WRITEBACK'],readout:'R1 ← 4   ·   R2 ← 8'},
  {name:'The memory store',short:'Save for later',region:'THE MEMORY STORE',title:'Save a value, bring it back.',subtitle:'Registers are quick. Memory keeps data for later.',objective:'Put a value in a register, save it to memory, then load it back into another register.',skill:'Memory read + write',difficulty:'TWISTING',goal:'Store a value, then load it from memory.',brief:'A note for the journey',description:'Registers are small storage spaces inside the CPU. Main memory can hold data between operations. Move a value from a register into memory, then retrieve it into a different register.',hint:'Example: MOV R3, 2; STORE R3, [0x20]; LOAD R4, [0x20] saves a value and reads it back. Use your task’s value and address.',briefHint:'The read should use the same address as the write. Which address and destination register does your task name?',code:'// Save a value to memory, then load it back\nMOV R1, 7\nSTORE R1, [0x10]\nLOAD R2, [0x10]',check:s=>{const mov=s.search(/\bmov\s+r1\s*,\s*7\b/),store=s.search(/\bstore\s+r1\s*,\s*\[0x10\]/),load=s.search(/\bload\s+r2\s*,\s*\[0x10\]/);return mov>=0&&store>mov&&load>store},feedback:'R1 was written to memory at 0x10, then read back into R2. The data survived the trip outside the CPU registers.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'MEM[0x10] → R2'},
  {name:'Memory in the mist',short:'Cache the trail',region:'THE CACHE FOREST',title:'Find the cached path.',subtitle:'Nearby memory can save a long trip.',objective:'Read address 0x10 into R1 twice and compare the cache results.',skill:'Cache hit + miss',difficulty:'WANDERING',goal:'Read 0x10 into R1 twice: first a miss, then a hit.',brief:'A faster way to remember',description:'The cache keeps recently used memory nearby. Read a location, then access it again and compare the two trips.',hint:'Example: read [0x20], access [0x30], then read [0x20] again. Watch how reusing an address changes the later access.',briefHint:'Use the same location for both reads, with another memory access between them.',code:'// First access: miss, fetch block from memory\nLOAD R1, [0x10]\n// Second access: hit in the cache\nLOAD R1, [0x10]',check:s=>(s.match(/\bload\s+r1\s*,\s*\[0x10\]/g)||[]).length>=2,feedback:'First load: cache miss, block fetched from main memory. Second load: cache hit, value returned faster.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'0x10 · MISS → HIT'},
  {name:'A fork in the code',short:'Choose a branch',region:'THE BRANCHING RIDGE',title:'Choose the branch.',subtitle:'A decision can change the next instructions.',objective:'Set up a comparison so the processor chooses the cabin path when the values match.',skill:'Compare + branch',difficulty:'WILDER',goal:'Compare values and take a conditional branch.',brief:'Two paths at twilight',description:'The processor can compare register values and use the result to choose what happens next. Make the values match, then direct execution toward the cabin.',hint:'Example: compare two equal registers, then use BEQ to take a path. What comparison and branch match your goal?',briefHint:'Set both values before comparing them; place the branch after the comparison.',code:'// Set equal values and compare them\nMOV R1, 5\nMOV R2, 5\nCMP R1, R2\nBEQ cabin',check:s=>{const r1=s.search(/\bmov\s+r1\s*,\s*5\b/),r2=s.search(/\bmov\s+r2\s*,\s*5\b/),cmp=s.search(/\bcmp\s+r1\s*,\s*r2\b/),branch=s.search(/\bbeq\s+cabin\b/);return r1>=0&&r2>r1&&cmp>r2&&branch>cmp},feedback:'CMP sets the equal flag. BEQ is taken; the processor redirects fetch and flushes instructions from the wrong path.',stages:['FETCH','DECODE','EXECUTE','FLUSH'],readout:'Z = 1   ·   BEQ TAKEN'},
  {name:'A value on the way',short:'Pipeline timing',region:'THE PIPELINE PASS',title:'Keep the pipeline moving.',subtitle:'Dependencies can make an instruction wait.',objective:'Write a short sequence that uses freshly loaded data safely before storing the result.',skill:'Pipeline + RAW hazard',difficulty:'UNTAMED',goal:'Avoid a data hazard in the pipeline.',brief:'A value still on its way',description:'A later instruction needs data that an earlier instruction is still fetching. Arrange your sequence so the data is ready before it is used, then store the result.',hint:'Example: LOAD R4, [0x20], independent work, then ADD R5, R4, R6. Keep useful work between a load and its dependent use.',briefHint:'Find an instruction that can run while the load finishes. The dependent operation must still come afterward.',code:'// LOAD produces R1; the next ADD needs it\nLOAD R1, [0x10]\nNOP\nADD R2, R1, R3\nSTORE R2, [0x14]',check:s=>{const load=s.indexOf('load r1, [0x10]'),nop=s.indexOf('nop'),add=s.indexOf('add r2, r1, r3'),store=s.indexOf('store r2, [0x14]');return load>=0&&nop>load&&add>nop&&store>add},feedback:'The NOP creates one bubble. LOAD writes R1 before ADD reads it, resolving the RAW dependency.',stages:['FETCH','DECODE','STALL','EXECUTE','WRITEBACK'],readout:'RAW: R1   ·   1 BUBBLE'},
];

// Keep the original five CPU foundations, then add dedicated memory and
// pipeline chapters. The original load-use lesson becomes Pipeline stage 1.
const pipelineFoundation = levels.pop();
const chapterInfo = [
  {title:'CPU Basics',topic:'CPU components and the fetch-decode-execute cycle',story:'Restore the cabin signal console by routing instructions through the right CPU components.',reward:'Signal restored: the console shows how the instruction moved through the processor.',artifact:{icon:'◈',name:'Processor Core'}},
  {title:'Moving Data',topic:'Registers, loads, stores, and memory addresses',story:'Carry a distress message from a CPU register to the cabin’s memory, then retrieve the right value.',reward:'Message delivered: the value reached its memory address and returned to the CPU.',artifact:{icon:'◇',name:'Memory Crystal'}},
  {title:'Memory Speed',topic:'Cache hits, misses, and locality',story:'Find a shortcut through Cache Forest by reusing nearby data on the ranger’s map.',reward:'Shortcut marked: the cache keeps reused data closer to the processor.',artifact:{icon:'✦',name:'Cache Shard'}},
  {title:'Pipeline Challenges',topic:'Instruction overlap, hazards, forwarding, and branch flushes',story:'Guide the supply convoy over Pipeline Pass by keeping independent work moving and handling dependencies.',reward:'Convoy through: the instruction sequence shows how the pipeline keeps useful work moving.',artifact:{icon:'⚙',name:'Pipeline Gear'}},
  {title:'CPU Capstone',topic:'Trace a program through the CPU and memory',story:'Rebuild the emergency beacon by loading readings, combining them, and storing the final signal.',reward:'Beacon online: the full data path delivered its result to memory.',artifact:{icon:'✧',name:'Trail Beacon'} }
];
const makeLesson = fields => ({region:'THE NIGHT TRAIL',difficulty:'WANDERING',stages:['FETCH','DECODE','EXECUTE','MEMORY','WRITEBACK'],...fields});
const chapterTwoLevels = [
 makeLesson({name:'Addressing the archive',short:'Find the address',region:'THE MEMORY ARCHIVE',title:'Read the right address.',subtitle:'Memory returns the value stored at an address.',objective:'Load the value held at address 0x20 into R1.',skill:'Memory addresses',goal:'Read from address 0x20 into R1.',brief:'A labeled drawer',description:'Each memory address identifies a location. Choose the load that reads the requested location into the requested register.',hint:'Example: LOAD R3, [0x14] reads address 0x14 into R3. Match both the address and destination your task asks for.',briefHint:'A load names where the value comes from and which register receives it. Check both against the goal.',code:'LOAD R1, [0x20]',check:s=>/\bload\s+r1\s*,\s*\[0x20\]/.test(s),feedback:'The address 0x20 selected the stored value, and the memory read placed it in R1.',readout:'MEM[0x20] → R1'}),
 makeLesson({name:'A round trip through memory',short:'Store, then load',region:'THE MEMORY ARCHIVE',title:'Write it, then read it.',subtitle:'A store saves a value; a load retrieves it.',objective:'Put 6 in R3, store it at 0x24, and load it into R4.',skill:'Memory read + write',goal:'Store 6 at 0x24 and retrieve it into R4.',brief:'Leave a note for later',description:'Follow the data from a register to memory and back into another register. The order matters: prepare the value, store it, then load it.',hint:'Example: store R3 at [0x24], then load from [0x24] into R4. Keep the write before the read.',briefHint:'Pick one address for both operations, and use a different destination register for the load.',code:'MOV R3, 6\nSTORE R3, [0x24]\nLOAD R4, [0x24]',check:s=>{const a=s.search(/\bmov\s+r3\s*,\s*6\b/),b=s.search(/\bstore\s+r3\s*,\s*\[0x24\]/),c=s.search(/\bload\s+r4\s*,\s*\[0x24\]/);return a>=0&&b>a&&c>b},feedback:'R3 was saved at 0x24, then the memory read restored 6 in R4.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'MEM[0x24] = 6 → R4'}),
 makeLesson({name:'Nearby pages',short:'Read neighboring data',region:'THE MEMORY ARCHIVE',title:'Read nearby data.',subtitle:'Programs often work with neighboring addresses.',objective:'Load the values at 0x10 and 0x14 into R1 and R2.',skill:'Sequential access',goal:'Read two neighboring memory locations.',brief:'Two pages side by side',description:'Addresses 0x10 and 0x14 identify neighboring words. Read each into a different register so both values are available to the CPU.',hint:'Example: load [0x20] into R3 and [0x24] into R4. These are neighboring word addresses.',briefHint:'Neighboring words are four bytes apart in this game’s examples. Use consecutive addresses and separate registers.',code:'LOAD R1, [0x10]\nLOAD R2, [0x14]',check:s=>/\bload\s+r1\s*,\s*\[0x10\]/.test(s)&&/\bload\s+r2\s*,\s*\[0x14\]/.test(s),feedback:'Both neighboring words were fetched from memory into separate registers.',readout:'MEM[0x10, 0x14] → R1, R2'}),
 makeLesson({name:'The returning page',short:'Reuse cached data',region:'THE CACHE ARCHIVE',title:'Reuse a recent read.',subtitle:'A cache keeps recently used data close to the CPU.',objective:'Read address 0x10, access another address, then read 0x10 again.',skill:'Cache locality',goal:'Recognize a repeated memory access.',brief:'A familiar page',description:'The first access brings a memory block into cache. Reusing the same address can be served from that nearby copy.',hint:'Example: read [0x20], read [0x30], then revisit [0x20]. Compare the first and last accesses.',briefHint:'The middle access should use a different location so the repeated read stands out.',code:'LOAD R1, [0x10]\nLOAD R2, [0x20]\nLOAD R1, [0x10]',check:s=>{const a=s.indexOf('load r1, [0x10]'),b=s.indexOf('load r2, [0x20]'),c=s.lastIndexOf('load r1, [0x10]');return a>=0&&b>a&&c>b},feedback:'The later access reused the recently fetched 0x10 block. Nearby cache data avoids another trip to main memory.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'0x10 · REUSED'}),
 makeLesson({name:'Save the changed value',short:'Update stored data',region:'THE MEMORY ARCHIVE',title:'Keep the new value.',subtitle:'A later read sees the most recent store.',objective:'Store 3 at address 0x14, then load it into R2.',skill:'Memory updates',goal:'Read back the updated value.',brief:'Replace yesterday’s note',description:'Writing to an address changes the value held there. Load from that address afterward to confirm the update.',hint:'Example: write a new value to [0x24], then read [0x24] into another register. Which location is your task updating?',briefHint:'Keep the address consistent across the store and the later load.',code:'MOV R1, 3\nSTORE R1, [0x14]\nLOAD R2, [0x14]',check:s=>{const a=s.search(/\bmov\s+r1\s*,\s*3\b/),b=s.search(/\bstore\s+r1\s*,\s*\[0x14\]/),c=s.search(/\bload\s+r2\s*,\s*\[0x14\]/);return a>=0&&b>a&&c>b},feedback:'The store updated 0x14, and the following load returned the new value to R2.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'MEM[0x14] → R2 = 3'})
];
const chapterThreeLevels = [
 makeLesson({name:'Independent work',short:'Keep work moving',region:'THE PIPELINE PASS',title:'Overlap independent work.',subtitle:'A pipeline works on several instructions at once.',objective:'Load 2 and 3 into registers, then add them into R3.',skill:'Pipeline overlap',goal:'Keep independent instructions flowing.',brief:'Three instructions in motion',description:'A CPU core moves each instruction through fetch, decode, execute, memory, and writeback. The pipeline overlaps different instructions across those stages. Prepare two values, then add them.',hint:'Example: prepare R4 and R5 independently, then add them into R6. Independent setup work can overlap.',briefHint:'Before adding, make sure each input register has its value.',code:'MOV R1, 2\nMOV R2, 3\nADD R3, R1, R2',check:s=>{const a=s.search(/\bmov\s+r1\s*,\s*2\b/),b=s.search(/\bmov\s+r2\s*,\s*3\b/),c=s.search(/\badd\s+r3\s*,\s*r1\s*,\s*r2\b/);return a>=0&&b>a&&c>b},feedback:'The instructions overlap across fetch, decode, execute, memory, and writeback. R3 receives 5.',readout:'R3 ← 5'}),
 makeLesson({name:'Forward the result',short:'Forward a value',region:'THE PIPELINE PASS',title:'Pass data straight ahead.',subtitle:'Forwarding supplies a result before writeback.',objective:'Create 4 in R1, then use it immediately in an ADD to produce 8 in R2.',skill:'Data forwarding',goal:'Use a fresh result without waiting for writeback.',brief:'A shortcut between stages',description:'The pipeline can forward a result directly to the next instruction. That avoids waiting until the value is written back to the register file.',hint:'Example: MOV R3, 6 then ADD R4, R3, R3. The pipeline can forward a fresh result to the next instruction.',briefHint:'Forwarding can send a result straight to the next operation before register writeback.',code:'MOV R1, 4\nADD R2, R1, R1',check:s=>{const a=s.search(/\bmov\s+r1\s*,\s*4\b/),b=s.search(/\badd\s+r2\s*,\s*r1\s*,\s*r1\b/);return a>=0&&b>a},feedback:'Forwarding sent the new R1 value directly to the ALU, so ADD did not need to wait for writeback.',readout:'FORWARD · R2 ← 8'}),
 makeLesson({name:'Clear the wrong path',short:'Flush a branch',region:'THE BRANCHING RIDGE',title:'Redirect after a branch.',subtitle:'A taken branch discards work from the wrong path.',objective:'Set equal values, compare them, then branch to cabin.',skill:'Branch flush',goal:'Make the CPU take the cabin branch.',brief:'The trail splits',description:'A conditional branch changes the instruction path. The processor must discard work fetched from the path it did not take.',hint:'Example: compare two different values, then use BNE for a path taken when they differ. Choose the condition your goal describes.',briefHint:'The branch checks the flags from the most recent comparison, so keep those instructions in order.',code:'MOV R1, 5\nMOV R2, 5\nCMP R1, R2\nBEQ cabin',check:s=>{const a=s.search(/\bmov\s+r1\s*,\s*5\b/),b=s.search(/\bmov\s+r2\s*,\s*5\b/),c=s.search(/\bcmp\s+r1\s*,\s*r2\b/),d=s.search(/\bbeq\s+cabin\b/);return a>=0&&b>a&&c>b&&d>c},feedback:'The equal flag was set, BEQ redirected fetch, and wrong-path instructions were flushed.',stages:['FETCH','DECODE','EXECUTE','FLUSH'],readout:'BEQ TAKEN · FLUSH'}),
 makeLesson({name:'Avoid the long wait',short:'Schedule around a load',region:'THE PIPELINE PASS',title:'Fill the load delay.',subtitle:'Independent work can keep the pipeline busy.',objective:'Load R1 from 0x20, prepare 1 in R5, then add into R6.',skill:'Hazard scheduling',goal:'Schedule independent work before the dependent ADD.',brief:'Use the waiting time',description:'A load brings data from the memory hierarchy into a CPU register. If the next instruction needs that value too soon, the pipeline waits. Schedule independent work between them so the core can keep moving.',hint:'Example: LOAD R1, [0x20], MOV R5, 1, then ADD R6, R1, R5.',briefHint:'The MOV must set R5 after the load and before the ADD that uses R1 and R5.',code:'LOAD R1, [0x20]\nMOV R5, 1\nADD R6, R1, R5',check:s=>{const a=s.search(/\bload\s+r1\s*,\s*\[0x20\]/),b=s.search(/\bmov\s+r5\s*,\s*1\b/),c=s.search(/\badd\s+r6\s*,\s*r1\s*,\s*r5\b/);return a>=0&&b>a&&c>b},feedback:'MOV R5, 1 is independent of the load, giving it time to reach R1 before ADD writes the sum to R6.',readout:'LOAD R1 · MOV R5 · ADD R6'})
];
const stagesPerChapter=5;
const chapterStart=chapter=>chapter*stagesPerChapter;
const chapterOfLevel=index=>Math.floor(index/stagesPerChapter);

const $ = id => document.getElementById(id);
const storeKey = 'twilight-trails-test2-progress-v1';
let progress = loadProgress();
let currentChapter = Math.min(progress.currentChapter,progress.unlockedChapters-1);
let currentLevel = chapterStart(currentChapter)+Math.min(progress.completedByChapter[currentChapter],stagesPerChapter-1);
let instructionChoices = [
  [{prompt:'Choose an instruction for the register.',answer:'MOV R1, 1',options:['MOV R1, 2','MOV R2, 1','ADD R1, R1, R1']}],
  [{prompt:'Choose how to prepare a register value.',answer:'MOV R1, 4',options:['MOV R2, 4','MOV R1, 2','LOAD R1, [0x10]']},{prompt:'Choose how the ALU combines register values.',answer:'ADD R2, R1, R1',options:['ADD R1, R2, R2','SUB R2, R1, R1','ADD R2, R1, R2']}],
  [{prompt:'Choose a value to put in a register.',answer:'MOV R1, 7',options:['MOV R1, 9','MOV R2, 7','LOAD R1, [0x10]']},{prompt:'Choose where to save that register value.',answer:'STORE R1, [0x10]',options:['STORE R1, [0x20]','STORE R2, [0x10]','LOAD R1, [0x10]']},{prompt:'Choose how to retrieve the value into another register.',answer:'LOAD R2, [0x10]',options:['LOAD R2, [0x20]','LOAD R1, [0x10]','STORE R2, [0x10]']}],
  [{prompt:'Choose the first memory access.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']},{prompt:'Choose the second memory access.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']}],
  [{prompt:'Choose the first value.',answer:'MOV R1, 5',options:['MOV R1, 3','MOV R2, 5','LOAD R1, [0x10]']},{prompt:'Choose the second value.',answer:'MOV R2, 5',options:['MOV R2, 8','MOV R1, 5','LOAD R2, [0x10]']},{prompt:'Choose how to compare the values.',answer:'CMP R1, R2',options:['ADD R1, R2, R1','CMP R1, R1','SUB R1, R2, R1']},{prompt:'Choose the path to take when they match.',answer:'BEQ cabin',options:['BNE cabin','BGT cabin','JMP cabin']}],
  [{prompt:'Choose the memory instruction that produces the needed value.',answer:'LOAD R1, [0x10]',options:['LOAD R3, [0x10]','LOAD R1, [0x14]','STORE R1, [0x10]']},{prompt:'The next step needs that value. How can you make it wait?',answer:'NOP',options:['ADD R2, R1, R3','MOV R1, 0','STORE R1, [0x10]']},{prompt:'Choose the instruction that uses the loaded value.',answer:'ADD R2, R1, R3',options:['ADD R3, R2, R1','ADD R2, R3, R3','SUB R2, R1, R3']},{prompt:'Choose where to store the result.',answer:'STORE R2, [0x14]',options:['STORE R1, [0x10]','STORE R2, [0x10]','LOAD R2, [0x14]']}]
];
const foundationChoices=instructionChoices;
const chapterTwoChoices=[
 [{prompt:'Choose the requested memory read.',answer:'LOAD R1, [0x20]',options:['LOAD R2, [0x20]','LOAD R1, [0x10]','STORE R1, [0x20]']}],
 [{prompt:'Prepare 6 in R3.',answer:'MOV R3, 6',options:['MOV R4, 6','MOV R3, 9','LOAD R3, [0x24]']},{prompt:'Save it at 0x24.',answer:'STORE R3, [0x24]',options:['STORE R3, [0x20]','STORE R4, [0x24]','LOAD R3, [0x24]']},{prompt:'Read it into R4.',answer:'LOAD R4, [0x24]',options:['LOAD R3, [0x24]','LOAD R4, [0x20]','STORE R4, [0x24]']}],
 [{prompt:'Read the first word.',answer:'LOAD R1, [0x10]',options:['LOAD R2, [0x10]','LOAD R1, [0x14]','STORE R1, [0x10]']},{prompt:'Read its neighbor.',answer:'LOAD R2, [0x14]',options:['LOAD R1, [0x14]','LOAD R2, [0x20]','STORE R2, [0x14]']}],
 [{prompt:'Read address 0x10.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']},{prompt:'Access another address.',answer:'LOAD R2, [0x20]',options:['LOAD R2, [0x10]','LOAD R1, [0x14]','STORE R2, [0x20]']},{prompt:'Reuse the first address.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']}],
 [{prompt:'Put 3 in R1.',answer:'MOV R1, 3',options:['MOV R2, 3','MOV R1, 9','LOAD R1, [0x14]']},{prompt:'Update address 0x14.',answer:'STORE R1, [0x14]',options:['STORE R1, [0x10]','STORE R2, [0x14]','LOAD R1, [0x14]']},{prompt:'Read the updated value into R2.',answer:'LOAD R2, [0x14]',options:['LOAD R1, [0x14]','LOAD R2, [0x10]','STORE R2, [0x14]']}]
];
const chapterThreeMemoryLevels = [
 makeLesson({name:'Cold start',short:'First cache read',region:'THE CACHE FOREST',title:'Fetch the first copy.',subtitle:'A cache miss brings data closer to the CPU.',objective:'Read address 0x10 and identify the first access as a miss.',skill:'Cache miss',goal:'Read address 0x10.',brief:'The first trip',description:'The CPU checks its small, fast cache before RAM. If the requested data is not there, the read misses and brings a copy into cache.',hint:'Example: a first read from [0x20] can miss. Use the address named in this task.',briefHint:'This stage starts with an empty cache, so the first read must fetch its data from RAM.',code:'LOAD R1, [0x10]',check:s=>/\bload\s+r1\s*,\s*\[0x10\]/.test(s),feedback:'The first read missed in cache. The CPU fetched the word from RAM and kept a nearby copy.',readout:'0x10 · MISS'}),
 makeLesson({name:'A familiar address',short:'Cache reuse',region:'THE CACHE FOREST',title:'Read it again.',subtitle:'Recently used data may be waiting in cache.',objective:'Read address 0x10 twice and compare the accesses.',skill:'Cache hit',goal:'Access the same address twice.',brief:'A shorter return trip',description:'After the first miss, the cache holds a copy of the requested word. Repeating the same address can be a hit, avoiding another RAM access.',hint:'Example: load [0x20] twice. Keep the address identical for both reads.',briefHint:'The cache is warmed by the first read; the repeated address should reuse that copy.',code:'LOAD R1, [0x10]\nLOAD R1, [0x10]',check:s=>(s.match(/\bload\s+r1\s*,\s*\[0x10\]/g)||[]).length>=2,feedback:'The first load missed and filled the cache. The second load hit and reused the cached word.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'0x10 · MISS → HIT'}),
 makeLesson({name:'Nearby words',short:'Use locality',region:'THE CACHE FOREST',title:'Use nearby data.',subtitle:'Neighboring words may share a fetched cache block.',objective:'Read 0x10, its neighbor 0x14, then 0x10 again.',skill:'Spatial locality',goal:'Observe miss → neighbor hit → repeat hit.',brief:'Two words, one neighborhood',description:'Programs often use nearby addresses. In this game’s cache model, reading a word also brings its neighboring word into the same block.',hint:'Read [0x10], then neighboring [0x14], then revisit [0x10].',briefHint:'Use a new destination register for each load so you can track all three values.',code:'LOAD R1, [0x10]\nLOAD R2, [0x14]\nLOAD R3, [0x10]',check:s=>/\bload\s+r1\s*,\s*\[0x10\]/.test(s)&&/\bload\s+r2\s*,\s*\[0x14\]/.test(s)&&/\bload\s+r3\s*,\s*\[0x10\]/.test(s),feedback:'The first 0x10 read misses; its neighbor at 0x14 and the repeated 0x10 read hit in the fetched block.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'0x10 · MISS → 0x14 · HIT → 0x10 · HIT'}),
 makeLesson({name:'Return after another read',short:'Keep useful data close',region:'THE CACHE FOREST',title:'Reuse a cached word.',subtitle:'An intervening read does not always evict a recent word.',objective:'Read 0x10, access 0x20, then reuse 0x10.',skill:'Temporal locality',goal:'Return to a recently used address.',brief:'A familiar trail',description:'Caches keep copies of recently used data, subject to their capacity. This simplified cache holds both blocks while you access another address.',hint:'Example: read [0x20], then [0x30], then revisit [0x20].',briefHint:'The first and last loads should use the same address; the middle load should use another.',code:'LOAD R1, [0x10]\nLOAD R2, [0x20]\nLOAD R1, [0x10]',check:s=>{const a=s.indexOf('load r1, [0x10]'),b=s.indexOf('load r2, [0x20]'),c=s.lastIndexOf('load r1, [0x10]');return a>=0&&b>a&&c>b},feedback:'The final access reused the cached 0x10 block. The 0x20 access did not evict it in this model.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'0x10 · REUSED'}),
 makeLesson({name:'Keep the hot word',short:'Follow a hot address',region:'THE CACHE FOREST',title:'Find the repeated word.',subtitle:'Frequent reuse makes cache hits valuable.',objective:'Read 0x10 three times with other addresses between accesses.',skill:'Cache reuse',goal:'Recognize repeated accesses in a trace.',brief:'A well-traveled path',description:'A hot word is used repeatedly. Track its first miss and later hits while other addresses are read.',hint:'Example pattern: A, B, A, C, A. Use 0x10 for A and different addresses for B and C.',briefHint:'The same target address should appear three times; use other addresses between its reads.',code:'LOAD R1, [0x10]\nLOAD R2, [0x20]\nLOAD R1, [0x10]\nLOAD R3, [0x30]\nLOAD R1, [0x10]',check:s=>{const a=(s.match(/\bload\s+r1\s*,\s*\[0x10\]/g)||[]).length;return a>=3&&/\bload\s+r2\s*,\s*\[0x20\]/.test(s)&&/\bload\s+r3\s*,\s*\[0x30\]/.test(s)},feedback:'The first 0x10 read misses; later 0x10 reads hit while the block remains cached. The other loads test locality.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'0x10 · MISS → HIT → HIT'})
];
const capstoneLevels = [
 makeLesson({name:'Prepare and calculate',short:'Run the ALU path',region:'THE CPU TRAILHEAD',title:'Calculate with registers.',subtitle:'The CPU reads operands, uses the ALU, and writes a result.',objective:'Put 2 in R1, then add R1 to itself into R2.',skill:'Register + ALU path',goal:'Calculate 4 using the ALU.',brief:'Two steps to a result',description:'Prepare an operand in a CPU register, then send it to the ALU. The result returns to a destination register.',hint:'Example: MOV R3, 3 followed by ADD R4, R3, R3. Use the value and destination named in this task.',briefHint:'MOV prepares the source register; ADD reads it twice and writes the result elsewhere.',code:'MOV R1, 2\nADD R2, R1, R1',check:s=>{const a=s.search(/\bmov\s+r1\s*,\s*2\b/),b=s.search(/\badd\s+r2\s*,\s*r1\s*,\s*r1\b/);return a>=0&&b>a},feedback:'R1 holds 2. The ALU adds 2 + 2 and writes 4 to R2.',stages:['FETCH','DECODE','EXECUTE','WRITEBACK'],readout:'R2 ← 4'}),
 makeLesson({name:'Save and retrieve',short:'Round-trip a value',region:'THE CPU TRAILHEAD',title:'Send data through memory.',subtitle:'A store writes a word; a load reads it back.',objective:'Store 7 at 0x10, then load it into R2.',skill:'Load + store',goal:'Retrieve the value you stored.',brief:'A complete memory trip',description:'Follow one value from a register to RAM and back. The store and load must use the same address.',hint:'Example: MOV R3, 4; STORE R3, [0x20]; LOAD R4, [0x20]. Adapt the value, address, and destination.',briefHint:'Create the value first, store it, then load that same address into another register.',code:'MOV R1, 7\nSTORE R1, [0x10]\nLOAD R2, [0x10]',check:s=>{const a=s.search(/\bmov\s+r1\s*,\s*7\b/),b=s.search(/\bstore\s+r1\s*,\s*\[0x10\]/),c=s.search(/\bload\s+r2\s*,\s*\[0x10\]/);return a>=0&&b>a&&c>b},feedback:'The store placed 7 at 0x10, and the load returned that word to R2.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'MEM[0x10] → R2 = 7'}),
 makeLesson({name:'Follow the cached path',short:'Revisit a word',region:'THE CPU TRAILHEAD',title:'Reuse a memory block.',subtitle:'A repeated address can turn a miss into a hit.',objective:'Read 0x10, access 0x20, then read 0x10 again.',skill:'Cache reuse',goal:'Identify the reused access.',brief:'Read, detour, return',description:'The first read can bring a block into cache. After a different access, return to the first address and observe reuse.',hint:'Example: load [0x20], load [0x30], then revisit [0x20].',briefHint:'Use one address for the first and last loads, with a different address between them.',code:'LOAD R1, [0x10]\nLOAD R2, [0x20]\nLOAD R1, [0x10]',check:s=>{const a=s.indexOf('load r1, [0x10]'),b=s.indexOf('load r2, [0x20]'),c=s.lastIndexOf('load r1, [0x10]');return a>=0&&b>a&&c>b},feedback:'The first 0x10 access misses; the last can hit because its block is still cached.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'0x10 · MISS → HIT'}),
 makeLesson({name:'Schedule the load',short:'Avoid a load stall',region:'THE CPU TRAILHEAD',title:'Keep the pipeline moving.',subtitle:'Independent work can run while a load finishes.',objective:'Load R1, prepare R3 independently, then add R1 and R3 into R2.',skill:'Load-use scheduling',goal:'Place independent work before the dependent ADD.',brief:'Use the waiting time',description:'A load may not produce its value in time for the next instruction. An independent MOV gives the load time to advance before ADD reads R1.',hint:'Example: LOAD R4, [0x20], MOV R6, 1, then ADD R5, R4, R6.',briefHint:'Keep the load first, put independent work in the middle, and use the loaded value afterward.',code:'LOAD R1, [0x10]\nMOV R3, 2\nADD R2, R1, R3',check:s=>{const a=s.search(/\bload\s+r1\s*,\s*\[0x10\]/),b=s.search(/\bmov\s+r3\s*,\s*2\b/),c=s.search(/\badd\s+r2\s*,\s*r1\s*,\s*r3\b/);return a>=0&&b>a&&c>b},feedback:'The MOV is independent of LOAD, so it fills the delay. Forwarding supplies the loaded value to ADD.',readout:'LOAD · MOV · ADD'}),
 makeLesson({name:'Complete the route',short:'Trace the full program',region:'THE CPU TRAILHEAD',title:'Finish the CPU route.',subtitle:'Combine registers, memory, the ALU, and pipeline scheduling.',objective:'Load 4 from 0x10 and 6 from 0x14, add them, and store 10 at 0x18.',skill:'CPU datapath capstone',goal:'Store the sum 10 at 0x18.',brief:'Two values, one result',description:'Load two neighboring values into separate registers, add them in the ALU, then store the sum at a third address.',hint:'Example: LOAD R1, [0x10]; LOAD R2, [0x14]; ADD R3, R1, R2; STORE R3, [0x18]. ',briefHint:'Load both values into separate registers, add them into R3, then store R3 at 0x18.',code:'LOAD R1, [0x10]\nLOAD R2, [0x14]\nADD R3, R1, R2\nSTORE R3, [0x18]',check:s=>{const a=s.search(/\bload\s+r1\s*,\s*\[0x10\]/),b=s.search(/\bload\s+r2\s*,\s*\[0x14\]/),c=s.search(/\badd\s+r3\s*,\s*r1\s*,\s*r2\b/),d=s.search(/\bstore\s+r3\s*,\s*\[0x18\]/);return a>=0&&b>a&&c>b&&d>c},feedback:'The loads put 4 and 6 in R1 and R2. The ALU adds them into R3, and STORE writes 10 to 0x18.',stages:['FETCH','DECODE','EXECUTE','MEMORY','WRITEBACK'],readout:'MEM[0x18] = 10'})
];
levels=[...levels,...chapterTwoLevels,...chapterThreeMemoryLevels,pipelineFoundation,...chapterThreeLevels,...capstoneLevels];
const chapterThreeChoices=[
 [{prompt:'Choose independent work for the first register.',answer:'MOV R1, 2',options:['MOV R2, 2','LOAD R1, [0x10]','ADD R1, R1, R1']},{prompt:'Prepare the second value.',answer:'MOV R2, 3',options:['MOV R1, 3','LOAD R2, [0x14]','ADD R2, R1, R1']},{prompt:'Add both values into R3.',answer:'ADD R3, R1, R2',options:['ADD R2, R1, R1','SUB R3, R1, R2','ADD R3, R2, R2']}],
 [{prompt:'Create the value that will be forwarded.',answer:'MOV R1, 4',options:['MOV R2, 4','MOV R1, 2','LOAD R1, [0x10]']},{prompt:'Use R1 immediately in the ALU.',answer:'ADD R2, R1, R1',options:['ADD R1, R2, R2','SUB R2, R1, R1','ADD R2, R1, R2']}],
 [{prompt:'Set the first value.',answer:'MOV R1, 5',options:['MOV R1, 3','MOV R2, 5','LOAD R1, [0x10]']},{prompt:'Set an equal value.',answer:'MOV R2, 5',options:['MOV R2, 8','MOV R1, 5','LOAD R2, [0x10]']},{prompt:'Compare the registers.',answer:'CMP R1, R2',options:['ADD R1, R2, R1','CMP R1, R1','SUB R1, R2, R1']},{prompt:'Take the path when equal.',answer:'BEQ cabin',options:['BNE cabin','BGT cabin','JMP cabin']}],
 [{prompt:'Load the value from 0x20.',answer:'LOAD R1, [0x20]',options:['LOAD R1, [0x10]','LOAD R5, [0x20]','STORE R1, [0x20]']},{prompt:'Schedule independent work in R5.',answer:'MOV R5, 1',options:['MOV R1, 1','ADD R6, R1, R5','STORE R5, [0x20]']},{prompt:'Add into R6.',answer:'ADD R6, R1, R5',options:['ADD R5, R6, R1','ADD R6, R5, R5','SUB R6, R1, R5']}]
];
const memorySpeedChoices=[
 [{prompt:'Read the address for the first time.',answer:'LOAD R1, [0x10]',options:['LOAD R2, [0x10]','LOAD R1, [0x20]','STORE R1, [0x10]']}],
 [{prompt:'Make the first read.',answer:'LOAD R1, [0x10]',options:['LOAD R2, [0x10]','LOAD R1, [0x20]','STORE R1, [0x10]']},{prompt:'Read the same address again.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']}],
 [{prompt:'Read 0x10.',answer:'LOAD R1, [0x10]',options:['LOAD R2, [0x10]','LOAD R1, [0x14]','STORE R1, [0x10]']},{prompt:'Read neighboring 0x14.',answer:'LOAD R2, [0x14]',options:['LOAD R1, [0x14]','LOAD R2, [0x20]','STORE R2, [0x14]']},{prompt:'Revisit 0x10.',answer:'LOAD R3, [0x10]',options:['LOAD R3, [0x20]','LOAD R1, [0x10]','STORE R3, [0x10]']}],
 [{prompt:'Read 0x10.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']},{prompt:'Access another address.',answer:'LOAD R2, [0x20]',options:['LOAD R2, [0x10]','LOAD R1, [0x14]','STORE R2, [0x20]']},{prompt:'Return to 0x10.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']}],
 [{prompt:'Read the hot word.',answer:'LOAD R1, [0x10]',options:['LOAD R2, [0x10]','LOAD R1, [0x20]','STORE R1, [0x10]']},{prompt:'Read another word.',answer:'LOAD R2, [0x20]',options:['LOAD R2, [0x30]','LOAD R1, [0x20]','STORE R2, [0x20]']},{prompt:'Reuse the hot word.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']},{prompt:'Read a third word.',answer:'LOAD R3, [0x30]',options:['LOAD R3, [0x20]','LOAD R1, [0x30]','STORE R3, [0x30]']},{prompt:'Reuse the hot word again.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x30]','LOAD R2, [0x10]','STORE R1, [0x10]']}]
];
const capstoneChoices=[
 [{prompt:'Prepare the operand.',answer:'MOV R1, 2',options:['MOV R2, 2','MOV R1, 4','LOAD R1, [0x10]']},{prompt:'Add it to itself.',answer:'ADD R2, R1, R1',options:['ADD R1, R2, R2','SUB R2, R1, R1','ADD R2, R1, R2']}],
 [{prompt:'Prepare the value.',answer:'MOV R1, 7',options:['MOV R2, 7','MOV R1, 5','LOAD R1, [0x10]']},{prompt:'Store it at 0x10.',answer:'STORE R1, [0x10]',options:['STORE R1, [0x14]','STORE R2, [0x10]','LOAD R1, [0x10]']},{prompt:'Load it into R2.',answer:'LOAD R2, [0x10]',options:['LOAD R1, [0x10]','LOAD R2, [0x14]','STORE R2, [0x10]']}],
 memorySpeedChoices[3],
 [{prompt:'Load the value from 0x10.',answer:'LOAD R1, [0x10]',options:['LOAD R2, [0x10]','LOAD R1, [0x14]','STORE R1, [0x10]']},{prompt:'Schedule independent work in R3.',answer:'MOV R3, 2',options:['MOV R1, 2','ADD R2, R1, R3','STORE R3, [0x10]']},{prompt:'Add into R2.',answer:'ADD R2, R1, R3',options:['ADD R3, R2, R1','ADD R2, R3, R3','SUB R2, R1, R3']}],
 [{prompt:'Load the first value (4).',answer:'LOAD R1, [0x10]',options:['LOAD R3, [0x10]','LOAD R1, [0x14]','STORE R1, [0x10]']},{prompt:'Load the second value (6).',answer:'LOAD R2, [0x14]',options:['LOAD R1, [0x14]','LOAD R2, [0x10]','STORE R2, [0x14]']},{prompt:'Add the values into R3.',answer:'ADD R3, R1, R2',options:['ADD R2, R1, R2','SUB R3, R1, R2','ADD R3, R2, R2']},{prompt:'Store the sum at 0x18.',answer:'STORE R3, [0x18]',options:['STORE R2, [0x18]','STORE R3, [0x14]','LOAD R3, [0x18]']}]
];
instructionChoices=[...foundationChoices.slice(0,5),...chapterTwoChoices,...memorySpeedChoices,foundationChoices[5],...chapterThreeChoices,...capstoneChoices];
const challengeFormats={
 0:{tag:'PREDICT OUTPUT',prompts:['Which output leaves R1 holding 1?'],labels:[['R1 = 1','R1 = 2','R2 = 1','R1 stays unchanged']]},
 4:{tag:'BRANCH DECISION'},
 19:{tag:'CHOOSE A SCHEDULE'}
};
const initialChoices=instructionChoices;
Object.entries(challengeFormats).forEach(([stage,format])=>{
 const groups=initialChoices[Number(stage)];
 groups.forEach((group,index)=>{if(format.prompts?.[index])group.prompt=format.prompts[index];if(format.labels?.[index])group.displayOptions=format.labels[index]});
});
const uniqueChoicePrompts=[
 ['Which output leaves R1 holding 1?'],
 ['Put 4 in R1.','Add R1 to itself and write the result into R2.'],
 ['Put 7 in R1.','Store R1 at address 0x10.','Load address 0x10 into R2.'],
 ['Load address 0x10 into R1 for the first access.','Load address 0x10 into R1 again.'],
 ['Put 5 in R1.','Put 5 in R2.','Compare R1 with R2.','After the comparison, branch to cabin only if the values are equal.'],
 ['Load address 0x20 into R1.'],
 ['Put 6 in R3.','Store R3 at address 0x24.','Load address 0x24 into R4.'],
 ['Load address 0x10 into R1.','Load neighboring address 0x14 into R2.'],
 ['Load address 0x10 into R1.','Load address 0x20 into R2.','Read address 0x10 into R1 again.'],
 ['Put 3 in R1.','Store R1 at address 0x14.','Load address 0x14 into R2.'],
 ['Read address 0x10 into R1 for its first access.'],
 ['Read address 0x10 into R1 for its first access.','Read address 0x10 into R1 again.'],
 ['Read address 0x10 into R1.','Read neighboring address 0x14 into R2.','Read address 0x10 into R3.'],
 ['Read address 0x10 into R1.','Read address 0x20 into R2.','Read address 0x10 into R1 again.'],
 ['Read address 0x10 into R1.','Read address 0x20 into R2.','Read address 0x10 into R1 again.','Read address 0x30 into R3.','Read address 0x10 into R1 again.'],
 ['Load address 0x10 into R1.','Insert a NOP directly after the load.','Add R1 and R3 into R2 after the NOP.','Store R2 at address 0x14.'],
 ['Put 2 in R1.','Put 3 in R2.','Add R1 and R2 into R3.'],
 ['Put 4 in R1.','Add R1 to itself and write the result into R2.'],
 ['Put 5 in R1.','Put 5 in R2.','Compare R1 with R2.','After the comparison, branch to cabin only if the values are equal.'],
 ['Load address 0x20 into R1.','While the load completes, put 1 in R5.','Add R1 and R5 into R6.'],
 ['Put 2 in R1.','Add R1 to itself and write the result into R2.'],
 ['Put 7 in R1.','Store R1 at address 0x10.','Load address 0x10 into R2.'],
 ['Read address 0x10 into R1.','Read address 0x20 into R2.','Read address 0x10 into R1 again.'],
 ['Load address 0x10 into R1.','While the load completes, put 2 in R3.','Add R1 and R3 into R2.'],
 ['Load address 0x10 into R1.','Load address 0x14 into R2.','Add R1 and R2 into R3.','Store R3 at address 0x18.']
];
instructionChoices.forEach((groups,stage)=>groups.forEach((group,step)=>{group.prompt=uniqueChoicePrompts[stage][step]}));
let selectedChoices = [];
let activeOptions = [];
let activeLabels = [];
let failedAttempts = 0;
let hintsUsed = 0;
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

function loadProgress(){
 try{
  const p=JSON.parse(localStorage.getItem(storeKey));
  if(p?.version===5&&Array.isArray(p.completedByChapter)){
   const completedByChapter=Array.from({length:5},(_,i)=>Math.max(0,Math.min(5,p.completedByChapter[i]||0)));
   const artifacts=Array.isArray(p.artifacts)?p.artifacts.filter(i=>Number.isInteger(i)&&i>=0&&i<5):completedByChapter.map((count,i)=>count===5?i:-1).filter(i=>i>=0);
   return {completedByChapter,unlockedChapters:Math.max(1,Math.min(5,p.unlockedChapters||1)),currentChapter:Math.max(0,Math.min(4,p.currentChapter||0)),markers:p.markers||{},starsByStage:Array.from({length:levels.length},(_,i)=>Math.max(0,Math.min(3,Number(p.starsByStage?.[i])||0))),artifacts:[...new Set(artifacts)]};
  }
  const legacy=Math.max(0,Math.min(6,p?.completed||0));
  const completedByChapter=[Math.min(5,legacy),0,0,0,0];
  return {completedByChapter,unlockedChapters:legacy>=5?2:1,currentChapter:0,markers:{},starsByStage:Array(levels.length).fill(0),artifacts:legacy>=5?[0]:[]};
 }catch{return {completedByChapter:[0,0,0,0,0],unlockedChapters:1,currentChapter:0,markers:{},starsByStage:Array(levels.length).fill(0),artifacts:[]}}
}
function saveProgress(){progress.currentChapter=currentChapter;localStorage.setItem(storeKey,JSON.stringify({...progress,version:5}));}
function awardMarker(stage,name){progress.markers||={};progress.markers[stage]=[...new Set([...(progress.markers[stage]||[]),name])];saveProgress()}
function totalStars(){return (progress.starsByStage||[]).reduce((sum,value)=>sum+(Number(value)||0),0)}
function renderWorldScore(){const relics=progress.artifacts?.length||0;$('world-score').textContent=`★ ${totalStars()}/75 · Relics ${relics}/5`; $('world-score').setAttribute('aria-label',`View relic collection. ${relics} of 5 relics recovered.`)}
function renderRelicCollection(){
 $('relic-list').innerHTML=chapterInfo.map((chapter,index)=>{const found=progress.artifacts?.includes(index);return `<article class="relic-card ${found?'collected':'uncollected'}"><span class="relic-card-icon" aria-hidden="true">${chapter.artifact.icon}</span><span><b>${chapter.artifact.name}</b><small>${chapter.title}</small></span><strong>${found?'Recovered':'Not recovered'}</strong></article>`}).join('');
}
function referenceCycles(stage){return Math.max(...traces[stage].rows.map(row=>row.cells.length))}
function missionRules(stage){return {budget:instructionChoices[stage].length,cycleTarget:referenceCycles(stage)}}
function estimatedCycles(stage,instructionCount){return referenceCycles(stage)+instructionCount-traces[stage].rows.length}
function clearRunScore(){ $('run-score').textContent=''; }

// --- Execution traces -------------------------------------------------------
// One row per instruction. `cells` lists what it does in cycle 1, 2, 3...
// IF ID EX MEM WB = normal stage, MISS = waiting on main memory,
// HOLD = stalled behind that miss, BUBBLE:xx = a NOP, FLUSH = discarded.
// `writes` are state changes that become visible in a given cycle.
const pipe = (start, stages=['IF','ID','EX','MEM','WB']) => [...Array(start).fill(''), ...stages];
let traces = [
  {rows:[{op:'MOV R1, 1',cells:pipe(0)}],
   init:{reg:{R1:'—'}}, writes:[[5,'reg','R1','1']],
   note:'One instruction passes through all five stages. R1 changes at writeback.'},
  {rows:[{op:'MOV R1, 4',cells:pipe(0)},{op:'ADD R2, R1, R1',cells:pipe(1)}],
   init:{reg:{R1:'—',R2:'—'},extra:{'ALU':'idle'}}, extraTitle:'ALU', writes:[[4,'extra','ALU','4 + 4'],[5,'reg','R1','4'],[6,'reg','R2','8']],
   note:'ADD needs R1 before MOV has written it back. Forwarding sends the 4 straight to the ALU, so there is no stall.'},
  {rows:[{op:'MOV R1, 7',cells:pipe(0)},{op:'STORE R1, [0x10]',cells:pipe(1)},{op:'LOAD R2, [0x10]',cells:pipe(2)}],
   init:{reg:{R1:'—',R2:'—'},mem:{'0x10':'—'}}, writes:[[5,'reg','R1','7'],[5,'mem','0x10','7'],[7,'reg','R2','7']],
   note:'STORE writes memory in its MEM stage. LOAD reads the same address one cycle later.'},
  {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R1, [0x10]',cells:pipe(1,['IF','ID','EX','HOLD','HOLD','MEM','WB'])}],
   init:{reg:{R1:'—'},mem:{'0x10':'x'},extra:{'0x10':'empty'}}, extraTitle:'Cache', writes:[[4,'extra','0x10','miss'],[6,'extra','0x10','x'],[7,'reg','R1','x'],[7,'extra','0x10','hit: x'],[8,'reg','R1','x']],
   note:'x is the value already in memory. The two extra miss cycles are illustrative; real miss penalties are much longer.'},
  {rows:[{op:'MOV R1, 5',cells:pipe(0)},{op:'MOV R2, 5',cells:pipe(1)},{op:'CMP R1, R2',cells:pipe(2)},{op:'BEQ cabin',cells:pipe(3)},{op:'wrong path 1',cells:pipe(4,['IF','ID','FLUSH'])},{op:'wrong path 2',cells:pipe(5,['IF','FLUSH'])},{op:'cabin: (target)',cells:pipe(6)}],
   init:{reg:{R1:'—',R2:'—'},extra:{Z:'—'}}, extraTitle:'Flags', writes:[[5,'reg','R1','5'],[5,'extra','Z','1'],[6,'reg','R2','5']],
   note:'This model resolves the branch in EX, so the two instructions fetched after BEQ are flushed.'},
  {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0)},{op:'NOP',cells:pipe(1,['IF','ID','BUBBLE:EX','BUBBLE:MEM','BUBBLE:WB'])},{op:'ADD R2, R1, R3',cells:pipe(2)},{op:'STORE R2, [0x14]',cells:pipe(3)}],
   init:{reg:{R1:'—',R2:'—',R3:'y'},mem:{'0x10':'x','0x14':'—'},extra:{'R1 to ALU':'waiting'}}, extraTitle:'Forwarding', writes:[[5,'reg','R1','x'],[5,'extra','R1 to ALU','forwarded'],[7,'reg','R2','x+y'],[7,'mem','0x14','x+y']],
   note:'x and y are values that already exist. With forwarding, one NOP is enough for LOAD to pass x to ADD.'},
];
const foundationTraces=traces;
const chapterTwoTraces=[
 {rows:[{op:'LOAD R1, [0x20]',cells:pipe(0)}],init:{reg:{R1:'—'},mem:{'0x10':'4','0x20':'9'}},writes:[[5,'reg','R1','9']],note:'The address 0x20 selects one word in memory. Its value is written to R1.'},
 {rows:[{op:'MOV R3, 6',cells:pipe(0)},{op:'STORE R3, [0x24]',cells:pipe(1)},{op:'LOAD R4, [0x24]',cells:pipe(2)}],init:{reg:{R3:'—',R4:'—'},mem:{'0x24':'2'}},writes:[[5,'reg','R3','6'],[6,'mem','0x24','6'],[7,'reg','R4','6']],note:'R3 is stored at 0x24, then the memory read returns 6 into R4.'},
 {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0)},{op:'LOAD R2, [0x14]',cells:pipe(1)}],init:{reg:{R1:'—',R2:'—'},mem:{'0x10':'A','0x14':'B'}},writes:[[5,'reg','R1','A'],[6,'reg','R2','B']],note:'The CPU read neighboring words into separate registers.'},
 {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R2, [0x20]',cells:pipe(1,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R1, [0x10]',cells:pipe(2,['IF','ID','EX','HOLD','HOLD','MEM','WB'])}],init:{reg:{R1:'—',R2:'—'},mem:{'0x10':'A','0x20':'B'},extra:{'Cache':'empty'}},extraTitle:'Cache',writes:[[4,'extra','Cache','0x10 miss'],[6,'reg','R1','A'],[7,'extra','Cache','0x20 miss'],[8,'reg','R2','B'],[9,'extra','Cache','0x10 hit'],[10,'reg','R1','A']],note:'The third access reuses address 0x10. The cached copy avoids a main-memory trip.'},
 {rows:[{op:'MOV R1, 3',cells:pipe(0)},{op:'STORE R1, [0x14]',cells:pipe(1)},{op:'LOAD R2, [0x14]',cells:pipe(2)}],init:{reg:{R1:'—',R2:'—'},mem:{'0x14':'8'}},writes:[[5,'reg','R1','3'],[6,'mem','0x14','3'],[7,'reg','R2','3']],note:'The new value replaces the old word at 0x14 and is then read back.'}
];
const chapterThreeTraces=[
 {rows:[{op:'MOV R1, 2',cells:pipe(0)},{op:'MOV R2, 3',cells:pipe(1)},{op:'ADD R3, R1, R2',cells:pipe(2)}],init:{reg:{R1:'—',R2:'—',R3:'—'},extra:{'ALU':'idle'}},extraTitle:'ALU',writes:[[5,'reg','R1','2'],[6,'reg','R2','3'],[6,'extra','ALU','2 + 3'],[7,'reg','R3','5']],note:'Independent instructions overlap in the pipeline while the ALU combines the two register values.'},
 {rows:[{op:'MOV R1, 4',cells:pipe(0)},{op:'ADD R2, R1, R1',cells:pipe(1)}],init:{reg:{R1:'—',R2:'—'},extra:{'Forwarding':'idle'}},extraTitle:'Forwarding',writes:[[4,'extra','Forwarding','R1 → ALU'],[5,'reg','R1','4'],[6,'reg','R2','8']],note:'Forwarding supplies the result to ADD before MOV writes it back.'},
 foundationTraces[4],
 {rows:[{op:'LOAD R1, [0x20]',cells:pipe(0)},{op:'MOV R5, 1',cells:pipe(1)},{op:'ADD R6, R1, R5',cells:pipe(2)}],init:{reg:{R1:'—',R5:'—',R6:'—'},mem:{'0x20':'5'},extra:{'Schedule':'ready'}},extraTitle:'Schedule',writes:[[5,'reg','R1','5'],[6,'reg','R5','1'],[7,'reg','R6','6']],note:'Independent MOV R5, 1 runs while LOAD fetches 5 from 0x20. ADD then writes 6 to R6.'},
];
traces=[...foundationTraces.slice(0,5),...chapterTwoTraces,foundationTraces[5],...chapterThreeTraces];
const memorySpeedTraces=[
 {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0,['IF','ID','EX','MISS','MISS','MEM','WB'])}],init:{reg:{R1:'—'},mem:{'0x10':'A'},extra:{'Cache':'empty'}},extraTitle:'Cache',writes:[[4,'extra','Cache','miss'],[6,'extra','Cache','0x10 = A'],[7,'reg','R1','A']],note:'The first access misses, so the word is fetched from RAM and copied into cache.'},
 {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R1, [0x10]',cells:pipe(1)}],init:{reg:{R1:'—'},mem:{'0x10':'A'},extra:{'Cache':'empty'}},extraTitle:'Cache',writes:[[4,'extra','Cache','miss'],[6,'extra','Cache','0x10 = A'],[8,'extra','Cache','hit'],[9,'reg','R1','A']],note:'The first load fills cache. The second load finds the same word there.'},
 {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R2, [0x14]',cells:pipe(1)},{op:'LOAD R3, [0x10]',cells:pipe(2)}],init:{reg:{R1:'—',R2:'—',R3:'—'},mem:{'0x10':'A','0x14':'B'},extra:{'Cache block':'empty'}},extraTitle:'Cache',writes:[[4,'extra','Cache block','miss · fetching 0x10–0x14'],[6,'extra','Cache block','both words cached; 0x14 hit'],[6,'reg','R2','B'],[7,'reg','R1','A'],[7,'extra','Cache block','0x10 hit'],[7,'reg','R3','A']],note:'The first access to 0x10 misses; its neighbor at 0x14 and the repeat access to 0x10 hit in the same cache block.'},
 {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R2, [0x20]',cells:pipe(1,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R1, [0x10]',cells:pipe(2)}],init:{reg:{R1:'—',R2:'—'},mem:{'0x10':'A','0x20':'B'},extra:{'Cache':'empty'}},extraTitle:'Cache',writes:[[4,'extra','Cache','0x10 miss'],[7,'extra','Cache','0x20 miss · 0x10 retained'],[9,'extra','Cache','0x10 hit'],[10,'reg','R1','A']],note:'The 0x10 block remains cached while 0x20 is accessed, so the return to 0x10 hits.'},
 {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R2, [0x20]',cells:pipe(1,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R1, [0x10]',cells:pipe(2)},{op:'LOAD R3, [0x30]',cells:pipe(3,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R1, [0x10]',cells:pipe(4)}],init:{reg:{R1:'—',R2:'—',R3:'—'},mem:{'0x10':'A','0x20':'B','0x30':'C'},extra:{'Cache':'empty'}},extraTitle:'Cache',writes:[[4,'extra','Cache','0x10 miss'],[8,'extra','Cache','0x10 hit'],[10,'extra','Cache','0x30 miss · 0x10 retained'],[12,'extra','Cache','0x10 hit'],[13,'reg','R1','A']],note:'The first 0x10 access misses; both later accesses hit because the simplified cache retains the block.'}
];
const capstoneTraces=[
 {rows:[{op:'MOV R1, 2',cells:pipe(0)},{op:'ADD R2, R1, R1',cells:pipe(1)}],init:{reg:{R1:'—',R2:'—'},extra:{'ALU':'idle'}},extraTitle:'ALU',writes:[[5,'reg','R1','2'],[5,'extra','ALU','2 + 2'],[6,'reg','R2','4']],note:'MOV places 2 in R1; the ALU adds it to itself and writes 4 to R2.'},
 {rows:[{op:'MOV R1, 7',cells:pipe(0)},{op:'STORE R1, [0x10]',cells:pipe(1)},{op:'LOAD R2, [0x10]',cells:pipe(2)}],init:{reg:{R1:'—',R2:'—'},mem:{'0x10':'4'}},writes:[[5,'reg','R1','7'],[6,'mem','0x10','7'],[7,'reg','R2','7']],note:'The store writes 7 at 0x10; the later load returns it to R2.'},
 memorySpeedTraces[3],
 {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0)},{op:'MOV R3, 2',cells:pipe(1)},{op:'ADD R2, R1, R3',cells:pipe(2)}],init:{reg:{R1:'—',R2:'—',R3:'—'},mem:{'0x10':'5'},extra:{'Schedule':'ready'}},extraTitle:'Schedule',writes:[[5,'reg','R1','5'],[6,'reg','R3','2'],[7,'reg','R2','7']],note:'MOV R3, 2 runs while LOAD fetches 5. ADD then writes 7 to R2.'},
 {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R2, [0x14]',cells:pipe(1)},{op:'ADD R3, R1, R2',cells:pipe(2)},{op:'STORE R3, [0x18]',cells:pipe(3)}],init:{reg:{R1:'—',R2:'—',R3:'—'},mem:{'0x10':'4','0x14':'6','0x18':'—'},extra:{'Cache':'empty','ALU':'idle'}},extraTitle:'Cache + ALU',writes:[[4,'extra','Cache','miss'],[6,'reg','R1','4'],[6,'reg','R2','6'],[7,'extra','ALU','4 + 6'],[7,'reg','R3','10'],[8,'mem','0x18','10']],note:'The two loads provide 4 and 6. The ALU adds them into R3, then STORE writes 10 to 0x18.'},
];
traces=[...foundationTraces.slice(0,5),...chapterTwoTraces,...memorySpeedTraces,foundationTraces[5],...chapterThreeTraces,...capstoneTraces];
const stationX = {IF:11, ID:30, EX:50, MEM:70, WB:88};
const stationY = {IF:46, ID:50, EX:38, MEM:51, WB:36};
const stationOf = cell => ({MISS:'MEM',HOLD:'EX'}[cell] || cell.replace('BUBBLE:',''));
const cellText = cell => cell.startsWith('BUBBLE') ? '○' : ({MISS:'miss',HOLD:'wait',FLUSH:'✕'}[cell] || cell);
const cellKind = cell => cell.startsWith('BUBBLE') ? 'bubble' : cell==='MISS'||cell==='FLUSH' ? 'bad' : cell==='HOLD' ? 'bubble' : cell.toLowerCase();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let solved = false;
let running = false;
let cycle = 0;
let hasRun = false;
let playTimer = null;
let checkTimer = null;
let finishTimer = null;
const cycleCount = () => Math.max(...traces[currentLevel].rows.map(row=>row.cells.length));
function stopTimers(){ clearInterval(playTimer); clearTimeout(checkTimer); clearTimeout(finishTimer); playTimer=null; running=false; }

// --- Journey robot -----------------------------------------------------------
// He stands one step farther down the road for every stage completed.
let robotStop = null;
let robotX = 0;
let robotFrame = null;
const robotStopX = stop => 40 + stop * (915 / stagesPerChapter);
function placeRobot(x){
  const path=$('trail-path');
  // The trail only runs left to right, so search along it for this x position.
  let low=0, high=path.getTotalLength();
  for(let i=0;i<20;i++){const mid=(low+high)/2;if(path.getPointAtLength(mid).x<x)low=mid;else high=mid}
  const point=path.getPointAtLength(low);
  $('robot').setAttribute('transform',`translate(${point.x} ${point.y+3})`);
  robotX=x;
}
function moveRobot(stop){
  if(stop===robotStop)return;
  // Walk forward only. First load and restarts place him immediately.
  const walk=robotStop!==null&&stop>robotStop&&!reducedMotion.matches;
  robotStop=stop; cancelAnimationFrame(robotFrame); $('robot').classList.remove('walking');
  const to=robotStopX(stop);
  if(!walk){placeRobot(to);return}
  const from=robotX, duration=2400; let began=null;
  $('robot').classList.add('walking');
  const step=time=>{
    began??=time;
    const t=Math.min(1,(time-began)/duration);
    placeRobot(from+(to-from)*(t<.5?2*t*t:1-2*(1-t)*(1-t)));
    if(t<1)robotFrame=requestAnimationFrame(step); else $('robot').classList.remove('walking');
  };
  robotFrame=requestAnimationFrame(step);
}

// ---------- Stage landmarks ----------
// Every stage picks five landmarks, one for each pipeline station, so the map
// always shows the idea the current stage is teaching.
const landmarkLib={
  post:{name:'Signpost',desc:'Fetch follows the sign to the next instruction.',halo:-34},
  scroll:{name:'Instruction scroll',desc:'Fetch reads the next instruction from the scroll.',halo:-40},
  mailbox:{name:'Address mailbox',desc:'Fetch and load look up a memory address.',halo:-42},
  hitmiss:{name:'HIT / MISS boards',desc:'The cache either has the data (hit) or does not (miss).',halo:-40},
  fork:{name:'Branch signpost',desc:'A branch chooses the next instruction or jumps elsewhere.',halo:-44},
  lantern:{name:'Decode lantern',desc:'Decode lights up what the instruction asks for.',halo:-52},
  regs:{name:'Register shelf',desc:'Decode reads values from registers; writeback saves them.',halo:-34},
  gear:{name:'Decoder gears',desc:'Decode turns the instruction into control signals.',halo:-40},
  gate:{name:'Stall gate',desc:'The gate holds work back until its data is ready.',halo:-44},
  fire:{name:'Execute fire',desc:'Execute does the work.',halo:-30},
  alu:{name:'ALU stone',desc:'The ALU adds, subtracts, and compares.',halo:-34},
  cart:{name:'Data cart',desc:'A load or store carries a value toward memory.',halo:-34},
  sleds:{name:'Overlap sleds',desc:'Stages overlap so several instructions run at once.',halo:-34},
  bypass:{name:'Forwarding bridge',desc:'Forwarding passes a result straight on, skipping the wait.',halo:-48},
  hourglass:{name:'Stall hourglass',desc:'A dependency makes an instruction wait.',halo:-44},
  wrongpath:{name:'Wrong-path sign',desc:'A taken branch drops work from the wrong path.',halo:-40},
  hotlamp:{name:'Hot brazier',desc:'Data reused often stays hot in the cache.',halo:-60},
  lake:{name:'Memory lake',desc:'Memory keeps values until they are needed.',halo:-8},
  drawers:{name:'Address drawers',desc:'Each drawer is one memory address.',halo:-40},
  tiers:{name:'Cache tiers',desc:'L1 is fastest; RAM is largest and slowest.',halo:-44},
  books:{name:'Neighbor books',desc:'Nearby addresses arrive together in one block.',halo:-34},
  cabin:{name:'Writeback cabin',desc:'Writeback delivers the result to its destination.',halo:-24},
  beacon:{name:'Result beacon',desc:'The finished result lights the beacon.',halo:-52}
};
// IF, ID, EX, MEM, WB for each of the 25 stages
const stageLandmarks=[
  'post lantern fire lake cabin','scroll regs alu lake cabin','scroll regs cart drawers cabin','hitmiss lantern cart tiers cabin','fork regs alu lake cabin',
  'mailbox lantern cart drawers regs','scroll regs cart drawers cabin','post gear cart books cabin','hitmiss lantern cart tiers regs','scroll regs cart drawers cabin',
  'hitmiss gear cart tiers cabin','hitmiss lantern cart tiers regs','post gear cart books cabin','hitmiss regs hotlamp tiers cabin','mailbox lantern hotlamp tiers beacon',
  'scroll gate hourglass lake cabin','scroll lantern sleds lake cabin','scroll regs bypass lake cabin','fork gate wrongpath lake cabin','scroll gate sleds drawers cabin',
  'scroll regs alu lake beacon','mailbox regs cart drawers beacon','hitmiss lantern cart tiers beacon','scroll gate sleds drawers beacon','post gear alu tiers beacon'
].map(row=>row.split(' '));
const landmarkStations=['IF','ID','EX','MEM','WB'];
const landmarkSpots={IF:[100,270],ID:[300,300],EX:[500,250],MEM:[700,282],WB:[900,248]};
let landmarkStage=-1;
function renderLandmarks(){
  if(landmarkStage===currentLevel)return;
  landmarkStage=currentLevel;
  const layer=$('landmark-layer'),ids=stageLandmarks[currentLevel]||stageLandmarks[0];
  const active=new Set([...layer.querySelectorAll('.landmark.active')].map(el=>el.dataset.st));
  layer.innerHTML=ids.map((id,i)=>{
    const st=landmarkStations[i],[x,y]=landmarkSpots[st],lm=landmarkLib[id];
    return `<g class="landmark ${active.has(st)?'active':''}" data-st="${st}" data-sym="${id}" transform="translate(${x} ${y})"><ellipse class="halo" cy="${lm.halo}" rx="82" ry="62" fill="url(#warm)"/><g class="sym-wrap"><g class="sym-enter" style="animation-delay:${i*90}ms"><use href="#sym-${id}"/></g></g></g>`;
  }).join('');
}
function renderMapKey(){
  const ids=stageLandmarks[currentLevel]||stageLandmarks[0];
  $('map-key').innerHTML='<b>MAP KEY</b>'+ids.map((id,i)=>`<span class="key-chip" title="${landmarkLib[id].desc}"><i>${landmarkStations[i]}</i>${landmarkLib[id].name}</span>`).join('')+`<span class="key-note">${landmarkLib[ids[2]].desc} ${landmarkLib[ids[3]].desc}</span>`;
}

// ---------- Motion and particles ----------
const fxOn=()=>!reducedMotion.matches;
let robotFxTimer=0,trailFx=0;
function setRobot(state,ms=0){
  const r=$('robot');['working','cheer','oops'].forEach(c=>r.classList.remove(c));clearTimeout(robotFxTimer);
  if(!state)return;
  r.classList.add(state);
  if(ms)robotFxTimer=setTimeout(()=>r.classList.remove(state),ms);
}
function robotPoint(){
  const r=$('robot').getBoundingClientRect(),l=$('fx-layer').getBoundingClientRect();
  if(!l.width)return {x:50,y:70};
  return {x:(r.left+r.width/2-l.left)/l.width*100,y:(r.top+r.height*.38-l.top)/l.height*100};
}
function spawn(kind,x,y,vars={},life=1300){
  const layer=$('fx-layer');if(!layer||!fxOn())return;
  const el=document.createElement('i');el.className=`fx-p fx-${kind}`;
  el.style.setProperty('--x',x+'%');el.style.setProperty('--y',y+'%');
  for(const k in vars)el.style.setProperty('--'+k,vars[k]);
  layer.appendChild(el);setTimeout(()=>el.remove(),life);
}
const rnd=(a,b)=>a+Math.random()*(b-a);
const fxColors=['#ffd166','#74dcc0','#f4bfd0','#b3a5e0','#8fc7e8','#f08a58'];
function burst(x,y,count,kinds=['star','dot']){
  for(let i=0;i<count;i++){
    const ang=rnd(0,Math.PI*2),dist=rnd(4,11);
    spawn(kinds[i%kinds.length],x,y,{dx:Math.cos(ang)*dist+'cqw',dy:Math.sin(ang)*dist-3+'cqw',rot:rnd(-240,240)+'deg',c:fxColors[i%fxColors.length],s:rnd(7,13)+'px',dur:rnd(.8,1.3)+'s',fall:'3cqw'},1500);
  }
}
function firework(x,y){
  const c=fxColors[Math.floor(Math.random()*fxColors.length)];
  spawn('ring',x,y,{c,dur:'.9s'},1000);
  for(let i=0;i<16;i++){const ang=i/16*Math.PI*2;spawn('dot',x,y,{dx:Math.cos(ang)*9+'cqw',dy:Math.sin(ang)*9+'cqw',c,s:'6px',dur:'1.1s',fall:'4cqw',rot:'0deg'},1400)}
}
function confetti(n){
  for(let i=0;i<n;i++)spawn('confetti',rnd(4,96),-4,{dx:rnd(-6,6)+'cqw',dy:rnd(20,32)+'cqw',rot:rnd(-540,540)+'deg',c:fxColors[i%fxColors.length],s:rnd(6,10)+'px',dur:rnd(1.6,2.6)+'s',fall:'0cqw'},2800);
}
function skyLanterns(n){
  for(let i=0;i<n;i++)setTimeout(()=>spawn('lantern',rnd(55,96),rnd(70,88),{dx:rnd(-8,8)+'cqw',dy:rnd(-34,-26)+'cqw',dur:rnd(4.2,5.6)+'s',rot:'0deg',fall:'0cqw'},6000),i*260);
}
function startRunFx(){
  setRobot('working');
  if(!fxOn())return;
  clearInterval(trailFx);
  trailFx=setInterval(()=>{
    const spark=document.querySelector('.trail-spark'),l=$('fx-layer').getBoundingClientRect(),sp=spark.getBoundingClientRect();
    if(!l.width||!sp.width)return;
    spawn('glint',(sp.left+sp.width/2-l.left)/l.width*100,(sp.top+sp.height/2-l.top)/l.height*100,{dx:rnd(-2,2)+'cqw',dy:rnd(0,3)+'cqw',s:rnd(4,8)+'px',dur:'.7s',c:'#ffe29a',rot:'0deg',fall:'0cqw'},800);
  },85);
}
function stopRunFx(){clearInterval(trailFx);$('robot').classList.remove('working')}
function celebrate(stars,chapterDone){
  const scene=$('scene');
  scene.classList.remove('fx-cheer');void scene.offsetWidth;scene.classList.add('fx-cheer');setTimeout(()=>scene.classList.remove('fx-cheer'),1700);
  setRobot('cheer',1800);
  document.querySelectorAll('.landmark').forEach((el,i)=>{
    el.classList.remove('cheer');void el.getBoundingClientRect();el.style.setProperty('--d',i*120+'ms');el.classList.add('cheer');
    setTimeout(()=>el.classList.remove('cheer'),1700+i*120);
  });
  if(!fxOn())return;
  const p=robotPoint();burst(p.x,p.y-6,16,['star','dot']);
  const shows=stars>=3?4:stars===2?2:1;
  for(let i=0;i<shows;i++)setTimeout(()=>firework(rnd(14,86),rnd(12,34)),350+i*430);
  if(stars>=3)confetti(28);
  if(chapterDone)skyLanterns(10);
}
function failFx(){
  setRobot('oops',1200);
  document.querySelectorAll('.landmark').forEach((el,i)=>{el.classList.remove('shiver');void el.getBoundingClientRect();el.style.setProperty('--d',i*60+'ms');el.classList.add('shiver');setTimeout(()=>el.classList.remove('shiver'),900)});
  if(!fxOn())return;
  const p=robotPoint();
  spawn('ring',p.x,p.y,{c:'#f39481',dur:'.8s'},900);
  for(let i=0;i<7;i++)spawn('dust',p.x+rnd(-3,3),p.y+4,{dx:rnd(-6,6)+'cqw',dy:rnd(-5,-1)+'cqw',s:rnd(10,18)+'px',dur:rnd(.8,1.2)+'s',rot:'0deg',fall:'0cqw'},1300);
  for(let i=0;i<5;i++)spawn('dot',p.x,p.y-2,{dx:rnd(-8,8)+'cqw',dy:rnd(-9,-3)+'cqw',c:'#f39481',s:'5px',dur:'.8s',fall:'5cqw',rot:'0deg'},1000);
}
function updateReady(){
  const btn=$('run-button');if(!btn)return;
  const ready=!solved&&!running&&!hasRun&&Array.isArray(selectedChoices)&&selectedChoices.length>0&&selectedChoices.every(c=>c>=0);
  btn.classList.toggle('ready',ready);
}
let justCleared=-1;
function renderRoute(){
  const offset=chapterStart(currentChapter),chapterProgress=progress.completedByChapter[currentChapter];
  moveRobot(chapterProgress);
  document.body.dataset.chapter=currentChapter+1;
  renderLandmarks();
  $('chapter-menu-current').textContent=`${currentChapter+1} · ${chapterInfo[currentChapter].title}`;
  renderMapKey();
  const menu=$("chapter-menu-list");
  menu.innerHTML=chapterInfo.map((chapter,index)=>{const done=progress.completedByChapter[index],unlocked=index<progress.unlockedChapters,complete=done===stagesPerChapter,status=unlocked?(complete?`✓ ${done}/${stagesPerChapter}`:`${done}/${stagesPerChapter}`):'🔒',ariaStatus=complete?'complete':unlocked?`${done} of ${stagesPerChapter} stages complete`:'locked';return `<li><button type="button" class="chapter-menu-item ${index===currentChapter?"current":""}" data-chapter="${index}" ${unlocked?"":"disabled"} aria-label="Chapter ${index+1}, ${chapter.title}, ${ariaStatus}" ${index===currentChapter?"aria-current=\"step\"":""}><span class="chapter-menu-row"><span class="chapter-menu-title">${index+1}. ${chapter.title}</span><span class="chapter-menu-status" aria-hidden="true">${status}</span></span>${index===currentChapter?`<span class="chapter-menu-topic">${chapter.topic}</span>`:''}</button></li>`}).join("");
  menu.querySelectorAll("[data-chapter]").forEach(button=>button.addEventListener("click",()=>loadChapter(Number(button.dataset.chapter))));
  $('chapter-count').textContent=`CHAPTER ${currentChapter+1} · ${chapterInfo[currentChapter].title} · STAGE ${Math.min(currentLevel-offset+1,stagesPerChapter)} OF ${stagesPerChapter}`;
  $('level-list').innerHTML=levels.slice(offset,offset+stagesPerChapter).map((item,local)=>{const done=local<chapterProgress,unlocked=local<=chapterProgress,state=done?'complete':unlocked?'open':'locked',global=offset+local,stars=progress.starsByStage?.[global]||0,starLabel=done?`${'★'.repeat(stars)}<span class="empty">${'☆'.repeat(3-stars)}</span>`:'';return `<li class="${done?'done':''}"><button type="button" class="stop ${global===currentLevel?'selected':''} ${done?'completed':''} ${global===justCleared?'just-cleared':''}" data-level="${global}" ${unlocked?'':'disabled'} ${global===currentLevel?'aria-current="step"':''} aria-label="Chapter ${currentChapter+1}, stage ${local+1}: ${item.short}, ${state}${done?`, ${stars} of 3 stars`:''}"><i>${done?'✓':local+1}</i><span>${item.short}</span>${done?`<small class="stop-stars">${starLabel}</small>`:''}</button></li>`}).join('');
  $('level-list').querySelectorAll('.stop').forEach(button=>button.addEventListener('click',()=>{playSound('select');loadStage(Number(button.dataset.level))}));
  const total=progress.completedByChapter.reduce((sum,value)=>sum+value,0);
  $('progress-label').textContent=`${total} of ${levels.length} stages complete · Chapter ${currentChapter+1} of ${chapterInfo.length}`;
  renderWorldScore();
}
function loadStage(index){
  const chapter=chapterOfLevel(index);if(chapter>=progress.unlockedChapters)return;
  stopTimers(); currentLevel=index;currentChapter=chapter;progress.currentChapter=chapter;saveProgress();
  const level=levels[index];
  $('skill-label').textContent=level.skill;
  $('mission-title').textContent=level.title; $('brief-copy').textContent=level.description; $('brief-goal').textContent=level.objective;
  clearRunScore();
  $('story-copy').textContent=`${chapterInfo[chapter].story} Current stop: ${level.brief}.`;
  failedAttempts=0;hintsUsed=0;
  const format=challengeFormats[index];$('format-tag').textContent=format?.tag||'INSTRUCTION PICK';$('challenge-heading').textContent=format?.tag==='PREDICT OUTPUT'?'Predict the output':format?.tag==='BRANCH DECISION'?'Choose the branch':format?.tag==='CHOOSE A SCHEDULE'?'Build the schedule':'Your program';
  $('hint-text').textContent=''; $('brief-hint').textContent=level.briefHint; $('hint-label').textContent='Conceptual nudge';
  $('hint-panel').hidden=true; $('hint-button').setAttribute('aria-expanded','false'); $('hint-button').textContent='Need a hint?';
  $('marker-status').textContent='';
  $('level-name').textContent=level.name; $('level-subtitle').textContent=level.subtitle;
  prepareChoices(); resetCode(); renderRoute();
  $('mission-scroll').scrollTop=0;
}
function setRunButton(label,disabled=false){ $('run-button').textContent=label; $('run-button').disabled=disabled; updateReady(); }
function say(message,kind=''){ $('console').className=`console ${kind}`; $('console').textContent=message; }
function setStoryComplete(complete){
 const card=$('story-card');
 card.classList.toggle('complete',complete);
 $('story-state').textContent=complete?'MARKER RESTORED':'IN PROGRESS';
 $('story-result').textContent=complete?chapterInfo[currentChapter].reward:'';
 $('story-result').hidden=!complete;
 $('scene').classList.toggle('mission-cleared',complete);
}
function resetMachine(){ stopTimers(); stopRunFx(); solved=false; hasRun=false; cycle=0; $('scene').classList.remove('map-running','wrong-answer','rewarding');$('reward-burst').textContent=''; setRunButton('Run code'); setStoryComplete(false); $('run-score').textContent=''; $('execution-debrief').hidden=true; $('execution-debrief').open=false; $('debrief-steps').replaceChildren(); $('debrief-state').textContent=''; $('debrief-note').textContent=''; $('debrief-cycles').textContent=''; renderMachine(); }
function resetCode(){ selectedChoices=Array(instructionChoices[currentLevel].length).fill(-1); $('code-editor').value=''; renderBuilder(); resetMachine(); say('Choose one instruction for every step, then run the sequence.'); }
// Any edit after a run clears the old result so the screen never shows stale state.
function edited(){ if(hasRun||solved||running){resetMachine();say('Program changed. Run it again to see the result.')} }

function prepareChoices(){
 const groups=instructionChoices[currentLevel];
 const shuffled=groups.map(group=>{const options=[group.answer,...group.options].map((code,i)=>({code,label:group.displayOptions?.[i]||code}));for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}return options});
 activeOptions=shuffled.map(group=>group.map(option=>option.code));activeLabels=shuffled.map(group=>group.map(option=>option.label));
}
function renderBuilder(){
 updateReady();
 const groups=instructionChoices[currentLevel];
 $('instruction-builder').innerHTML=groups.map((group,i)=>`<fieldset class="choice-step ${selectedChoices[i]>=0?'filled':''}"><legend><i>${i+1}</i>${group.prompt}</legend><div>${activeOptions[i].map((option,j)=>`<button type="button" class="instruction-choice ${selectedChoices[i]===j?'chosen':''}" data-step="${i}" data-choice="${j}" aria-pressed="${selectedChoices[i]===j}"><code>${activeLabels[i][j]}</code></button>`).join('')}</div></fieldset>`).join('');
 $('instruction-builder').querySelectorAll('.instruction-choice').forEach(button=>button.addEventListener('click',()=>{const step=Number(button.dataset.step),choice=Number(button.dataset.choice);selectedChoices[step]=choice;playSound('select');edited();renderBuilder();$('instruction-builder').querySelector(`[data-step="${step}"][data-choice="${choice}"]`).focus({preventScroll:true});$('code-editor').value=selectedChoices.map((c,i)=>c<0?'':activeOptions[i][c]).filter(Boolean).join('\n')}));
}

// Draw the scene, state panel and timing chart for the current cycle.
function renderMachine(){
 const trace=traces[currentLevel], total=cycleCount();
 const now=trace.rows.map((row,i)=>({i,op:row.op,cell:hasRun?(row.cells[cycle-1]||''):''})).filter(item=>item.cell);
 const busy=new Set(now.map(item=>stationOf(item.cell)).filter(name=>name in stationX));
 document.querySelectorAll('.landmark,.station').forEach(el=>el.classList.toggle('active',busy.has(el.dataset.st)));

 // Lanterns are reused between cycles so CSS can animate them along the trail.
 const layer=$('packets'), keep=new Set(), stacked={}; let flushed=0;
 now.forEach(item=>{
   const flush=item.cell==='FLUSH';
   const station=flush ? ['IF','ID'][flushed++] : stationOf(item.cell);
   const level=stacked[station]=(stacked[station]||0)+1;
   let el=layer.querySelector(`[data-row="${item.i}"]`);
   if(!el){el=document.createElement('div');el.dataset.row=item.i;el.innerHTML='<i></i><code></code>';layer.append(el)}
   el.className=`packet ${cellKind(item.cell)}`; el.querySelector('i').textContent=item.i+1; el.querySelector('code').textContent=flush?'flushed':item.op;
   el.style.left=`${stationX[station]}%`; el.style.top=`${stationY[station]-(level-1)*12}%`;
   keep.add(el);
 });
 [...layer.children].forEach(el=>{if(!keep.has(el))el.remove()});

 const values={reg:{...trace.init.reg},mem:{...trace.init.mem},extra:{...trace.init.extra}}, fresh=new Set();
 if(hasRun)trace.writes.forEach(([at,group,key,value])=>{if(at<=cycle){values[group][key]=value;if(at===cycle)fresh.add(group+key)}});
 const cells=group=>Object.entries(values[group]).map(([key,value])=>`<div class="cell ${fresh.has(group+key)?'fresh':''}"><span>${key}</span><b>${value}</b></div>`).join('')||'<p>Not used in this stage</p>';
 $('registers').innerHTML=cells('reg'); $('memory').innerHTML=cells('mem');
 $('extra-box').hidden=!trace.extraTitle; $('extra-title').textContent=trace.extraTitle||''; $('extra').innerHTML=cells('extra');
 document.querySelector('.state').classList.toggle('two',!trace.extraTitle);

 // The chart stays hidden until a correct run so it never gives away the answer.
 if(!hasRun){
   $('timing-body').innerHTML='<p class="timing-empty">Run a correct program to see each instruction move through the pipeline, cycle by cycle.</p>';
   $('timing-note').textContent='';
 }else{
   const cols=Array.from({length:total},(_,i)=>i+1);
   $('timing-body').innerHTML=`<table style="--cols:${total}"><thead><tr><th scope="col">Instruction</th>${cols.map(c=>`<th scope="col" class="${c===cycle?'current':''}"><button type="button" data-cycle="${c}" aria-label="Show cycle ${c}">${c}</button></th>`).join('')}</tr></thead><tbody>${trace.rows.map((row,i)=>`<tr><th scope="row"><i>${i+1}</i><code>${row.op}</code></th>${cols.map(c=>{const cell=c<=cycle?row.cells[c-1]||'':'';return `<td class="${c===cycle?'current':''}">${cell?`<span class="${cellKind(cell)}" title="${cell.replace(':',' in ')}">${cellText(cell)}</span>`:''}</td>`}).join('')}</tr>`).join('')}</tbody></table>`;
   $('timing-body').querySelectorAll('[data-cycle]').forEach(button=>button.addEventListener('click',()=>{const c=Number(button.dataset.cycle);pause();cycle=c;renderMachine()}));
   $('timing-note').textContent=cycle===total?trace.note:'';
 }
 $('stepper').hidden=!hasRun; $('cycle-label').textContent=hasRun?`Cycle ${cycle} of ${total}`:'';
 $('step-back').disabled=cycle<=1; $('step-forward').disabled=cycle>=total;
 $('cpu-readout').textContent=!hasRun?'CPU idle':cycle===total?levels[currentLevel].readout:`Cycle ${cycle}`;
}
function pause(){clearInterval(playTimer);playTimer=null}
function play(){
 pause(); hasRun=true;
 if(reducedMotion.matches){cycle=cycleCount();renderMachine();return}
 cycle=1; renderMachine();
 playTimer=setInterval(()=>{if(cycle>=cycleCount()){pause();return}cycle++;renderMachine()},750);
}

function debriefInstruction(text){
 const line=text.trim(),mov=line.match(/^mov\s+(r\d+)\s*,\s*(-?\d+)$/i),load=line.match(/^load\s+(r\d+)\s*,\s*\[(0x[\da-f]+|\d+)\]$/i),store=line.match(/^store\s+(r\d+)\s*,\s*\[(0x[\da-f]+|\d+)\]$/i),alu=line.match(/^(add|sub)\s+(r\d+)\s*,\s*(r\d+)\s*,\s*(r\d+)$/i),cmp=line.match(/^cmp\s+(r\d+)\s*,\s*(r\d+)$/i),branch=line.match(/^(beq|bne|bgt)\s+([\w.]+)$/i);
 if(mov)return {op:'MOV',reads:[],writes:[mov[1].toUpperCase()],run:(r,m)=>{r[mov[1].toUpperCase()]=Number(mov[2]);return `${mov[1].toUpperCase()} receives ${mov[2]}. MOV copies the immediate value into a register.`}};
 if(load)return {op:'LOAD',reads:[],writes:[load[1].toUpperCase()],run:(r,m,cache)=>{const address=load[2].toUpperCase(),block=Math.floor(Number(address)/8),hit=cache.has(block),value=m[address]??'an unspecified value';cache.add(block);r[load[1].toUpperCase()]=value;return `${load[1].toUpperCase()} reads ${value} from memory at ${address}; this access is a cache ${hit?'hit':'miss'} in the simplified 8-byte-block model.`}};
 if(store)return {op:'STORE',reads:[store[1].toUpperCase()],writes:[],run:(r,m)=>{const address=store[2].toUpperCase(),value=r[store[1].toUpperCase()]??'an unknown register value';m[address]=value;return `STORE writes ${value} from ${store[1].toUpperCase()} to memory at ${address}.`}};
 if(alu)return {op:alu[1].toUpperCase(),reads:[alu[3].toUpperCase(),alu[4].toUpperCase()],writes:[alu[2].toUpperCase()],run:(r)=>{const a=r[alu[3].toUpperCase()],b=r[alu[4].toUpperCase()],numeric=typeof a==='number'&&typeof b==='number',value=numeric?(alu[1].toLowerCase()==='add'?a+b:a-b):`${a??alu[3].toUpperCase()} ${alu[1].toLowerCase()} ${b??alu[4].toUpperCase()}`;r[alu[2].toUpperCase()]=value;return `The ALU reads ${a??alu[3].toUpperCase()} and ${b??alu[4].toUpperCase()}, ${alu[1].toLowerCase()}s them, and writes ${value} to ${alu[2].toUpperCase()}.`}};
 if(cmp)return {op:'CMP',reads:[cmp[1].toUpperCase(),cmp[2].toUpperCase()],writes:[],run:(r,m,cache,flags)=>{const a=r[cmp[1].toUpperCase()],b=r[cmp[2].toUpperCase()];flags.equal=a!==undefined&&b!==undefined&&a===b;return `CMP compares ${cmp[1].toUpperCase()} (${a??'unknown'}) with ${cmp[2].toUpperCase()} (${b??'unknown'}); the equal flag is ${flags.equal?'set':'not set'}.`}};
 if(branch)return {op:branch[1].toUpperCase(),reads:[],writes:[],run:(r,m,cache,flags)=>{const taken=branch[1].toLowerCase()==='beq'?flags.equal:branch[1].toLowerCase()==='bne'?!flags.equal:false;return `${branch[1].toUpperCase()} ${taken?'takes':'does not take'} the ${branch[2]} path based on the comparison flag.`}};
 if(/^nop$/i.test(line))return {op:'NOP',reads:[],writes:[],run:()=> 'NOP changes no register or memory value; it occupies a pipeline slot so earlier work can advance.'};
 return {op:line.split(/\s+/)[0]?.toUpperCase()||'?',reads:[],writes:[],run:()=> 'This instruction is shown in the selected sequence but is outside the simplified execution model.'};
}
function renderAttemptDebrief(code,stage,cycles,isCorrect,budgetExceeded=false){
 const panel=$('execution-debrief'),steps=$('debrief-steps');steps.replaceChildren();panel.hidden=false;panel.open=!isCorrect;
 const lines=code.split('\n').map(line=>line.trim()).filter(Boolean),groups=instructionChoices[stage];
 if(!isCorrect){
  $('debrief-heading').textContent='CHECK THIS STEP';$('debrief-cycles').textContent='';
  const required=groups.find(group=>!lines.some(line=>line.toLowerCase()===group.answer.toLowerCase()));
  const item=document.createElement('li'),label=document.createElement('code'),why=document.createElement('p');
  if(required){label.textContent=required.prompt;why.textContent='This step does not match the task yet. Check the instruction type, register, address, and order against the goal, then try again.'}
  else if(budgetExceeded){label.textContent='Instruction budget';why.textContent='Your sequence is longer than this stage allows. Remove an unnecessary instruction; each extra instruction also adds to the estimated cycle count.'}
  else {label.textContent='Check instruction order';why.textContent='The required operations appear in your code, but the sequence does not meet the task. Check that values are prepared before use, a store happens before its matching load, and comparisons happen before their branch.'}
  item.append(label,why);steps.append(item);$('debrief-state').textContent='';$('debrief-note').textContent='Use the step prompt to locate the mismatch. The feedback waits until the map animation finishes.';return;
 }
 $('debrief-heading').textContent='WHAT YOUR PROGRAM DID';$('debrief-cycles').textContent=`${lines.length} instruction${lines.length===1?'':'s'} · about ${cycles} cycles`;
 const registers={};Object.entries(traces[stage].init.reg||{}).forEach(([key,value])=>{const number=Number(value);registers[key]=Number.isFinite(number)&&String(value).trim()!==''?number:undefined});
 const memory={};Object.entries(traces[stage].init.mem||{}).forEach(([key,value])=>{const number=Number(value);memory[key.toUpperCase()]=Number.isFinite(number)&&String(value).trim()!==''?number:value});
 const cache=new Set(),flags={equal:false};let hits=0,misses=0;const descriptions=[];
 lines.forEach((line,index)=>{
  const instruction=debriefInstruction(line),item=document.createElement('li'),op=document.createElement('code'),why=document.createElement('p');
  const cacheBefore=cache.size;op.textContent=line;why.textContent=instruction.run(registers,memory,cache,flags);if(instruction.op==='LOAD'){if(cache.size===cacheBefore)hits++;else misses++}
  item.append(op,why);steps.append(item);descriptions.push({instruction,index});
 });
 const changes=[...Object.entries(registers).filter(([,value])=>value!==undefined).map(([key,value])=>`${key} = ${value}`),...Object.entries(memory).map(([key,value])=>`MEM[${key}] = ${value}`)];
 $('debrief-state').textContent=changes.length?`State after this run · ${changes.join(' · ')}`:'No modeled register or memory values changed.';
 const loadCount=lines.filter(line=>/^load\b/i.test(line)).length,cacheSummary=loadCount?`${misses} cache miss${misses===1?'':'es'} and ${hits} cache hit${hits===1?'':'s'} occurred in the simplified cache model.`:'This sequence did not read from memory, so there was no cache access.';
 let note=`Your selected instruction order produced the result shown above. ${cacheSummary}`;
 for(let i=1;i<descriptions.length;i++){
  const previous=descriptions[i-1].instruction,current=descriptions[i].instruction,shared=current.reads.find(register=>previous.writes.includes(register));
  if(shared&&previous.op==='LOAD'){note+=` ${current.op} reads ${shared} immediately after LOAD; the lesson’s pipeline trace illustrates the resulting data dependency.`;break}
  if(current.reads.some(register=>descriptions.slice(0,i).some(({instruction})=>instruction.op==='LOAD'&&instruction.writes.includes(register)))){note+=' Independent work between a LOAD and its later use gives the value time to arrive before it is needed.';break}
 }
 if(lines.some(line=>/^beq\b/i.test(line)))note+=' A taken branch redirects instruction fetch; the branch lesson shows the wrong-path instructions being flushed.';
 note+=' The timing chart is the lesson’s reference trace; this debrief explains the choices selected above.';
 $('debrief-note').textContent=note;
}

function showWrongAnswer(message,budgetExceeded=false,code=''){
 failFx();
 const scene=$('scene');scene.classList.remove('map-running','wrong-answer');void scene.offsetWidth;scene.classList.add('wrong-answer');
 setRunButton('Checking route…',true);say('The trail marker pauses at a fork…');
 checkTimer=setTimeout(()=>{
  scene.classList.remove('wrong-answer');running=false;failedAttempts++;playSound('error');setRunButton('Run code');
  if(budgetExceeded){$('run-score').textContent=message;renderAttemptDebrief(code,currentLevel,0,false,true);say(message,'error');return}
  renderAttemptDebrief(code,currentLevel,0,false);
  if(failedAttempts>=4){hintsUsed=Math.max(1,hintsUsed);showStrongerHint();say(message,'error')}
  else say(message,'error');
 },reducedMotion.matches?350:760);
}

function runCode(){
 if(running||solved)return;
 if(selectedChoices.some(choice=>choice<0)){say('Choose one instruction for every step, then run the sequence.','error');return}
 const code=$('code-editor').value.toLowerCase().replace(/\/\/.*$/gm,'');
 const instructionCount=code.split('\n').map(line=>line.trim()).filter(line=>line&&!line.startsWith('//')).length;
 const attemptedLevel=currentLevel;
 const rules=missionRules(attemptedLevel);
 resetMachine(); running=true; setRunButton('Running…',true);
 setRunButton('Following trail…',true);startRunFx();playSound('run');say('The trail marker is following your route…');
 if(window.matchMedia('(max-width: 900px)').matches)$('machine').scrollIntoView({behavior:reducedMotion.matches?'auto':'smooth',block:'start'});
 checkTimer=setTimeout(()=>{
   $('scene').classList.remove('map-running');stopRunFx();
   const level=levels[attemptedLevel];
   if(instructionCount>rules.budget){showWrongAnswer(`Instruction budget exceeded: ${instructionCount}/${rules.budget}. Shorten the sequence and try again.`,true,code);return}
   if(!level.check(code)){showWrongAnswer('Not quite yet. Check each instruction and its order, then try again.',false,code);return}
   running=false;
   const cycles=estimatedCycles(attemptedLevel,instructionCount),onPace=cycles<=rules.cycleTarget;
   const starsThisRun=1+(onPace?1:0)+(failedAttempts===0?1:0),oldBest=progress.starsByStage[attemptedLevel]||0,bestStars=Math.max(oldBest,starsThisRun),newStars=bestStars-oldBest;
   progress.starsByStage[attemptedLevel]=bestStars;
   const badges=[];
   if(failedAttempts===0){awardMarker(attemptedLevel,'First try');badges.push('First try')}
   if(onPace){awardMarker(attemptedLevel,'Pace');badges.push('Pace')}
   if(hintsUsed===0){awardMarker(attemptedLevel,'No hint');badges.push('No hint')}
   saveProgress();
   solved=true; playSound('success'); say(`${level.feedback} · ${'★'.repeat(starsThisRun)}${'☆'.repeat(3-starsThisRun)} stars this run.`,'success'); setStoryComplete(true);
   $('run-score').textContent=`Stage cleared · ${'★'.repeat(bestStars)}${'☆'.repeat(3-bestStars)} best stars · ${instructionCount}/${rules.budget} instructions · ${cycles}/${rules.cycleTarget} cycles${badges.length?` · ${badges.join(' + ')}`:''}.`;
   const burst=$('reward-burst');burst.textContent=newStars?`+${newStars} ★`:`BEST · ${'★'.repeat(bestStars)}`;$('scene').classList.remove('rewarding');void $('scene').offsetWidth;$('scene').classList.add('rewarding');
   renderAttemptDebrief(code,attemptedLevel,cycles,true);
   $('marker-status').textContent=badges.length?`BADGES · ${badges.join(' · ')}`:`Best score: ${bestStars}/3 trail stars`;
   const chapter=chapterOfLevel(attemptedLevel),localStage=attemptedLevel-chapterStart(chapter);
   if(localStage>=progress.completedByChapter[chapter]){
    progress.completedByChapter[chapter]=localStage+1;
    if(localStage===stagesPerChapter-1&&chapter<chapterInfo.length-1)progress.unlockedChapters=Math.max(progress.unlockedChapters,chapter+2);
    saveProgress();
   }
   if(localStage===stagesPerChapter-1){progress.artifacts||=[];if(!progress.artifacts.includes(chapter))progress.artifacts.push(chapter);saveProgress()}
   justCleared=attemptedLevel;celebrate(starsThisRun,localStage===stagesPerChapter-1);setTimeout(()=>{justCleared=-1},1700);
   renderRoute();
   const chapterComplete=localStage===stagesPerChapter-1;
   setRunButton(chapterComplete?'Chapter complete':'Next stage',chapterComplete);
   play();
   if(chapterComplete)finishTimer=setTimeout(()=>showChapterFinish(chapter),reducedMotion.matches?900:cycleCount()*750+1400);
 },reducedMotion.matches?300:1850);
 $('scene').classList.add('map-running');
}
$('run-button').addEventListener('click',()=>{if(solved){loadStage(Math.min(currentLevel+1,levels.length-1));window.scrollTo({top:0});return}runCode()});
$('reset-code').addEventListener('click',resetCode);
function showStrongerHint(){
 const chapter=chapterOfLevel(currentLevel);
 const hints=[
  'Compare each instruction with the goal: identify the required input, operation, and destination, then check that values are ready before they are used.',
  'Trace the data direction. A read brings a memory value into a register; a write sends a register value to memory. Check that the same location is used where the task requires it.',
  'Track address reuse in order. Distinguish first access from repeated or neighboring accesses, and watch how the cache model handles each one.',
  'Follow dependencies between instructions. Find which operation produces each needed value, then consider whether independent work can keep the pipeline moving.',
  'Work backward from the requested final state. Check where each input comes from, how the result is calculated, and whether it reaches the required destination.'
 ];
 $('hint-label').textContent='Strategy hint';$('hint-text').textContent=hints[chapter];$('brief-hint').textContent='Use the stage goal to choose the specific values and instructions.';$('hint-panel').hidden=false;$('hint-button').setAttribute('aria-expanded','true');$('hint-button').textContent='Hide hint'
}
function toggleHint(){if($('hint-panel').hidden){hintsUsed++;if(failedAttempts>=4)showStrongerHint();else if(hintsUsed===1){$('hint-label').textContent='Conceptual nudge';$('hint-text').textContent='';$('brief-hint').textContent=levels[currentLevel].briefHint;$('hint-panel').hidden=false}else{$('hint-label').textContent='Comparable example';$('hint-text').textContent=levels[currentLevel].hint;$('brief-hint').textContent='Adapt the pattern to the values and registers in your goal.';$('hint-panel').hidden=false}$('hint-button').textContent='Hide hint';$('hint-button').setAttribute('aria-expanded','true')}else{$('hint-panel').hidden=true;$('hint-button').setAttribute('aria-expanded','false');$('hint-button').textContent=hintsUsed===1?'Show example hint':'Need a hint?'}}
$('hint-button').addEventListener('click',toggleHint);
$('step-back').addEventListener('click',()=>{pause();cycle=Math.max(1,cycle-1);renderMachine()});
$('step-forward').addEventListener('click',()=>{pause();cycle=Math.min(cycleCount(),cycle+1);renderMachine()});
$('replay').addEventListener('click',play);
$('continue-chapter').addEventListener('click',()=>{const next=currentChapter+1;if(next<progress.unlockedChapters)loadChapter(next)});
$('restart-chapter').addEventListener('click',restartChapter);
$('guide-button').addEventListener('click',()=>$('guide-dialog').showModal());
$('close-guide').addEventListener('click',()=>$('guide-dialog').close());
$('guide-dialog').addEventListener('click',event=>{if(event.target===$('guide-dialog'))$('guide-dialog').close()});
$('objective-button').addEventListener('click',()=>$('objective-dialog').showModal());
$('close-objective').addEventListener('click',()=>$('objective-dialog').close());
$('objective-dialog').addEventListener('click',event=>{if(event.target===$('objective-dialog'))$('objective-dialog').close()});
$('world-score').addEventListener('click',()=>{renderRelicCollection();$('relic-dialog').showModal()});
$('close-relics').addEventListener('click',()=>$('relic-dialog').close());
$('relic-dialog').addEventListener('click',event=>{if(event.target===$('relic-dialog'))$('relic-dialog').close()});
$('sound-toggle').addEventListener('click',()=>setSound(!soundOn));
function requestRestart(){if(!$('restart-confirm').open){$('restart-confirm').showModal();$('restart-cancel').focus()}}
function loadChapter(chapter){if(chapter<0||chapter>=progress.unlockedChapters)return;if($('finish-dialog').open)$('finish-dialog').close();$('chapter-menu').open=false;currentChapter=chapter;progress.currentChapter=chapter;saveProgress();loadStage(chapterStart(chapter));window.scrollTo({top:0,behavior:'smooth'})}
function restartChapter(){const chapter=currentChapter,start=chapterStart(chapter);progress.completedByChapter[chapter]=0;progress.currentChapter=chapter;if($('finish-dialog').open)$('finish-dialog').close();saveProgress();robotStop=null;loadStage(start);window.scrollTo({top:0,behavior:'smooth'})}
function showChapterFinish(chapter){
 currentChapter=chapter;progress.currentChapter=chapter;saveProgress();
 const final=chapter===chapterInfo.length-1;
 const chapterData=chapterInfo[chapter],chapterStars=progress.starsByStage.slice(chapterStart(chapter),chapterStart(chapter)+stagesPerChapter).reduce((sum,value)=>sum+(Number(value)||0),0);
 $('finish-eyebrow').textContent=final?'ALL CHAPTERS COMPLETE':`CHAPTER ${chapter+1} COMPLETE`;
 $('finish-title').textContent=final?'Congratulations, trailblazer!':`${chapterInfo[chapter].title} complete.`;
 $('finish-copy').textContent=final?`You completed the whole trail and collected all five relics. You earned ${totalStars()} of 75 stars; revisit any unlocked chapter to improve your score.`:`You cleared all five stages and recovered the ${chapterData.artifact.name}. Continue along the trail or revisit an unlocked chapter to earn more stars.`;
 $('artifact-icon').textContent=chapterData.artifact.icon;$('artifact-name').textContent=chapterData.artifact.name;
 $('finish-count').textContent=`${chapterStars}/15`;$('finish-summary-title').textContent=`Trail stars · ${chapterData.title}`;$('finish-summary-topic').textContent=chapterData.topic;
 const next=$('continue-chapter');next.hidden=final;next.textContent=`Continue to Chapter ${chapter+2} →`;
 $('unlocked-chapters').innerHTML=`<span class="chapter-picker-label">CHOOSE AN UNLOCKED CHAPTER</span><div>${Array.from({length:progress.unlockedChapters},(_,i)=>`<button class="chapter-choice ${i===chapter?'current':''}" type="button" data-chapter="${i}" ${i===chapter?'aria-current="true"':''}>Chapter ${i+1}<small>${chapterInfo[i].title}</small></button>`).join('')}</div>`;
 $('unlocked-chapters').querySelectorAll('[data-chapter]').forEach(button=>button.addEventListener('click',()=>loadChapter(Number(button.dataset.chapter))));
 $('restart-chapter').textContent=`Restart Chapter ${chapter+1}`;
 if(!$('finish-dialog').open)$('finish-dialog').showModal();
}
function restartGame(){progress={completedByChapter:[0,0,0,0,0],unlockedChapters:1,currentChapter:0,markers:{},starsByStage:Array(levels.length).fill(0),artifacts:[]};saveProgress();if($('restart-confirm').open)$('restart-confirm').close();if($('finish-dialog').open)$('finish-dialog').close();robotStop=null;loadStage(0);window.scrollTo({top:0})}
$('restart-top').addEventListener('click',requestRestart);
$('restart-cancel').addEventListener('click',()=>$('restart-confirm').close());
$('restart-confirm-button').addEventListener('click',restartGame);
$('finish-dialog').addEventListener('cancel',event=>event.preventDefault());
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'&&!document.querySelector('dialog[open]')){e.preventDefault();if(!solved)runCode()}});
loadStage(currentLevel);
setSound(true);
const resumeAudio=()=>{if(soundOn&&audioContext?.state==='suspended')audioContext.resume().then(()=>{if(soundOn)$('sound-label').textContent='Sound on'}).catch(()=>{})};
document.addEventListener('pointerdown',resumeAudio,{passive:true});
document.addEventListener('keydown',resumeAudio);
