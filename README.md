# Twilight Trails

Twilight Trails is a six-stage browser game about how a processor executes instructions and moves data. Solve challenges by selecting suggested assembly instructions, run your sequence, and watch the CPU datapath respond in a misty Pacific Northwest night.

## Learning objective

After completing the game, players should be able to trace a short instruction sequence through the datapath, predict register and memory updates, distinguish cache hits from misses, predict conditional branch outcomes, and arrange instructions to resolve a load-use hazard.

## How to play

1. Open `index.html` in a modern browser. No installation or build step is needed.
2. Choose the available stage and select **Start stage**.
3. Read the task and choose one suggested instruction for each step. You can also open the editor to type your own code.
4. Select **Run code** or press **⌘/Ctrl + Enter**. Successful instructions light up the relevant datapath stages and unlock the next stage.
5. Complete all six stages. Progress and earned sparks are saved in browser local storage.

**Reveal an example** shows the current stage's complete solution. **Clear** resets your choices without running them.

## The six stages

1. **The first cycle:** `MOV` follows fetch, decode, and execute; its result is written to a register.
2. **The silver register:** `MOV` initializes a register and the ALU uses `ADD` to produce a result in another register.
3. **Save for later:** store a register value to memory, then load it back into another register.
4. **Memory in the mist:** two reads from the same address demonstrate a cache miss followed by a cache hit.
5. **A fork in the code:** compare register values and branch when they match. Feedback explains the wrong-path flush.
6. **The fast lane:** a `NOP` separates a `LOAD` from its dependent `ADD`, demonstrating a one-cycle load-use RAW hazard stall in a five-stage pipeline.

## Development

- Built with HTML, CSS, and vanilla JavaScript. The repository root is the game entry point.
- No external JavaScript libraries, server, or build process.
- The playground checks required instruction patterns for each mission and reports the corresponding simplified CPU behavior. It is an instructional model, not a complete ISA emulator.
- Progress is stored under `twilight-trails-cpu-progress-v1` in local storage.
- `thumbnail.png` is 800 × 450 pixels.
