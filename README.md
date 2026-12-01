# Twilight Trails

Twilight Trails is a five-chapter browser game about how a CPU processes instructions and data. Each chapter has five stages. Solve challenges by selecting suggested assembly instructions, run your sequence, and watch the CPU datapath respond in a misty Pacific Northwest night.

## Learning objective

After completing the game, players should be able to trace a short program’s data through CPU registers, the ALU, memory, and cache, and explain how cache reuse and instruction scheduling affect execution in a pipelined CPU.

## How to play

1. Open `index.html` in a modern browser. No installation or build step is needed.
2. Complete each chapter’s five stages to unlock the next, progressing through all five chapters.
3. Read the task and choose one suggested instruction for each step. You can also open the editor to type your own code.
4. Select **Run code** or press **⌘/Ctrl + Enter**. Watch instructions move through the five-stage pipeline; registers and memory update as the run proceeds. Use the timing chart to inspect or replay cycles.
5. At each chapter’s finish, continue to the next chapter, choose an unlocked chapter, or restart the current chapter. Chapter 5 ends with a congratulations screen. Progress is saved in browser local storage.

**Need a hint?** gives a comparable example. After four incorrect runs, it shows a more specific hint. **Clear** resets your choices without running them.

## The chapters

1. **CPU Basics:** CPU instruction cycle, registers, and ALU operations.
2. **Moving Data:** registers, memory addresses, loads, stores, and stored values.
3. **Memory Speed:** cache hits and misses, repeated access, and spatial and temporal locality.
4. **Pipeline Challenges:** instruction overlap, forwarding, branch flushes, load-use hazards, and scheduling.
5. **CPU Capstone:** trace values through registers, memory, cache, the ALU, and a pipelined instruction sequence.

## Chapter themes

Every chapter stays at twilight, with its own season and a constellation that draws its topic:

1. Spring blossoms, with a CPU chip constellation.
2. Summer fireflies, with data moving between two stores.
3. Autumn leaves and pumpkins, with stacked cache and memory levels.
4. Winter snow, with staggered pipeline stages.
5. A summit night with trail lanterns, a flag, and a capstone star.

## Development

- Built with HTML, CSS, and vanilla JavaScript. The repository root is the game entry point.
- No external JavaScript libraries, server, or build process.
- The pipeline animation replays a fixed trace for each stage's required sequence (see `traces` in `app.js`). It assumes data forwarding, resolves branches in EX, and shows an illustrative cache miss penalty. Chapter 3 uses a simplified cache model that retains the demonstrated blocks.
- The playground checks required instruction patterns for each mission and reports the corresponding simplified CPU behavior. It is an instructional model, not a complete ISA emulator.
- Per-chapter stage progress and unlocked chapters are saved in browser local storage.
- `thumbnail.png` is 800 × 450 pixels.
