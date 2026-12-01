# Twilight Trails

Twilight Trails is a five-level browser game about how a processor executes instructions. Write short assembly sequences in a Swift Playgrounds-inspired editor, run them, and watch the CPU datapath respond in a misty Pacific Northwest night.

## Learning objective

After completing the five trails, players should be able to trace instructions through fetch, decode, execute, memory, and writeback; explain register and ALU behavior; distinguish a cache hit from a miss; describe a conditional branch and its control hazard; and resolve a load-use RAW hazard with a pipeline stall.

## How to play

1. Open `index.html` in a modern browser. No installation or build step is needed.
2. Choose the available trail and select **Open the trail**.
3. Edit the assembly in the playground using the brief and hint.
4. Select **Run code** or press **⌘/Ctrl + Enter**. Successful instructions light up the relevant datapath stages and unlock the next level.
5. Complete all five trails. Progress and earned sparks are saved in browser local storage.

**Show me an example** restores the current trail's example code. **Reset** restores it without running it.

## The five trails

1. **The first cycle:** `MOV` follows fetch, decode, and execute; its result is written to a register.
2. **The silver register:** `MOV` initializes a register and the ALU uses `ADD` to produce a result in another register.
3. **Memory in the mist:** two loads from the same address demonstrate a cache miss followed by a cache hit.
4. **A fork in the code:** `CMP` sets condition flags and `BEQ` redirects instruction fetch. Feedback explains the wrong-path flush.
5. **The last instruction:** a `NOP` separates a `LOAD` from its dependent `ADD`, demonstrating a one-cycle load-use RAW hazard stall in a five-stage pipeline.

## Technical notes

- Built with HTML, CSS, and vanilla JavaScript. The repository root is the game entry point.
- No external JavaScript libraries, server, or build process.
- The playground checks required instruction patterns for each mission and reports the corresponding simplified CPU behavior. It is an instructional model, not a complete ISA emulator.
- Progress is stored under `twilight-trails-cpu-progress-v1` in local storage.
- `thumbnail.png` is 800 × 450 pixels.

If GitHub Pages is enabled for this repository, the expected project URL is `https://tylerlallande.github.io/TwilightTrails/`.
