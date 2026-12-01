let levels = [
  {name:'The first cycle',short:'The first cycle',region:'THE CONTROL ROOM',title:'Wake the processor.',subtitle:'Every instruction takes a path.',objective:'Move a value into a register and watch one instruction travel through the CPU.',skill:'Instruction cycle',difficulty:'GENTLE',goal:'Write one instruction that stores a value.',brief:'A message for the CPU',description:'The processor is waiting. Write an instruction that places a value in a register. Run it to see the control unit fetch, decode, and execute your instruction.',hint:'Example: MOV R3, 2 puts 2 into R3. Match the register and value in your task.',briefHint:'Registers are named storage spots inside the CPU. Which one does the goal ask you to change?',code:'// Put the value 1 in register R1\nMOV R1, 1',check:s=>/\bmov\s+r1\s*,\s*1\b/.test(s),feedback:'Fetched from instruction memory → decoded as MOV → executed. R1 now holds 1.',stages:['FETCH','DECODE','EXECUTE'],readout:'R1 ← 1'},
  {name:'The silver register',short:'The silver register',region:'THE ALU CHAMBER',title:'Let the ALU add.',subtitle:'Registers hold the values. The ALU does the work.',objective:'Give the ALU a value from a register, combine it with another register value, and save the result.',skill:'Registers + ALU',difficulty:'WANDERING',goal:'Use registers and the ALU to calculate a result.',brief:'Two values, one answer',description:'The ALU works with values supplied by registers. Prepare a value, then use the ALU to combine register inputs and save the result somewhere new.',hint:'Example: MOV R1, 3 followed by ADD R2, R1, R1 adds a prepared value to itself. Adapt the value and destination to your goal.',briefHint:'Check that the arithmetic instruction reads the register you prepared and writes to the requested result register.',code:'// Load a value, then add it to itself\nMOV R1, 4\nADD R2, R1, R1',check:s=>{const mov=s.search(/\bmov\s+r1\s*,\s*4\b/),add=s.search(/\badd\s+r2\s*,\s*r1\s*,\s*r1\b/);return mov>=0&&add>mov},feedback:'The ALU read both inputs from R1, added 4 + 4, and wrote 8 back to R2.',stages:['FETCH','DECODE','EXECUTE','WRITEBACK'],readout:'R1 ← 4   ·   R2 ← 8'},
  {name:'The memory store',short:'Save for later',region:'THE MEMORY STORE',title:'Save a value, bring it back.',subtitle:'Registers are quick. Memory keeps data for later.',objective:'Put a value in a register, save it to memory, then load it back into another register.',skill:'Memory read + write',difficulty:'TWISTING',goal:'Store a value, then load it from memory.',brief:'A note for the journey',description:'Registers are small storage spaces inside the CPU. Main memory can hold data between operations. Move a value from a register into memory, then retrieve it into a different register.',hint:'Example: MOV R3, 2; STORE R3, [0x20]; LOAD R4, [0x20] saves a value and reads it back. Use your task’s value and address.',briefHint:'The read should use the same address as the write. Which address and destination register does your task name?',code:'// Save a value to memory, then load it back\nMOV R1, 7\nSTORE R1, [0x10]\nLOAD R2, [0x10]',check:s=>{const mov=s.search(/\bmov\s+r1\s*,\s*7\b/),store=s.search(/\bstore\s+r1\s*,\s*\[0x10\]/),load=s.search(/\bload\s+r2\s*,\s*\[0x10\]/);return mov>=0&&store>mov&&load>store},feedback:'R1 was written to memory at 0x10, then read back into R2. The data survived the trip outside the CPU registers.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'MEM[0x10] → R2'},
  {name:'Memory in the mist',short:'Cache the trail',region:'THE CACHE FOREST',title:'Find the cached path.',subtitle:'Nearby memory can save a long trip.',objective:'Read from one memory location twice and observe how the cache changes the second access.',skill:'Cache hit + miss',difficulty:'WANDERING',goal:'Compare two reads from the same memory location.',brief:'A faster way to remember',description:'The cache keeps recently used memory nearby. Read a location, then access it again and compare the two trips.',hint:'Example: read [0x20], access [0x30], then read [0x20] again. Watch how reusing an address changes the later access.',briefHint:'Use the same location for both reads, with another memory access between them.',code:'// First access: miss, fetch block from memory\nLOAD R1, [0x10]\n// Second access: hit in the cache\nLOAD R1, [0x10]',check:s=>(s.match(/\bload\s+r1\s*,\s*\[0x10\]/g)||[]).length>=2,feedback:'First load: cache miss, block fetched from main memory. Second load: cache hit, value returned faster.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'0x10 · MISS → HIT'},
  {name:'A fork in the code',short:'Choose a branch',region:'THE BRANCHING RIDGE',title:'Choose the branch.',subtitle:'A decision can change the next instructions.',objective:'Set up a comparison so the processor chooses the cabin path when the values match.',skill:'Compare + branch',difficulty:'WILDER',goal:'Compare values and take a conditional branch.',brief:'Two paths at twilight',description:'The processor can compare register values and use the result to choose what happens next. Make the values match, then direct execution toward the cabin.',hint:'Example: compare two equal registers, then use BEQ to take a path. What comparison and branch match your goal?',briefHint:'Set both values before comparing them; place the branch after the comparison.',code:'// Set equal values and compare them\nMOV R1, 5\nMOV R2, 5\nCMP R1, R2\nBEQ cabin',check:s=>{const r1=s.search(/\bmov\s+r1\s*,\s*5\b/),r2=s.search(/\bmov\s+r2\s*,\s*5\b/),cmp=s.search(/\bcmp\s+r1\s*,\s*r2\b/),branch=s.search(/\bbeq\s+cabin\b/);return r1>=0&&r2>r1&&cmp>r2&&branch>cmp},feedback:'CMP sets the equal flag. BEQ is taken; the processor redirects fetch and flushes instructions from the wrong path.',stages:['FETCH','DECODE','EXECUTE','FLUSH'],readout:'Z = 1   ·   BEQ TAKEN'},
  {name:'The last instruction',short:'Pipeline timing',region:'THE PIPELINE PASS',title:'Keep the pipeline moving.',subtitle:'Dependencies can make an instruction wait.',objective:'Write a short sequence that uses freshly loaded data safely before storing the result.',skill:'Pipeline + RAW hazard',difficulty:'UNTAMED',goal:'Avoid a data hazard in the pipeline.',brief:'A value still on its way',description:'A later instruction needs data that an earlier instruction is still fetching. Arrange your sequence so the data is ready before it is used, then store the result.',hint:'Example: LOAD R4, [0x20], independent work, then ADD R5, R4, R6. Keep useful work between a load and its dependent use.',briefHint:'Find an instruction that can run while the load finishes. The dependent operation must still come afterward.',code:'// LOAD produces R1; the next ADD needs it\nLOAD R1, [0x10]\nNOP\nADD R2, R1, R3\nSTORE R2, [0x14]',check:s=>{const load=s.indexOf('load r1, [0x10]'),nop=s.indexOf('nop'),add=s.indexOf('add r2, r1, r3'),store=s.indexOf('store r2, [0x14]');return load>=0&&nop>load&&add>nop&&store>add},feedback:'The NOP creates one bubble. LOAD writes R1 before ADD reads it, resolving the RAW dependency.',stages:['FETCH','DECODE','STALL','EXECUTE','WRITEBACK'],readout:'RAW: R1   ·   1 BUBBLE'},
];

// Keep the original five CPU foundations, then add dedicated memory and
// pipeline chapters. The original load-use lesson becomes Pipeline stage 1.
const pipelineFoundation = levels.pop();
const chapterInfo = [
  {title:'CPU Foundations',topic:'Instruction cycle, registers, ALU, and control flow'},
  {title:'Memory & Storage',topic:'Addresses, reads and writes, locality, and cache behavior'},
  {title:'Pipeline & Performance',topic:'Pipeline hazards, forwarding, branch flushes, and throughput'},
  {title:'Virtual Memory',topic:'Virtual addresses, page tables, TLBs, and page faults'},
  {title:'Parallelism & Multicore',topic:'Work distribution, races, synchronization, and scaling'}
];
const makeLesson = fields => ({region:'THE NIGHT TRAIL',difficulty:'WANDERING',stages:['FETCH','DECODE','EXECUTE','MEMORY','WRITEBACK'],...fields});
const chapterTwoLevels = [
 makeLesson({name:'Addressing the archive',short:'Find the address',region:'THE MEMORY ARCHIVE',title:'Read the right address.',subtitle:'Memory returns the value stored at an address.',objective:'Load the value held at address 0x20 into R1.',skill:'Memory addresses',goal:'Read from address 0x20 into R1.',brief:'A labeled drawer',description:'Each memory address identifies a location. Choose the load that reads the requested location into the requested register.',hint:'Example: LOAD R3, [0x14] reads address 0x14 into R3. Match both the address and destination your task asks for.',briefHint:'A load names where the value comes from and which register receives it. Check both against the goal.',code:'LOAD R1, [0x20]',check:s=>/\bload\s+r1\s*,\s*\[0x20\]/.test(s),feedback:'The address 0x20 selected the stored value, and the memory read placed it in R1.',readout:'MEM[0x20] → R1'}),
 makeLesson({name:'A round trip through memory',short:'Store, then load',region:'THE MEMORY ARCHIVE',title:'Write it, then read it.',subtitle:'A store saves a value; a load retrieves it.',objective:'Put 9 in R1, store it at 0x20, and load it into R2.',skill:'Memory read + write',goal:'Store and retrieve the same value.',brief:'Leave a note for later',description:'Follow the data from a register to memory and back into another register. The order matters: prepare the value, store it, then load it.',hint:'Example: store R3 at [0x24], then load from [0x24] into R4. Keep the write before the read.',briefHint:'Pick one address for both operations, and use a different destination register for the load.',code:'MOV R1, 9\nSTORE R1, [0x20]\nLOAD R2, [0x20]',check:s=>{const a=s.search(/\bmov\s+r1\s*,\s*9\b/),b=s.search(/\bstore\s+r1\s*,\s*\[0x20\]/),c=s.search(/\bload\s+r2\s*,\s*\[0x20\]/);return a>=0&&b>a&&c>b},feedback:'R1 was saved at 0x20, then the memory read restored that value in R2.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'MEM[0x20] = 9'}),
 makeLesson({name:'Nearby pages',short:'Read neighboring data',region:'THE MEMORY ARCHIVE',title:'Read nearby data.',subtitle:'Programs often work with neighboring addresses.',objective:'Load the values at 0x10 and 0x14 into R1 and R2.',skill:'Sequential access',goal:'Read two neighboring memory locations.',brief:'Two pages side by side',description:'Addresses 0x10 and 0x14 identify neighboring words. Read each into a different register so both values are available to the CPU.',hint:'Example: load [0x20] into R3 and [0x24] into R4. These are neighboring word addresses.',briefHint:'Neighboring words are four bytes apart in this game’s examples. Use consecutive addresses and separate registers.',code:'LOAD R1, [0x10]\nLOAD R2, [0x14]',check:s=>/\bload\s+r1\s*,\s*\[0x10\]/.test(s)&&/\bload\s+r2\s*,\s*\[0x14\]/.test(s),feedback:'Both neighboring words were fetched from memory into separate registers.',readout:'MEM[0x10, 0x14] → R1, R2'}),
 makeLesson({name:'The returning page',short:'Reuse cached data',region:'THE CACHE ARCHIVE',title:'Reuse a recent read.',subtitle:'A cache keeps recently used data close to the CPU.',objective:'Read address 0x10, access another address, then read 0x10 again.',skill:'Cache locality',goal:'Recognize a repeated memory access.',brief:'A familiar page',description:'The first access brings a memory block into cache. Reusing the same address can be served from that nearby copy.',hint:'Example: read [0x20], read [0x30], then revisit [0x20]. Compare the first and last accesses.',briefHint:'The middle access should use a different location so the repeated read stands out.',code:'LOAD R1, [0x10]\nLOAD R2, [0x20]\nLOAD R1, [0x10]',check:s=>{const a=s.indexOf('load r1, [0x10]'),b=s.indexOf('load r2, [0x20]'),c=s.lastIndexOf('load r1, [0x10]');return a>=0&&b>a&&c>b},feedback:'The later access reused the recently fetched 0x10 block. Nearby cache data avoids another trip to main memory.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'0x10 · REUSED'}),
 makeLesson({name:'Save the changed value',short:'Update stored data',region:'THE MEMORY ARCHIVE',title:'Keep the new value.',subtitle:'A later read sees the most recent store.',objective:'Store 3 at address 0x14, then load it into R2.',skill:'Memory updates',goal:'Read back the updated value.',brief:'Replace yesterday’s note',description:'Writing to an address changes the value held there. Load from that address afterward to confirm the update.',hint:'Example: write a new value to [0x24], then read [0x24] into another register. Which location is your task updating?',briefHint:'Keep the address consistent across the store and the later load.',code:'MOV R1, 3\nSTORE R1, [0x14]\nLOAD R2, [0x14]',check:s=>{const a=s.search(/\bmov\s+r1\s*,\s*3\b/),b=s.search(/\bstore\s+r1\s*,\s*\[0x14\]/),c=s.search(/\bload\s+r2\s*,\s*\[0x14\]/);return a>=0&&b>a&&c>b},feedback:'The store updated 0x14, and the following load returned the new value to R2.',stages:['FETCH','DECODE','MEMORY','WRITEBACK'],readout:'MEM[0x14] → R2 = 3'})
];
const chapterThreeLevels = [
 makeLesson({name:'Independent work',short:'Keep work moving',region:'THE PIPELINE PASS',title:'Overlap independent work.',subtitle:'A pipeline works on several instructions at once.',objective:'Load 2 and 3 into registers, then add them into R3.',skill:'Pipeline overlap',goal:'Keep independent instructions flowing.',brief:'Three instructions in motion',description:'While one instruction advances, later instructions can use other pipeline stages. Prepare two values, then add them.',hint:'Example: prepare R4 and R5 independently, then add them into R6. Independent setup work can overlap.',briefHint:'Before adding, make sure each input register has its value.',code:'MOV R1, 2\nMOV R2, 3\nADD R3, R1, R2',check:s=>{const a=s.search(/\bmov\s+r1\s*,\s*2\b/),b=s.search(/\bmov\s+r2\s*,\s*3\b/),c=s.search(/\badd\s+r3\s*,\s*r1\s*,\s*r2\b/);return a>=0&&b>a&&c>b},feedback:'The instructions overlap across fetch, decode, execute, memory, and writeback. R3 receives 5.',readout:'R3 ← 5'}),
 makeLesson({name:'Forward the result',short:'Forward a value',region:'THE PIPELINE PASS',title:'Pass data straight ahead.',subtitle:'Forwarding supplies a result before writeback.',objective:'Create 4 in R1, then use it immediately in an ADD to produce 8 in R2.',skill:'Data forwarding',goal:'Use a fresh result without waiting for writeback.',brief:'A shortcut between stages',description:'The pipeline can forward a result directly to the next instruction. That avoids waiting until the value is written back to the register file.',hint:'Example: MOV R3, 6 then ADD R4, R3, R3. The pipeline can forward a fresh result to the next instruction.',briefHint:'Forwarding can send a result straight to the next operation before register writeback.',code:'MOV R1, 4\nADD R2, R1, R1',check:s=>{const a=s.search(/\bmov\s+r1\s*,\s*4\b/),b=s.search(/\badd\s+r2\s*,\s*r1\s*,\s*r1\b/);return a>=0&&b>a},feedback:'Forwarding sent the new R1 value directly to the ALU, so ADD did not need to wait for writeback.',readout:'FORWARD · R2 ← 8'}),
 makeLesson({name:'Clear the wrong path',short:'Flush a branch',region:'THE BRANCHING RIDGE',title:'Redirect after a branch.',subtitle:'A taken branch discards work from the wrong path.',objective:'Set equal values, compare them, then branch to cabin.',skill:'Branch flush',goal:'Make the CPU take the cabin branch.',brief:'The trail splits',description:'When BEQ is taken, instructions fetched from the old path must be flushed while the CPU redirects to the target.',hint:'Example: compare two different values, then use BNE for a path taken when they differ. Choose the condition your goal describes.',briefHint:'The branch checks the flags from the most recent comparison, so keep those instructions in order.',code:'MOV R1, 5\nMOV R2, 5\nCMP R1, R2\nBEQ cabin',check:s=>{const a=s.search(/\bmov\s+r1\s*,\s*5\b/),b=s.search(/\bmov\s+r2\s*,\s*5\b/),c=s.search(/\bcmp\s+r1\s*,\s*r2\b/),d=s.search(/\bbeq\s+cabin\b/);return a>=0&&b>a&&c>b&&d>c},feedback:'The equal flag was set, BEQ redirected fetch, and wrong-path instructions were flushed.',stages:['FETCH','DECODE','EXECUTE','FLUSH'],readout:'BEQ TAKEN · FLUSH'}),
 makeLesson({name:'Avoid the long wait',short:'Schedule around a load',region:'THE PIPELINE PASS',title:'Fill the load delay.',subtitle:'Independent work can keep the pipeline busy.',objective:'Load R1, do independent work, then use R1 in the ADD.',skill:'Hazard scheduling',goal:'Place useful work between a load and its dependent instruction.',brief:'Use the waiting time',description:'A load result may not be ready for the next instruction. Schedule an independent instruction in between so the pipeline can keep moving.',hint:'Example: load into R4, set an unrelated R6, then use R4. The middle instruction must not overwrite the loaded value.',briefHint:'Do the unrelated work after the load and before the instruction that needs its result.',code:'LOAD R1, [0x10]\nMOV R3, 2\nADD R2, R1, R3',check:s=>{const a=s.search(/\bload\s+r1\s*,\s*\[0x10\]/),b=s.search(/\bmov\s+r3\s*,\s*2\b/),c=s.search(/\badd\s+r2\s*,\s*r1\s*,\s*r3\b/);return a>=0&&b>a&&c>b},feedback:'The independent MOV filled the delay. Forwarding supplies the loaded value to ADD without an extra bubble.',readout:'LOAD · MOV · ADD'})
];
levels=[...levels,...chapterTwoLevels,pipelineFoundation,...chapterThreeLevels];
const stagesPerChapter=5;
const chapterStart=chapter=>chapter*stagesPerChapter;
const chapterOfLevel=index=>Math.floor(index/stagesPerChapter);

const $ = id => document.getElementById(id);
const storeKey = 'twilight-trails-cpu-progress-v1';
let progress = loadProgress();
let currentChapter = Math.min(progress.currentChapter,progress.unlockedChapters-1);
let currentLevel = chapterStart(currentChapter)+Math.min(progress.completedByChapter[currentChapter],stagesPerChapter-1);
let instructionChoices = [
  [{prompt:'Choose an instruction for the register.',answer:'MOV R1, 1',options:['MOV R1, 2','MOV R2, 1','ADD R1, R1, R1']}],
  [{prompt:'Choose how to prepare a register value.',answer:'MOV R1, 4',options:['MOV R2, 4','MOV R1, 2','LOAD R1, [0x10]']},{prompt:'Choose how the ALU combines register values.',answer:'ADD R2, R1, R1',options:['ADD R1, R2, R2','SUB R2, R1, R1','ADD R2, R1, R2']}],
  [{prompt:'Choose a value to put in a register.',answer:'MOV R1, 7',options:['MOV R1, 9','MOV R2, 7','LOAD R1, [0x10]']},{prompt:'Choose where to save that register value.',answer:'STORE R1, [0x10]',options:['STORE R1, [0x20]','STORE R2, [0x10]','LOAD R1, [0x10]']},{prompt:'Choose how to retrieve the value into another register.',answer:'LOAD R2, [0x10]',options:['LOAD R2, [0x20]','LOAD R1, [0x10]','STORE R2, [0x10]']}],
  [{prompt:'Choose the first memory access.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']},{prompt:'Choose the second memory access.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']}],
  [{prompt:'Choose the first value.',answer:'MOV R1, 5',options:['MOV R1, 3','MOV R2, 5','LOAD R1, [0x10]']},{prompt:'Choose the second value.',answer:'MOV R2, 5',options:['MOV R2, 8','MOV R1, 5','LOAD R2, [0x10]']},{prompt:'Choose how to compare the values.',answer:'CMP R1, R2',options:['ADD R1, R2, R1','CMP R2, R1','SUB R1, R2, R1']},{prompt:'Choose the path to take when they match.',answer:'BEQ cabin',options:['BNE cabin','BGT cabin','JMP cabin']}],
  [{prompt:'Choose the memory instruction that produces the needed value.',answer:'LOAD R1, [0x10]',options:['LOAD R3, [0x10]','LOAD R1, [0x14]','STORE R1, [0x10]']},{prompt:'The next step needs that value. How can you make it wait?',answer:'NOP',options:['ADD R2, R1, R3','MOV R1, 0','STORE R1, [0x10]']},{prompt:'Choose the instruction that uses the loaded value.',answer:'ADD R2, R1, R3',options:['ADD R3, R2, R1','ADD R2, R3, R3','SUB R2, R1, R3']},{prompt:'Choose where to store the result.',answer:'STORE R2, [0x14]',options:['STORE R1, [0x10]','STORE R2, [0x10]','LOAD R2, [0x14]']}]
];
const foundationChoices=instructionChoices;
const chapterTwoChoices=[
 [{prompt:'Choose the requested memory read.',answer:'LOAD R1, [0x20]',options:['LOAD R2, [0x20]','LOAD R1, [0x10]','STORE R1, [0x20]']}],
 [{prompt:'Prepare the value.',answer:'MOV R1, 9',options:['MOV R2, 9','MOV R1, 3','LOAD R1, [0x20]']},{prompt:'Save it at 0x20.',answer:'STORE R1, [0x20]',options:['STORE R1, [0x10]','STORE R2, [0x20]','LOAD R1, [0x20]']},{prompt:'Read it into R2.',answer:'LOAD R2, [0x20]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R2, [0x20]']}],
 [{prompt:'Read the first word.',answer:'LOAD R1, [0x10]',options:['LOAD R2, [0x10]','LOAD R1, [0x14]','STORE R1, [0x10]']},{prompt:'Read its neighbor.',answer:'LOAD R2, [0x14]',options:['LOAD R1, [0x14]','LOAD R2, [0x20]','STORE R2, [0x14]']}],
 [{prompt:'Read address 0x10.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']},{prompt:'Access another address.',answer:'LOAD R2, [0x20]',options:['LOAD R2, [0x10]','LOAD R1, [0x14]','STORE R2, [0x20]']},{prompt:'Reuse the first address.',answer:'LOAD R1, [0x10]',options:['LOAD R1, [0x20]','LOAD R2, [0x10]','STORE R1, [0x10]']}],
 [{prompt:'Put 3 in R1.',answer:'MOV R1, 3',options:['MOV R2, 3','MOV R1, 9','LOAD R1, [0x14]']},{prompt:'Update address 0x14.',answer:'STORE R1, [0x14]',options:['STORE R1, [0x10]','STORE R2, [0x14]','LOAD R1, [0x14]']},{prompt:'Read the updated value into R2.',answer:'LOAD R2, [0x14]',options:['LOAD R1, [0x14]','LOAD R2, [0x10]','STORE R2, [0x14]']}]
];
const chapterFourLevels = [
 makeLesson({name:'A roomier address space',short:'Virtual addresses',region:'THE VIRTUAL MEMORY VAULT',title:'Use a virtual address.',subtitle:'Each program sees its own address space.',objective:'Read a value through virtual address 0x234 instead of naming a physical memory location.',skill:'Virtual addresses',goal:'Access memory using a virtual address.',brief:'An address in your own map',description:'Programs use virtual addresses. The memory system translates each one to a physical location, so different programs can use the same virtual address safely.',hint:'Example: VLOAD R3, [0x145] asks for a process virtual address. Look for the virtual-memory form of a read.',briefHint:'A virtual address is translated before RAM is accessed; programs do not need to name a physical location directly.',code:'VLOAD R1, [0x234]',check:s=>/\bvload\s+r1\s*,\s*\[0x234\]/.test(s),feedback:'The program requested virtual address 0x234. Hardware must translate it before physical memory can be accessed.',readout:'VA 0x234 → translation needed'}),
 makeLesson({name:'Split the address',short:'Page and offset',region:'THE PAGE TABLE RIDGE',title:'Keep the offset in place.',subtitle:'Translation changes the page number, not the offset.',objective:'Translate virtual page 0x2 to physical frame 0xA while keeping offset 0x34.',skill:'Pages + offsets',goal:'Map the virtual page to a physical frame.',brief:'Two parts of one address',description:'A virtual address has a virtual page number and an offset within that page. Translation swaps the page number for a physical frame number and leaves the offset unchanged.',hint:'Example: with 0x157 and 256-byte pages, the virtual page is 0x1 and the offset is 0x57.',briefHint:'Translation replaces the page number with a frame number but keeps the offset unchanged.',code:'TRANSLATE VPN 0x2, PFN 0xA',check:s=>/\btranslate\s+vpn\s*0x2\s*,\s*pfn\s*0xa\b/.test(s),feedback:'VPN 0x2 became PFN 0xA. The offset 0x34 stays the same, producing physical address 0xA34.',readout:'VA 0x234 → PA 0xA34'}),
 makeLesson({name:'The nearby translation',short:'TLB hit',region:'THE TLB LOOKOUT',title:'Find a cached translation.',subtitle:'The TLB remembers recent address translations.',objective:'Look up VPN 0x2 in the TLB and use its cached mapping.',skill:'Translation lookaside buffer',goal:'Use a TLB hit to translate a virtual page.',brief:'A shortcut on the map',description:'The translation lookaside buffer (TLB) caches recent virtual-to-physical page mappings. A hit avoids walking the page table.',hint:'Example: a lookup for VPN 0x1 can hit if that mapping is already in the TLB. A hit avoids the page-table walk.',briefHint:'The TLB stores recent page-to-frame mappings, much like a small translation cache.',code:'TLB_LOOKUP VPN 0x2',check:s=>/\btlb_lookup\s+vpn\s*0x2\b/.test(s),feedback:'TLB hit: VPN 0x2 maps to PFN 0xA without a page-table walk.',readout:'TLB HIT · VPN 2 → PFN A'}),
 makeLesson({name:'A longer way around',short:'Page-table walk',region:'THE PAGE TABLE RIDGE',title:'Walk the page table.',subtitle:'A TLB miss can still find a valid mapping.',objective:'After a TLB miss for VPN 0x3, walk the page table to find PFN 0xB.',skill:'TLB miss + page table',goal:'Resolve a TLB miss with a page-table walk.',brief:'Follow the map to the frame',description:'A TLB miss means the translation is not cached. The processor checks the page table in memory; if the mapping is valid, it can cache the result and continue.',hint:'Example: try VPN 0x4 in the TLB; after a miss, a page-table walk may still find it in RAM.',briefHint:'A page fault is different: the page-table entry says the page is not resident in memory.',code:'TLB_LOOKUP VPN 0x3\nPAGE_TABLE_WALK VPN 0x3, PFN 0xB',check:s=>{const a=s.search(/\btlb_lookup\s+vpn\s*0x3\b/),b=s.search(/\bpage_table_walk\s+vpn\s*0x3\s*,\s*pfn\s*0xb\b/);return a>=0&&b>a},feedback:'The TLB missed, but the page table found a valid mapping. The result can be cached in the TLB and execution continues.',readout:'TLB MISS → PAGE TABLE → PFN B'}),
 makeLesson({name:'A page from disk',short:'Page fault',region:'THE SWAP LAKE',title:'Bring a missing page in.',subtitle:'A page fault loads a needed page from storage.',objective:'Handle a fault on VPN 0x4, map it to PFN 0xC, then resume the read at offset 0x34.',skill:'Page faults + demand paging',goal:'Load a missing page before resuming the access.',brief:'The page is not in memory yet',description:'A page fault means the requested virtual page is not currently resident in RAM. The operating system fetches it from storage, installs a mapping, then restarts the access.',hint:'Example: if VPN 0x5 faults, the OS can load it into a free frame, install a mapping, then retry the access.',briefHint:'After the OS brings the page in, retry the same virtual address so the instruction can continue.',code:'PAGE_FAULT VPN 0x4\nMAP_PAGE VPN 0x4, PFN 0xC\nRESUME R1, [0x434]',check:s=>{const a=s.search(/\bpage_fault\s+vpn\s*0x4\b/),b=s.search(/\bmap_page\s+vpn\s*0x4\s*,\s*pfn\s*0xc\b/),c=s.search(/\bresume\s+r1\s*,\s*\[0x434\]/);return a>=0&&b>a&&c>b},feedback:'The OS loaded VPN 0x4 into physical frame 0xC. Resuming VA 0x434 accesses PA 0xC34 with the same offset.',readout:'FAULT → LOAD → PA 0xC34'})
];
const chapterFiveLevels = [
 makeLesson({name:'Two trails at once',short:'Independent work',region:'THE TWO-CORE TRAILHEAD',title:'Run independent work in parallel.',subtitle:'Separate cores can work at the same time.',objective:'Distribute eight independent items across two cores.',skill:'Cores + parallel work',goal:'Give independent work to multiple cores.',brief:'Two processors, one task',description:'A multicore processor has multiple cores that can execute instructions at the same time. Independent items can be divided between them.',hint:'Example: independent items 0 through 11 can be split across three cores. Find the parallel-work pattern in the choices.',briefHint:'Parallel work is easiest to divide when each item can run without waiting for the others.',code:'PARALLEL_FOR i=0..7, CORES=2',check:s=>/\bparallel_for\s+i\s*=\s*0\.\.7\s*,\s*cores\s*=\s*2\b/.test(s),feedback:'The independent iterations were split across two cores, so the cores can process different items simultaneously.',readout:'CORE 0 + CORE 1 · 8 ITEMS'}),
 makeLesson({name:'Split the workload',short:'Divide and join',region:'THE WORK SHARING PASS',title:'Share the work, then join.',subtitle:'A fork starts parallel work; a join waits for it.',objective:'Start a second core on items 4 through 7 and wait for it to finish.',skill:'Work distribution + join',goal:'Launch a worker core and synchronize at the join.',brief:'Meet back at the trail junction',description:'The main core can launch work on another core. A join point makes the program wait until that work is complete before using its result.',hint:'Example: start CORE2 on items 8 through 11, then join it before combining results.',briefHint:'The main core can do its own portion while a worker handles a separate portion.',code:'SPAWN CORE1, RANGE=4..7\nJOIN CORE1',check:s=>{const a=s.search(/\bspawn\s+core1\s*,\s*range\s*=\s*4\.\.7\b/),b=s.search(/\bjoin\s+core1\b/);return a>=0&&b>a},feedback:'CORE1 worked on its assigned range while CORE0 continued. JOIN waits for CORE1 before the result is used.',readout:'SPAWN CORE1 → JOIN'}),
 makeLesson({name:'The shared counter',short:'Spot a race',region:'THE SHARED MEMORY GROVE',title:'Notice the race condition.',subtitle:'Interleaved updates can overwrite one another.',objective:'Identify the unsafe two-core increment of one shared counter.',skill:'Race conditions',goal:'Recognize a lost update on shared data.',brief:'Two hands, one tally',description:'If both cores read the same old counter value, add one, and write back, one update can overwrite the other. This is a race condition.',hint:'Imagine two people reading the same tally, each adding one, then writing back. One update can disappear.',briefHint:'A race depends on timing: the same code can produce different results when cores interleave their accesses.',code:'RACE_DEMO counter, CORES=2',check:s=>/\brace_demo\s+counter\s*,\s*cores\s*=\s*2\b/.test(s),feedback:'Race detected: both cores can read the old counter before either write completes, so one increment is lost.',readout:'RACE · LOST UPDATE'}),
 makeLesson({name:'Take turns safely',short:'Atomic updates',region:'THE SYNCHRONIZATION CAMP',title:'Make the update atomic.',subtitle:'An atomic operation prevents a lost update.',objective:'Increment the shared counter safely from both cores.',skill:'Atomic operations',goal:'Use one atomic increment for the shared counter.',brief:'One indivisible step',description:'An atomic operation completes as one indivisible update. Competing cores cannot overwrite each other between reading and writing the shared value.',hint:'Example: an atomic increment of visits makes each read-and-update one indivisible operation.',briefHint:'Atomic updates preserve every increment even when several cores request them together.',code:'ATOMIC_ADD counter, 1, CORES=2',check:s=>/\batomic_add\s+counter\s*,\s*1\s*,\s*cores\s*=\s*2\b/.test(s),feedback:'The atomic increments are serialized safely. Both updates count, so the shared counter increases by two.',readout:'ATOMIC · COUNTER +2'}),
 makeLesson({name:'When more cores stop helping',short:'Scaling limits',region:'THE SCALING RIDGE',title:'Find the serial limit.',subtitle:'Serial work limits parallel speedup.',objective:'Compare three parallel work units with one serial unit to estimate the two-core speedup.',skill:'Amdahl’s law',goal:'Account for the part that cannot run in parallel.',brief:'A narrow path remains',description:'Adding cores only speeds up parallel work. With one quarter of the task serial and three quarters parallel, two cores give an ideal speedup of about 1.6×, not 2×.',hint:'Example: compare 9 parallel units with 1 serial unit across two cores. The serial share still limits total speedup.',briefHint:'Amdahl’s law estimates speedup from the serial fraction and the number of cores. Apply that relationship to the task’s proportions.',code:'PARALLEL_WORK 3\nSERIAL_WORK 1',check:s=>{const a=s.search(/\bparallel_work\s+3\b/),b=s.search(/\bserial_work\s+1\b/);return a>=0&&b>a},feedback:'Three quarters can use two cores, but one quarter stays serial. Amdahl’s law limits ideal speedup to about 1.6×.',readout:'2 CORES · IDEAL 1.6×'}),
];
levels=[...levels,...chapterFourLevels,...chapterFiveLevels];
const strongerHints=[
 'Use MOV: the first operand is the destination register, and the second is the value. Take both from the goal.',
 'Plan two lines: move the requested value into R1, then add R1 to itself and put the result in R2.',
 'Use three steps: create the value, store that register at the named address, then load that address into a different register.',
 'Read the target location, access a different one, then read the target again. Keep the two target reads identical.',
 'Set both registers to the same value, compare them, and branch to the cabin when the comparison is equal.',
 'Choose LOAD. Its destination should be R1 and its memory address should match the requested location.',
 'Move the requested value into a register, STORE it at the task address, then LOAD that same address into another register.',
 'Use two LOADs: put the first word in R1 and its neighbor in R2.',
 'Read the first address, read a different address, then read the first address again.',
 'MOV the requested new value into R1, STORE it at the named address, then LOAD that address into R2.',
 'Load the needed value, put one NOP after the load, use the value in ADD, then store the result.',
 'Prepare two independent input registers first; after both are ready, ADD them into R3.',
 'MOV the value into R1, then use R1 for both ADD inputs and place the sum in R2.',
 'Prepare the equal values in R1 and R2, compare those registers, and use BEQ with the cabin label.',
 'LOAD R1, place independent work before the dependent ADD, then STORE the ADD result.',
 'Use the virtual-memory read instruction, VLOAD. Its destination and virtual address both come from the goal.',
 'Replace the virtual page number with the physical frame number. Keep the offset unchanged.',
 'Look up the requested virtual page number in the TLB; this stage’s mapping is already cached.',
 'First check the TLB for the page. On a miss, walk the page table for that same page; a valid mapping is not a fault.',
 'Handle the missing page, map that same virtual page to a frame, then retry the original virtual address.',
 'Use a parallel loop over the full independent range and assign it to two cores.',
 'Spawn CORE1 on the second half of the items. Join CORE1 before using its result.',
 'Picture both cores reading the shared counter before either writes. The second write can erase the first increment.',
 'Use one atomic increment operation on the shared counter with both cores requesting it.',
 'Record the parallel and serial portions separately. Divide the parallel fraction across two cores, then add the serial fraction.'
];
const chapterThreeChoices=[
 [{prompt:'Choose independent work for the first register.',answer:'MOV R1, 2',options:['MOV R2, 2','LOAD R1, [0x10]','ADD R1, R1, R1']},{prompt:'Prepare the second value.',answer:'MOV R2, 3',options:['MOV R1, 3','LOAD R2, [0x14]','ADD R2, R1, R1']},{prompt:'Add both values into R3.',answer:'ADD R3, R1, R2',options:['ADD R2, R1, R1','SUB R3, R1, R2','ADD R3, R2, R2']}],
 [{prompt:'Create the value that will be forwarded.',answer:'MOV R1, 4',options:['MOV R2, 4','MOV R1, 2','LOAD R1, [0x10]']},{prompt:'Use R1 immediately in the ALU.',answer:'ADD R2, R1, R1',options:['ADD R1, R2, R2','SUB R2, R1, R1','ADD R2, R1, R2']}],
 [{prompt:'Set the first value.',answer:'MOV R1, 5',options:['MOV R1, 3','MOV R2, 5','LOAD R1, [0x10]']},{prompt:'Set an equal value.',answer:'MOV R2, 5',options:['MOV R2, 8','MOV R1, 5','LOAD R2, [0x10]']},{prompt:'Compare the registers.',answer:'CMP R1, R2',options:['ADD R1, R2, R1','CMP R2, R1','SUB R1, R2, R1']},{prompt:'Take the path when equal.',answer:'BEQ cabin',options:['BNE cabin','BGT cabin','JMP cabin']}],
 [{prompt:'Load the value needed by the ADD.',answer:'LOAD R1, [0x10]',options:['LOAD R3, [0x10]','LOAD R1, [0x14]','STORE R1, [0x10]']},{prompt:'Schedule independent work.',answer:'MOV R3, 2',options:['MOV R1, 2','ADD R2, R1, R3','STORE R3, [0x10]']},{prompt:'Use both values in the ADD.',answer:'ADD R2, R1, R3',options:['ADD R3, R2, R1','ADD R2, R3, R3','SUB R2, R1, R3']}]
];
const chapterFourChoices=[
 [{prompt:'Choose the virtual memory read.',answer:'VLOAD R1, [0x234]',options:['LOAD R1, [0x234]','VLOAD R2, [0x234]','VLOAD R1, [0x243]']}],
 [{prompt:'Identify the virtual page and its physical frame.',answer:'TRANSLATE VPN 0x2, PFN 0xA',options:['TRANSLATE VPN 0xA, PFN 0x2','TRANSLATE VPN 0x2, PFN 0xB','TRANSLATE VPN 0x3, PFN 0xA']}],
 [{prompt:'Look up the cached mapping for VPN 0x2.',answer:'TLB_LOOKUP VPN 0x2',options:['TLB_LOOKUP VPN 0x3','PAGE_TABLE_WALK VPN 0x2, PFN 0xA','TLB_LOOKUP VPN 0xA']}],
 [{prompt:'Check the TLB for VPN 0x3.',answer:'TLB_LOOKUP VPN 0x3',options:['TLB_LOOKUP VPN 0x2','PAGE_TABLE_WALK VPN 0x3, PFN 0xB','MAP_PAGE VPN 0x3, PFN 0xB']},{prompt:'The TLB missed. Find the valid page-table mapping.',answer:'PAGE_TABLE_WALK VPN 0x3, PFN 0xB',options:['PAGE_TABLE_WALK VPN 0x2, PFN 0xB','TLB_LOOKUP VPN 0x3','PAGE_FAULT VPN 0x3']}],
 [{prompt:'Handle the missing virtual page.',answer:'PAGE_FAULT VPN 0x4',options:['PAGE_FAULT VPN 0x3','TLB_LOOKUP VPN 0x4','MAP_PAGE VPN 0x4, PFN 0xC']},{prompt:'Map it into physical frame 0xC.',answer:'MAP_PAGE VPN 0x4, PFN 0xC',options:['MAP_PAGE VPN 0xC, PFN 0x4','PAGE_TABLE_WALK VPN 0x4, PFN 0xC','MAP_PAGE VPN 0x4, PFN 0xA']},{prompt:'Resume the original virtual read.',answer:'RESUME R1, [0x434]',options:['RESUME R2, [0x434]','RESUME R1, [0x334]','VLOAD R1, [0x434]']}]
];
const chapterFiveChoices=[
 [{prompt:'Assign independent iterations to both cores.',answer:'PARALLEL_FOR i=0..7, CORES=2',options:['PARALLEL_FOR i=0..7, CORES=1','PARALLEL_FOR i=0..6, CORES=2','SERIAL_FOR i=0..7, CORES=2']}],
 [{prompt:'Start CORE1 on the second half of the range.',answer:'SPAWN CORE1, RANGE=4..7',options:['SPAWN CORE1, RANGE=0..3','SPAWN CORE0, RANGE=4..7','PARALLEL_FOR i=4..7, CORES=1']},{prompt:'Wait for its work before using the result.',answer:'JOIN CORE1',options:['JOIN CORE0','SPAWN CORE1, RANGE=4..7','RETURN CORE1']}],
 [{prompt:'Show the unsafe shared update from two cores.',answer:'RACE_DEMO counter, CORES=2',options:['ATOMIC_ADD counter, 1, CORES=2','RACE_DEMO counter, CORES=1','PARALLEL_FOR counter, CORES=2']}],
 [{prompt:'Increment the shared counter without losing either update.',answer:'ATOMIC_ADD counter, 1, CORES=2',options:['RACE_DEMO counter, CORES=2','ADD counter, 1','ATOMIC_ADD counter, 1, CORES=1']}],
 [{prompt:'Mark the work that can use multiple cores.',answer:'PARALLEL_WORK 3',options:['PARALLEL_WORK 1','SERIAL_WORK 3','PARALLEL_WORK 2']},{prompt:'Mark the work that must remain serial.',answer:'SERIAL_WORK 1',options:['SERIAL_WORK 3','PARALLEL_WORK 1','SERIAL_WORK 2']}]
];
instructionChoices=[...foundationChoices.slice(0,5),...chapterTwoChoices,foundationChoices[5],...chapterThreeChoices,...chapterFourChoices,...chapterFiveChoices];
let selectedChoices = [];
let activeOptions = [];
let failedAttempts = 0;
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
  if((p?.version===3||p?.version===4)&&Array.isArray(p.completedByChapter))return {completedByChapter:Array.from({length:5},(_,i)=>Math.max(0,Math.min(5,p.completedByChapter[i]||0))),unlockedChapters:Math.max(1,Math.min(5,p.unlockedChapters||1)),currentChapter:Math.max(0,Math.min(4,p.currentChapter||0))};
  const legacy=Math.max(0,Math.min(6,p?.completed||0));
  return {completedByChapter:[Math.min(5,legacy),0,0,0,0],unlockedChapters:legacy>=5?2:1,currentChapter:0};
 }catch{return {completedByChapter:[0,0,0,0,0],unlockedChapters:1,currentChapter:0}}
}
function saveProgress(){progress.currentChapter=currentChapter;localStorage.setItem(storeKey,JSON.stringify({...progress,version:4}));}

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
 {rows:[{op:'MOV R1, 9',cells:pipe(0)},{op:'STORE R1, [0x20]',cells:pipe(1)},{op:'LOAD R2, [0x20]',cells:pipe(2)}],init:{reg:{R1:'—',R2:'—'},mem:{'0x20':'4'}},writes:[[5,'reg','R1','9'],[6,'mem','0x20','9'],[7,'reg','R2','9']],note:'The store updates address 0x20. The later load returns the new value.'},
 {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0)},{op:'LOAD R2, [0x14]',cells:pipe(1)}],init:{reg:{R1:'—',R2:'—'},mem:{'0x10':'A','0x14':'B'}},writes:[[5,'reg','R1','A'],[6,'reg','R2','B']],note:'The CPU read neighboring words into separate registers.'},
 {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R2, [0x20]',cells:pipe(1,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'LOAD R1, [0x10]',cells:pipe(2,['IF','ID','EX','HOLD','HOLD','MEM','WB'])}],init:{reg:{R1:'—',R2:'—'},mem:{'0x10':'A','0x20':'B'},extra:{'Cache':'empty'}},extraTitle:'Cache',writes:[[4,'extra','Cache','0x10 miss'],[6,'reg','R1','A'],[7,'extra','Cache','0x20 miss'],[8,'reg','R2','B'],[9,'extra','Cache','0x10 hit'],[10,'reg','R1','A']],note:'The third access reuses address 0x10. The cached copy avoids a main-memory trip.'},
 {rows:[{op:'MOV R1, 3',cells:pipe(0)},{op:'STORE R1, [0x14]',cells:pipe(1)},{op:'LOAD R2, [0x14]',cells:pipe(2)}],init:{reg:{R1:'—',R2:'—'},mem:{'0x14':'8'}},writes:[[5,'reg','R1','3'],[6,'mem','0x14','3'],[7,'reg','R2','3']],note:'The new value replaces the old word at 0x14 and is then read back.'}
];
const chapterThreeTraces=[
 {rows:[{op:'MOV R1, 2',cells:pipe(0)},{op:'MOV R2, 3',cells:pipe(1)},{op:'ADD R3, R1, R2',cells:pipe(2)}],init:{reg:{R1:'—',R2:'—',R3:'—'},extra:{'ALU':'idle'}},extraTitle:'ALU',writes:[[5,'reg','R1','2'],[6,'reg','R2','3'],[6,'extra','ALU','2 + 3'],[7,'reg','R3','5']],note:'Independent instructions overlap in the pipeline while the ALU combines the two register values.'},
 {rows:[{op:'MOV R1, 4',cells:pipe(0)},{op:'ADD R2, R1, R1',cells:pipe(1)}],init:{reg:{R1:'—',R2:'—'},extra:{'Forwarding':'idle'}},extraTitle:'Forwarding',writes:[[4,'extra','Forwarding','R1 → ALU'],[5,'reg','R1','4'],[6,'reg','R2','8']],note:'Forwarding supplies the result to ADD before MOV writes it back.'},
 foundationTraces[4],
 {rows:[{op:'LOAD R1, [0x10]',cells:pipe(0)},{op:'MOV R3, 2',cells:pipe(1)},{op:'ADD R2, R1, R3',cells:pipe(2)}],init:{reg:{R1:'—',R2:'—',R3:'—'},mem:{'0x10':'5'},extra:{'Schedule':'ready'}},extraTitle:'Schedule',writes:[[5,'reg','R1','5'],[6,'reg','R3','2'],[7,'reg','R2','7']],note:'Independent work runs while LOAD advances. By the time ADD needs R1, forwarding can supply it.'}
];
traces=[...foundationTraces.slice(0,5),...chapterTwoTraces,foundationTraces[5],...chapterThreeTraces];
const chapterFourTraces=[
 {rows:[{op:'VLOAD R1, [0x234]',cells:pipe(0)}],init:{reg:{R1:'—'},mem:{'PA 0xA34':'42'},extra:{'VA 0x234':'process A'}},extraTitle:'Address',writes:[[4,'extra','VA 0x234','VPN 2 · offset 34'],[5,'reg','R1','42']],note:'A process issues a virtual address. The MMU translates it before memory returns data.'},
 {rows:[{op:'TRANSLATE VPN 2 → PFN A',cells:pipe(0)}],init:{extra:{'VPN':'0x2','offset':'0x34','PFN':'—'},mem:{'PA 0xA34':'42'}},extraTitle:'Address parts',writes:[[4,'extra','PFN','0xA'],[5,'extra','PA','0xA34']],note:'Only the page number changes. The offset is copied into the physical address unchanged.'},
 {rows:[{op:'TLB_LOOKUP VPN 2',cells:pipe(0)}],init:{extra:{'TLB':'VPN 2 → PFN A'}},extraTitle:'TLB',writes:[[3,'extra','Result','hit · PFN A']],note:'A TLB hit returns the cached frame number without reading the page table.'},
 {rows:[{op:'TLB_LOOKUP VPN 3',cells:pipe(0)},{op:'PAGE_TABLE_WALK VPN 3, PFN B',cells:pipe(1)}],init:{extra:{'TLB':'VPN 3 absent','Page table':'VPN 3 → PFN B'}},extraTitle:'Translation',writes:[[3,'extra','TLB','miss'],[6,'extra','Result','PFN B · cached']],note:'The translation was absent from the TLB but present in the page table, so this is a TLB miss without a page fault.'},
 {rows:[{op:'PAGE_FAULT VPN 4',cells:pipe(0,['IF','ID','EX','MISS','MISS','MEM','WB'])},{op:'MAP_PAGE VPN 4, PFN C',cells:pipe(1)},{op:'RESUME R1, [0x434]',cells:pipe(2)}],init:{extra:{'VPN 4':'on storage','Free frame':'PFN C'},mem:{'PA 0xC34':'page data'}},extraTitle:'Page fault',writes:[[4,'extra','OS','load page'],[7,'extra','VPN 4','PFN C'],[9,'reg','R1','page data']],note:'The OS loads the absent page into RAM, installs the mapping, and restarts the original access with the same offset.'}
];
const chapterFiveTraces=[
 {rows:[{op:'CORE 0 · items 0–3',cells:pipe(0)},{op:'CORE 1 · items 4–7',cells:pipe(0)}],init:{extra:{'Core 0':'ready','Core 1':'ready'}},extraTitle:'Cores',writes:[[2,'extra','Core 0','working'],[2,'extra','Core 1','working'],[7,'extra','Result','8 items complete']],note:'Both cores execute independent iterations at the same time.'},
 {rows:[{op:'CORE 0 · items 0–3',cells:pipe(0)},{op:'SPAWN CORE1 · items 4–7',cells:pipe(1)},{op:'JOIN CORE1',cells:pipe(4)}],init:{extra:{'CORE 0':'range 0–3','CORE 1':'idle','Join':'waiting'}},extraTitle:'Work sharing',writes:[[3,'extra','CORE 1','range 4–7'],[6,'extra','Join','complete']],note:'The main core starts a worker, continues its own range, then waits at JOIN before combining results.'},
 {rows:[{op:'CORE 0 · read counter = 0',cells:pipe(0)},{op:'CORE 1 · read counter = 0',cells:pipe(1)},{op:'CORE 0 · write counter = 1',cells:pipe(2)},{op:'CORE 1 · write counter = 1',cells:pipe(3)}],init:{mem:{'counter':'0'},extra:{'Expected':'2'}},extraTitle:'Shared counter',writes:[[5,'mem','counter','1'],[6,'mem','counter','1'],[7,'extra','Actual','1 · lost update']],note:'Both cores read 0. Each writes 1, so the final value is 1 even though two increments were requested.'},
 {rows:[{op:'ATOMIC_ADD · CORE 0',cells:pipe(0)},{op:'ATOMIC_ADD · CORE 1',cells:pipe(1)}],init:{mem:{'counter':'0'},extra:{'Atomic':'ready'}},extraTitle:'Atomic update',writes:[[5,'mem','counter','1'],[6,'mem','counter','2']],note:'Each indivisible increment observes the result of the previous one. Both updates are preserved.'},
 {rows:[{op:'PARALLEL WORK · 3 units',cells:pipe(0)},{op:'SERIAL WORK · 1 unit',cells:pipe(0,['IF','ID','EX','MEM','WB'])}],init:{extra:{'Cores':'2','Serial fraction':'25%'}},extraTitle:'Amdahl’s law',writes:[[5,'extra','Ideal speedup','1.6×']],note:'Three quarters of the work gets two cores; the serial quarter remains. Ideal speedup is 1 / (0.25 + 0.75 / 2) = 1.6×.'}
];
traces=[...traces,...chapterFourTraces,...chapterFiveTraces];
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

function renderRoute(){
  const offset=chapterStart(currentChapter),chapterProgress=progress.completedByChapter[currentChapter];
  moveRobot(chapterProgress);
  const menu=$("chapter-menu-list");
  menu.innerHTML=chapterInfo.map((chapter,index)=>{const done=progress.completedByChapter[index],unlocked=index<progress.unlockedChapters,state=done===stagesPerChapter?"Complete":unlocked?"In progress":`Locked · finish Chapter ${index} to unlock`;return `<li><button type="button" class="chapter-menu-item ${index===currentChapter?"current":""}" data-chapter="${index}" ${unlocked?"":"disabled"} ${index===currentChapter?"aria-current=\"step\"":""}><span class="chapter-menu-title">${index+1}. ${chapter.title}</span><span class="chapter-menu-status">${done}/${stagesPerChapter} stages · ${state}</span></button></li>`}).join("");
  menu.querySelectorAll("[data-chapter]").forEach(button=>button.addEventListener("click",()=>loadChapter(Number(button.dataset.chapter))));
  $('chapter-count').textContent=`CHAPTER ${currentChapter+1} · ${chapterInfo[currentChapter].title} · STAGE ${Math.min(currentLevel-offset+1,stagesPerChapter)} OF ${stagesPerChapter}`;
  $('level-list').innerHTML=levels.slice(offset,offset+stagesPerChapter).map((item,local)=>{const done=local<chapterProgress,unlocked=local<=chapterProgress,state=done?'complete':unlocked?'open':'locked',global=offset+local;return `<li class="${done?'done':''}"><button type="button" class="stop ${global===currentLevel?'selected':''} ${done?'completed':''}" data-level="${global}" ${unlocked?'':'disabled'} ${global===currentLevel?'aria-current="step"':''} aria-label="Chapter ${currentChapter+1}, stage ${local+1}: ${item.short}, ${state}"><i>${done?'✓':local+1}</i><span>${item.short}</span></button></li>`}).join('');
  $('level-list').querySelectorAll('.stop').forEach(button=>button.addEventListener('click',()=>{playSound('select');loadStage(Number(button.dataset.level))}));
  const total=progress.completedByChapter.reduce((sum,value)=>sum+value,0);
  $('progress-label').textContent=`${total} of ${levels.length} stages complete · Chapter ${currentChapter+1} of ${chapterInfo.length}`;
}
function loadStage(index){
  const chapter=chapterOfLevel(index);if(chapter>=progress.unlockedChapters)return;
  stopTimers(); currentLevel=index;currentChapter=chapter;progress.currentChapter=chapter;saveProgress();
  const level=levels[index];
  $('skill-label').textContent=level.skill;
  $('mission-title').textContent=level.title; $('brief-copy').textContent=level.description; $('brief-goal').textContent=level.objective;
  failedAttempts=0;
  $('hint-text').textContent=level.hint; $('brief-hint').textContent=level.briefHint; $('hint-label').textContent='Example hint';
  $('hint-panel').hidden=true; $('hint-button').setAttribute('aria-expanded','false'); $('hint-button').textContent='Need a hint?';
  $('level-name').textContent=level.name; $('level-subtitle').textContent=level.subtitle;
  $('manual-code').open=false;
  prepareChoices(); resetCode(); renderRoute(); $('mission-scroll').scrollTop=0;
}
function setRunButton(label,disabled=false){ $('run-button').textContent=label; $('run-button').disabled=disabled; }
function say(message,kind=''){ $('console').className=`console ${kind}`; $('console').textContent=message; }
function resetMachine(){ stopTimers(); solved=false; hasRun=false; cycle=0; setRunButton('Run code'); renderMachine(); }
function resetCode(){ selectedChoices=Array(instructionChoices[currentLevel].length).fill(-1); $('code-editor').value=''; updateLines(); renderBuilder(); resetMachine(); say('Choose an instruction for each step, then run your code.'); }
// Any edit after a run clears the old result so the screen never shows stale state.
function edited(){ if(hasRun||solved||running){resetMachine();say('Program changed. Run it again to see the result.')} }

function prepareChoices(){
 activeOptions=instructionChoices[currentLevel].map(group=>{const options=[group.answer,...group.options];for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]]}return options});
}
function renderBuilder(){
 const groups=instructionChoices[currentLevel];
 $('instruction-builder').innerHTML=groups.map((group,i)=>`<fieldset class="choice-step ${selectedChoices[i]>=0?'filled':''}"><legend><i>${i+1}</i>${group.prompt}</legend><div>${activeOptions[i].map((option,j)=>`<button type="button" class="instruction-choice ${selectedChoices[i]===j?'chosen':''}" data-step="${i}" data-choice="${j}" aria-pressed="${selectedChoices[i]===j}"><code>${option}</code></button>`).join('')}</div></fieldset>`).join('');
 $('instruction-builder').querySelectorAll('.instruction-choice').forEach(button=>button.addEventListener('click',()=>{const step=Number(button.dataset.step),choice=Number(button.dataset.choice);selectedChoices[step]=choice;playSound('select');edited();renderBuilder();$('instruction-builder').querySelector(`[data-step="${step}"][data-choice="${choice}"]`).focus({preventScroll:true});$('code-editor').value=selectedChoices.map((c,i)=>c<0?'':activeOptions[i][c]).filter(Boolean).join('\n');updateLines()}));
}
function updateLines(){const n=$('code-editor').value.split('\n').length;$('line-numbers').innerHTML=Array.from({length:n},(_,i)=>i+1).join('<br>')}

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

function runCode(){
 if(running||solved)return;
 if(selectedChoices.some(choice=>choice<0)&&!$('manual-code').open){say('Choose one instruction for every step, or type your own code.','error');return}
 const code=$('code-editor').value.toLowerCase().replace(/\/\/.*$/gm,'');
 const attemptedLevel=currentLevel;
 resetMachine(); running=true; setRunButton('Running…',true);
 playSound('run'); say('Stepping through the processor…');
 if(window.matchMedia('(max-width: 900px)').matches)$('machine').scrollIntoView({behavior:reducedMotion.matches?'auto':'smooth',block:'start'});
 checkTimer=setTimeout(()=>{
   running=false;
   const level=levels[attemptedLevel];
   if(!level.check(code)){failedAttempts++;playSound('error');setRunButton('Run code');if(failedAttempts>=4){showStrongerHint();say('A stronger hint is now shown below.','error')}else say('Not quite yet. Check each instruction and its order, then run again.','error');return}
   solved=true; playSound('success'); say(level.feedback,'success');
   const chapter=chapterOfLevel(attemptedLevel),localStage=attemptedLevel-chapterStart(chapter);
   if(localStage>=progress.completedByChapter[chapter]){
    progress.completedByChapter[chapter]=localStage+1;
    if(localStage===stagesPerChapter-1&&chapter<chapterInfo.length-1)progress.unlockedChapters=Math.max(progress.unlockedChapters,chapter+2);
    saveProgress();renderRoute();
   }
   const chapterComplete=localStage===stagesPerChapter-1;
   setRunButton(chapterComplete?'Chapter complete':'Next stage',chapterComplete);
   play();
   if(chapterComplete)finishTimer=setTimeout(()=>showChapterFinish(chapter),reducedMotion.matches?900:cycleCount()*750+1400);
 },450);
}
$('run-button').addEventListener('click',()=>{if(solved){loadStage(Math.min(currentLevel+1,levels.length-1));window.scrollTo({top:0});return}runCode()});
$('reset-code').addEventListener('click',resetCode);
function showStrongerHint(){$('hint-label').textContent='Stronger hint · after 4 tries';$('hint-text').textContent=strongerHints[currentLevel];$('brief-hint').textContent='Use that structure with the exact details from the goal.';$('hint-panel').hidden=false;$('hint-button').setAttribute('aria-expanded','true')}
function toggleHint(){if($('hint-panel').hidden){if(failedAttempts>=4)showStrongerHint();else{$('hint-panel').hidden=false;$('hint-button').setAttribute('aria-expanded','true')}}else{$('hint-panel').hidden=true;$('hint-button').setAttribute('aria-expanded','false')}}
$('hint-button').addEventListener('click',toggleHint);
$('code-editor').addEventListener('input',()=>{edited();updateLines()});
$('code-editor').addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();const a=e.target,s=a.selectionStart;a.setRangeText('    ',s,a.selectionEnd,'end');updateLines()}});
$('step-back').addEventListener('click',()=>{pause();cycle=Math.max(1,cycle-1);renderMachine()});
$('step-forward').addEventListener('click',()=>{pause();cycle=Math.min(cycleCount(),cycle+1);renderMachine()});
$('replay').addEventListener('click',play);
$('continue-chapter').addEventListener('click',()=>{const next=currentChapter+1;if(next<progress.unlockedChapters)loadChapter(next)});
$('restart-chapter').addEventListener('click',restartChapter);
$('guide-button').addEventListener('click',()=>$('guide-dialog').showModal());
$('close-guide').addEventListener('click',()=>$('guide-dialog').close());
$('guide-dialog').addEventListener('click',event=>{if(event.target===$('guide-dialog'))$('guide-dialog').close()});
$('sound-toggle').addEventListener('click',()=>setSound(!soundOn));
function requestRestart(){if(!$('restart-confirm').open){$('restart-confirm').showModal();$('restart-cancel').focus()}}
function loadChapter(chapter){if(chapter<0||chapter>=progress.unlockedChapters)return;if($('finish-dialog').open)$('finish-dialog').close();currentChapter=chapter;progress.currentChapter=chapter;saveProgress();loadStage(chapterStart(chapter));window.scrollTo({top:0,behavior:'smooth'})}
function restartChapter(){const chapter=currentChapter;progress.completedByChapter[chapter]=0;progress.currentChapter=chapter;if($('finish-dialog').open)$('finish-dialog').close();saveProgress();robotStop=null;loadStage(chapterStart(chapter));window.scrollTo({top:0,behavior:'smooth'})}
function showChapterFinish(chapter){
 currentChapter=chapter;progress.currentChapter=chapter;saveProgress();
 const final=chapter===chapterInfo.length-1;
 $('finish-eyebrow').textContent=final?'ALL CHAPTERS COMPLETE':`CHAPTER ${chapter+1} COMPLETE`;
 $('finish-title').textContent=final?'Congratulations, trailblazer!':`${chapterInfo[chapter].title} complete.`;
 $('finish-copy').textContent=final?'You completed all 25 stages across CPU foundations, memory and storage, pipeline performance, virtual memory, and parallelism. You can revisit any unlocked chapter or replay this one.':`You finished all five stages in ${chapterInfo[chapter].title}. Continue forward, choose an unlocked chapter, or replay this chapter.`;
 $('finish-count').textContent='05';$('finish-summary-title').textContent=`Five stages · ${chapterInfo[chapter].title}`;$('finish-summary-topic').textContent=chapterInfo[chapter].topic;
 const next=$('continue-chapter');next.hidden=final;next.textContent=`Continue to Chapter ${chapter+2} →`;
 $('unlocked-chapters').innerHTML=`<span class="chapter-picker-label">CHOOSE AN UNLOCKED CHAPTER</span><div>${Array.from({length:progress.unlockedChapters},(_,i)=>`<button class="chapter-choice ${i===chapter?'current':''}" type="button" data-chapter="${i}" ${i===chapter?'aria-current="true"':''}>Chapter ${i+1}<small>${chapterInfo[i].title}</small></button>`).join('')}</div>`;
 $('unlocked-chapters').querySelectorAll('[data-chapter]').forEach(button=>button.addEventListener('click',()=>loadChapter(Number(button.dataset.chapter))));
 $('restart-chapter').textContent=`Restart Chapter ${chapter+1}`;
 if(!$('finish-dialog').open)$('finish-dialog').showModal();
}
function restartGame(){progress={completedByChapter:[0,0,0,0,0],unlockedChapters:1,currentChapter:0};saveProgress();if($('restart-confirm').open)$('restart-confirm').close();if($('finish-dialog').open)$('finish-dialog').close();robotStop=null;loadStage(0);window.scrollTo({top:0})}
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
