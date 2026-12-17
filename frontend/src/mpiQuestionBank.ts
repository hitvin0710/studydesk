export type MpiQuestion = { topicId: number; number: number; difficulty: "Easy" | "Medium" | "Hard"; text: string; sourceTag: string; };

export const mpiQuestionBank: MpiQuestion[] = [
  {
    "topicId": 1,
    "number": 1,
    "difficulty": "Easy",
    "text": "Differentiate between a microprocessor, a microcontroller, and a microcomputer in terms of on-chip peripherals and typical use cases.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 1,
    "number": 2,
    "difficulty": "Easy",
    "text": "Explain the functional differences between Von Neumann (Princeton) and Harvard computer architectures.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 3,
    "difficulty": "Easy",
    "text": "Define word length, address bus width, and data bus width; calculate maximum addressable memory for a 20-bit address bus.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 4,
    "difficulty": "Easy",
    "text": "Trace the exact sequence of steps in the Fetch-Decode-Execute instruction cycle using PC, MAR, MDR, and IR.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 1,
    "number": 5,
    "difficulty": "Easy",
    "text": "Distinguish between system bus lines: address bus (unidirectional), data bus (bidirectional), and control bus.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 1,
    "number": 6,
    "difficulty": "Easy",
    "text": "Summarize the architectural evolution from Intel 4004 to 8008, 8080, 8085, and 8086 (data width, address space, clock).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 7,
    "difficulty": "Easy",
    "text": "Define Little-Endian vs. Big-Endian byte ordering; show how `12345678H` is stored starting at address `1000H` in both.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 8,
    "difficulty": "Easy",
    "text": "Differentiate between RISC and CISC philosophies with respect to instruction length, addressing modes, and register count.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 1,
    "number": 9,
    "difficulty": "Easy",
    "text": "Explain the role of the ALU, Control Unit, and Register File inside a CPU.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 1,
    "number": 10,
    "difficulty": "Easy",
    "text": "Differentiate between volatile (SRAM, DRAM) and non-volatile (ROM, EPROM, EEPROM, Flash) memory technologies.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 11,
    "difficulty": "Easy",
    "text": "Explain the difference between static RAM (6T cell) and dynamic RAM (1T-1C cell) in terms of speed, density, and refresh requirements.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 12,
    "difficulty": "Easy",
    "text": "Define machine language, assembly language, and high-level language; explain the roles of assembler, linker, and loader.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 1,
    "number": 13,
    "difficulty": "Easy",
    "text": "Calculate the number of address lines and data lines required for a $64\\text{K} \\times 8$ and a $1\\text{M} \\times 16$ memory chip.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 14,
    "difficulty": "Easy",
    "text": "Define clock period, clock frequency, T-state, machine cycle, and instruction cycle.",
    "sourceTag": "Ivy/Princeton"
  },
  {
    "topicId": 1,
    "number": 15,
    "difficulty": "Easy",
    "text": "What is the significance of tri-state logic buffers on shared microprocessor buses?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 16,
    "difficulty": "Medium",
    "text": "A CPU has a 24-bit address bus and a 16-bit data bus. If memory is byte-addressable, what is the maximum memory capacity in MB and in 16-bit words?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 17,
    "difficulty": "Medium",
    "text": "Explain the Von Neumann bottleneck and how instruction prefetch queues and split L1 caches mitigate it.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 1,
    "number": 18,
    "difficulty": "Medium",
    "text": "Compare accumulator-based, register-memory, and load-store (register-register) ISA designs using the expression `C = A + B`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 19,
    "difficulty": "Medium",
    "text": "Calculate CPI and MIPS for a 10 MHz processor executing a program with 40% ALU (2 cycles), 30% loads (4 cycles), 20% stores (3 cycles), and 10% branches (3 cycles).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 20,
    "difficulty": "Medium",
    "text": "Explain how memory hierarchy (registers → cache → main memory → secondary storage) exploits temporal and spatial locality.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 1,
    "number": 21,
    "difficulty": "Medium",
    "text": "Contrast Memory-Mapped I/O and Isolated (I/O-Mapped) I/O in terms of address space, instruction set, and control signals.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 1,
    "number": 22,
    "difficulty": "Medium",
    "text": "Compare Programmed I/O (polling), Interrupt-Driven I/O, and Direct Memory Access (DMA) in terms of CPU utilization and latency.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 23,
    "difficulty": "Medium",
    "text": "A DRAM chip has 1024 rows and must be refreshed every 64 ms. If each refresh cycle takes 100 ns, what percentage of time is spent on refresh?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 24,
    "difficulty": "Medium",
    "text": "Explain why multiplexing address and data buses reduces IC pin count and describe the hardware overhead (latches) required to demultiplex them.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 1,
    "number": 25,
    "difficulty": "Medium",
    "text": "Distinguish between synchronous and asynchronous bus protocols; explain how handshaking (`READY`/`WAIT`) accommodates slow memory.",
    "sourceTag": "Ivy/UPenn"
  },
  {
    "topicId": 1,
    "number": 26,
    "difficulty": "Medium",
    "text": "Explain the concept of memory interleaving (low-order vs. high-order) and its impact on memory bandwidth.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 27,
    "difficulty": "Medium",
    "text": "Compute the effective memory access time (EMAT) for a system with a 92% cache hit rate, 2 ns cache access time, and 40 ns main memory access time.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 28,
    "difficulty": "Medium",
    "text": "Explain how two's complement arithmetic simplifies hardware adder/subtractor design and define overflow vs. carry.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 1,
    "number": 29,
    "difficulty": "Medium",
    "text": "Differentiate between microprogrammed control units and hardwired control units in terms of speed, flexibility, and silicon area.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 1,
    "number": 30,
    "difficulty": "Medium",
    "text": "Explain how BCD (Binary Coded Decimal) representation differs from binary and why microprocessors include decimal adjust hardware.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 31,
    "difficulty": "Medium",
    "text": "How many $4\\text{K} \\times 4$ RAM chips are needed to build a $64\\text{K} \\times 8$ memory module? How many address lines go to the chip decoder?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 32,
    "difficulty": "Medium",
    "text": "Explain the role of the Stack Pointer (SP) during subroutine calls and interrupts; contrast full-descending vs. empty-ascending stacks.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 1,
    "number": 33,
    "difficulty": "Medium",
    "text": "Describe how parity bits and Hamming codes detect and correct single-bit errors in microcomputer memory.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 1,
    "number": 34,
    "difficulty": "Medium",
    "text": "Explain bus contention (bus fighting) and how timing margins (`t_float`, `t_enable`) prevent simultaneous drivers on a bidirectional bus.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 35,
    "difficulty": "Medium",
    "text": "If a processor's clock frequency doubles while its CPI increases by 25% due to memory wait states, compute the net speedup.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 36,
    "difficulty": "Hard",
    "text": "Derive the maximum sustainable bus bandwidth (in MB/s) for a 16-bit multiplexed bus running at 8 MHz where each read takes 4 T-states plus 1 wait state.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 1,
    "number": 37,
    "difficulty": "Hard",
    "text": "Design a formula for the number of wait states required when interfacing a 12 MHz CPU (read window = $2.5T - 45\\text{ ns}$) with a 250 ns EPROM and a 15 ns address decoder.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 38,
    "difficulty": "Hard",
    "text": "Analyze the trade-off between burst-mode transfers and single-word transfers on a shared system bus with arbitration overhead.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 39,
    "difficulty": "Hard",
    "text": "Prove why a 16-bit processor with an 8-bit external data bus (like the 8088) suffers a performance penalty on word fetches compared to a 16-bit external bus (8086).",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 1,
    "number": 40,
    "difficulty": "Hard",
    "text": "A system uses a 32-bit bus with 20% DMA bus stealing at 10 MHz. Calculate the effective CPU throughput degradation if the CPU normally executes 1 instruction every 5 cycles.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 41,
    "difficulty": "Hard",
    "text": "Compare daisy-chained bus arbitration, polling arbitration, and independent-request arbitration in terms of fairness, starvation, and propagation delay.",
    "sourceTag": "Ivy/Princeton"
  },
  {
    "topicId": 1,
    "number": 42,
    "difficulty": "Hard",
    "text": "Analyze how wait-state insertion affects pipeline stalls vs. non-pipelined prefetch queues during consecutive branch instructions.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 43,
    "difficulty": "Hard",
    "text": "Given an instruction mix where 25% of instructions access memory (1.4 memory accesses per memory instruction on average), compute the minimum memory bandwidth needed to sustain 4 MIPS on a 16-bit bus.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 44,
    "difficulty": "Hard",
    "text": "Explain memory alignment constraints on multi-byte architectures and calculate the bus-cycle penalty of misaligned 16-bit and 32-bit reads.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 1,
    "number": 45,
    "difficulty": "Hard",
    "text": "Contrast write-through vs. write-back cache policies when a DMA controller directly modifies main memory (cache coherency problem).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 1,
    "number": 46,
    "difficulty": "Hard",
    "text": "Derive the total silicon/pin trade-off of multiplexing 16 address/data lines vs. dedicated buses in a 40-pin DIP package.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 47,
    "difficulty": "Hard",
    "text": "A processor executes 30% branches; 60% are taken. A prefetch queue holds 6 bytes and flushes on taken branches (costing 3 extra cycles). Calculate the average CPI penalty.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 1,
    "number": 48,
    "difficulty": "Hard",
    "text": "Explain why Harvard architecture is preferred in DSPs and microcontrollers while modified Harvard architecture dominates modern general-purpose CPUs.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 1,
    "number": 49,
    "difficulty": "Hard",
    "text": "Evaluate the impact of bus capacitance and fan-out limits on maximum clock frequency; explain when bidirectional transceivers (e.g., 74LS245) become mandatory.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 1,
    "number": 50,
    "difficulty": "Hard",
    "text": "Formulate Amdahl's Law for a microprocessor system where upgrading the ALU speeds up arithmetic by $4\\times$ (35% of execution time) while I/O remains unchanged.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 2,
    "number": 1,
    "difficulty": "Easy",
    "text": "Draw and explain the internal block diagram of the 8086 divided into the Bus Interface Unit (BIU) and Execution Unit (EU).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 2,
    "difficulty": "Easy",
    "text": "List all 14 internal 16-bit registers of the 8086 grouped into General Purpose, Pointer/Index, Segment, and Control registers.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 3,
    "difficulty": "Easy",
    "text": "Calculate the 20-bit physical address if `CS = 2400H` and `IP = 1234H`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 4,
    "difficulty": "Easy",
    "text": "What is the size of each memory segment in the 8086, and what is the minimum offset between two overlapping segments (paragraph boundary)?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 5,
    "difficulty": "Easy",
    "text": "List all 9 active flags in the 8086 16-bit FLAGS register, separating the 6 status flags from the 3 control flags.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 6,
    "difficulty": "Easy",
    "text": "What is the purpose of the 6-byte instruction prefetch queue in the 8086 BIU, and why does the 8088 have only a 4-byte queue?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 7,
    "difficulty": "Easy",
    "text": "Explain the default segment-offset register pairings in the 8086 (`CS:IP`, `SS:SP/BP`, `DS:BX/SI/DI`, `ES:DI`).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 8,
    "difficulty": "Easy",
    "text": "State the function of the `MN/MX'` pin on the 8086 and summarize Minimum Mode vs. Maximum Mode.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 9,
    "difficulty": "Easy",
    "text": "Identify the multiplexed pins on the 8086 (`AD0–AD15`, `A16/S3–A19/S6`, `BHE'/S7`) and state which IC demultiplexes them.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 10,
    "difficulty": "Easy",
    "text": "What is the function of the `ALE` (Address Latch Enable) pin and during which T-state is it asserted?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 11,
    "difficulty": "Easy",
    "text": "State the functions of `DT/R'` and `DEN'` pins in Minimum Mode and the IC they control (74LS245).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 12,
    "difficulty": "Easy",
    "text": "What is the reset vector address of the 8086 (`FFFF0H`), and what values are loaded into `CS` and `IP` upon `RESET`?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 13,
    "difficulty": "Easy",
    "text": "Differentiate between the `NMI` and `INTR` pins on the 8086.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 14,
    "difficulty": "Easy",
    "text": "Explain the role of the `READY` pin and the `TEST'` pin (used with the `WAIT` instruction).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 15,
    "difficulty": "Easy",
    "text": "How is the 1 MB memory of the 8086 organized into Even (Lower) and Odd (Upper) banks? Which signals select each bank?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 16,
    "difficulty": "Medium",
    "text": "Construct the truth table for `BHE'` and `A0` showing all 4 combinations (whole word, upper byte, lower byte, none) and the data lines used (`D0–D7` vs. `D8–D15`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 17,
    "difficulty": "Medium",
    "text": "Explain what happens when the 8086 reads a 16-bit word from an odd address like `00005H` (misaligned access): trace both bus cycles.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 18,
    "difficulty": "Medium",
    "text": "Decode the status signals `S4` and `S3` to determine which segment register is currently being accessed by the BIU.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 19,
    "difficulty": "Medium",
    "text": "Give two different `Segment:Offset` pairs that map to the exact same physical address `4A3B2H`, and determine the total number of such pairs for any given address.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 20,
    "difficulty": "Medium",
    "text": "Explain what happens on physical address wrap-around when `CS = FFFFH` and `IP = 0020H` (the 20-bit address wrap / A20 origin).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 21,
    "difficulty": "Medium",
    "text": "Trace a Minimum Mode memory read bus cycle (T1, T2, T3, Tw, T4) showing `CLK`, `ALE`, `AD0–AD15`, `A16–A19`, `M/IO'`, `RD'`, `DT/R'`, and `DEN'`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 22,
    "difficulty": "Medium",
    "text": "Trace a Minimum Mode memory write bus cycle (T1–T4) and highlight how `WR'` timing differs from `RD'` timing.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 23,
    "difficulty": "Medium",
    "text": "In Maximum Mode, decode the 3-bit status lines `S2'`, `S1'`, `S0'` fed to the 8288 Bus Controller for all 8 possible bus cycles.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 24,
    "difficulty": "Medium",
    "text": "Explain the role of the 8284 Clock Generator in an 8086 system (33% duty cycle clock, `RESET` synchronization, `READY` synchronization).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 25,
    "difficulty": "Medium",
    "text": "Explain the `QS1` and `QS0` queue status pins in Maximum Mode and how an 8087 math coprocessor uses them to track the 8086 instruction stream.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 26,
    "difficulty": "Medium",
    "text": "Explain the `LOCK'` pin in Maximum Mode and how it guarantees atomic read-modify-write operations in multiprocessor systems.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 27,
    "difficulty": "Medium",
    "text": "Compare `HOLD`/`HLDA` (Minimum Mode) with `RQ'/GT0'` and `RQ'/GT1'` (Maximum Mode) for bus mastership transfer.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 28,
    "difficulty": "Medium",
    "text": "Why does the 8086 BIU wait until at least 2 bytes are empty in the instruction queue before initiating a prefetch cycle?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 29,
    "difficulty": "Medium",
    "text": "Calculate the starting and ending physical addresses of a segment whose base register holds `3F00H`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 30,
    "difficulty": "Medium",
    "text": "Explain the difference between `CF` (Carry Flag) and `OF` (Overflow Flag) using 8-bit signed and unsigned addition examples (`7FH + 01H` and `FFH + 01H`).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 31,
    "difficulty": "Medium",
    "text": "Explain how `TF` (Trap Flag), `IF` (Interrupt Flag), and `DF` (Direction Flag) alter EU execution behavior.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 32,
    "difficulty": "Medium",
    "text": "Why are `BP` and `SP` associated with `SS` by default while `BX`, `SI`, and `DI` are associated with `DS`?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 33,
    "difficulty": "Medium",
    "text": "Explain the conditions under which the 8086 BIU flushes its 6-byte instruction queue and the resulting cycle penalty.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 34,
    "difficulty": "Medium",
    "text": "Why does the 8086 require 3 octal latches (74LS373) and 2 bidirectional transceivers (74LS245) in a fully buffered Minimum Mode system?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 35,
    "difficulty": "Medium",
    "text": "Given `DS = 1000H`, `SS = 2000H`, `BP = 0100H`, `SI = 0050H`, calculate the physical address accessed by `MOV AX, [BP + SI + 10H]`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 36,
    "difficulty": "Hard",
    "text": "Design the bus-buffering schematic for an 8086 in Maximum Mode using 8284, 8288, three 74LS373s, and two 74LS245s, specifying every control pin connection.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 37,
    "difficulty": "Hard",
    "text": "An 8086 runs at 5 MHz (1 T-state = 200 ns). If `ALE` is active during T1 and data must be valid 30 ns before the end of T3, calculate the maximum allowed memory access time without wait states.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 38,
    "difficulty": "Hard",
    "text": "Explain how 8086 memory segmentation enables position-independent code (relocatable programs) and isolates code, data, and stack without an MMU.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 2,
    "number": 39,
    "difficulty": "Hard",
    "text": "Analyze the exact timing conflict if an 8086 tries to fetch an opcode from an odd address vs. an even address when the prefetch queue is empty.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 40,
    "difficulty": "Hard",
    "text": "Suppose an 8086 executes `MOV [1001H], AX` where `DS = 2000H` and `AX = 5678H`. Specify the exact values of `A19–A0`, `BHE'`, `D15–D8`, and `D7–D0` during both write bus cycles.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 41,
    "difficulty": "Hard",
    "text": "Explain how the `RQ'/GT0'` bidirectional handshake works over 3 clock cycles (Request pulse → Grant pulse → Release pulse) and why `RQ'/GT0'` has higher priority than `RQ'/GT1'`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 42,
    "difficulty": "Hard",
    "text": "Why does the 8086 keep `S6` always LOW during T2–T4, and how does `S5` reflect the state of the `IF` flag?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 43,
    "difficulty": "Hard",
    "text": "Determine the exact number of unique physical addresses in the 8086 that can be represented by *fewer* than 4096 distinct `Segment:Offset` combinations (considering wrap-around vs. non-wrap-around).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 44,
    "difficulty": "Hard",
    "text": "Explain the hardware hazard if `BHE'` is mistakenly ignored during a byte write to an even address when interfacing two 8-bit RAM chips.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 2,
    "number": 45,
    "difficulty": "Hard",
    "text": "Compare bus cycle overhead when executing a tight loop of 2-byte instructions from an aligned even address vs. an unaligned odd address on an 8086.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 46,
    "difficulty": "Hard",
    "text": "During an interrupt acknowledge cycle in Maximum Mode (`S2'S1'S0' = 000`), trace the two consecutive `INTA'` pulses generated by the 8288 and explain what happens on `AD0–AD7` during each.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 2,
    "number": 47,
    "difficulty": "Hard",
    "text": "Explain why `RESET` must remain HIGH for at least 4 clock cycles on the 8086 and list the exact reset state of all segment registers, `IP`, `FLAGS`, and the instruction queue.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 2,
    "number": 48,
    "difficulty": "Hard",
    "text": "If an 8086 operates at 8 MHz and executes a 16-bit word read from `00003H` with 1 wait state per bus cycle, compute the total time in nanoseconds for the read.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 2,
    "number": 49,
    "difficulty": "Hard",
    "text": "Contrast the 8086's segmented 20-bit architecture with a flat 20-bit architecture: discuss register-width constraints, pointer arithmetic, and compiler code generation complexity.",
    "sourceTag": "Ivy/UPenn"
  },
  {
    "topicId": 2,
    "number": 50,
    "difficulty": "Hard",
    "text": "A designer accidentally swaps `BHE'` and `A0` on the chip-select logic of the Even and Odd RAM banks. Predict the exact observable failure when executing `MOV AL, [0000H]` and `MOV AX, [0000H]`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 1,
    "difficulty": "Easy",
    "text": "List all 7 major data-addressing modes of the 8086 with one valid assembly example for each.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 2,
    "difficulty": "Easy",
    "text": "Differentiate between Immediate, Register, and Direct addressing modes; give an example of an illegal immediate destination operand.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 3,
    "difficulty": "Easy",
    "text": "Which registers are legally permitted inside square brackets `[...]` for 8086 Register Indirect and Based-Indexed addressing?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 4,
    "difficulty": "Easy",
    "text": "Explain why `MOV [1000H], [2000H]` and `MOV DS, 1234H` are illegal instructions in 8086 assembly.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 5,
    "difficulty": "Easy",
    "text": "Differentiate between `MOV AX, [2000H]` and `MOV AX, 2000H` (and in MASM: `MOV AX, VAR` vs. `MOV AX, OFFSET VAR`).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 6,
    "difficulty": "Easy",
    "text": "Calculate the Effective Address (EA) and Physical Address (PA) for `MOV AL, [BX + SI + 05H]` given `DS = 3000H`, `BX = 1000H`, `SI = 0200H`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 7,
    "difficulty": "Easy",
    "text": "Explain the purpose of a Segment Override Prefix (e.g., `MOV AX, ES:[BX]`) and identify which segment register cannot be overridden for instruction fetches.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 8,
    "difficulty": "Easy",
    "text": "Distinguish between `LEA BX, [SI + 10H]` and `MOV BX, OFFSET VAR`. Why can `LEA` compute runtime addresses that `OFFSET` cannot?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 9,
    "difficulty": "Easy",
    "text": "Explain the difference between `XCHG AX, BX` and `MOV AX, BX`; can `XCHG` exchange two memory operands?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 10,
    "difficulty": "Easy",
    "text": "Explain the operation of `PUSH` and `POP` on `SP`; why can the 8086 only push/pop 16-bit words and not 8-bit registers?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 11,
    "difficulty": "Easy",
    "text": "Trace `ADD AL, BL` and `ADC AL, BL` for `AL = 85H`, `BL = 92H`, `CF = 1`; give the resulting `AL`, `CF`, `ZF`, `SF`, `PF`, `AF`, `OF`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 12,
    "difficulty": "Easy",
    "text": "Differentiate between `AND AL, 0FH` and `TEST AL, 0FH` in terms of destination modification and flags affected.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 13,
    "difficulty": "Easy",
    "text": "Show how `XOR AX, AX` clears `AX` and state its effect on `CF`, `OF`, `ZF`, `SF`, and `PF`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 14,
    "difficulty": "Easy",
    "text": "Explain the difference between `NEG AL` (two's complement) and `NOT AL` (one's complement) on `AL = 05H` and `AL = 00H`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 15,
    "difficulty": "Easy",
    "text": "Identify the fields in the standard 8086 machine instruction format: Opcode (6 bits), `D` bit, `W` bit, `MOD` (2 bits), `REG` (3 bits), `R/M` (3 bits).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 16,
    "difficulty": "Medium",
    "text": "Encode `MOV AX, BX` and `MOV [BX + SI], CL` into hexadecimal machine code using the 8086 Opcode/MOD-REG-R/M tables.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 17,
    "difficulty": "Medium",
    "text": "Decode the 8086 machine code `8B 47 10` (given `8B` = `MOV reg, r/m` with `D=1, W=1`) into its exact assembly instruction.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 18,
    "difficulty": "Medium",
    "text": "Explain the special case `MOD = 00` and `R/M = 110` in the 8086 `MOD-R/M` encoding table: why does `[BP]` require an 8-bit zero displacement (`MOD = 01`)?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 19,
    "difficulty": "Medium",
    "text": "Explain the `S` (sign-extend) bit in immediate arithmetic instructions like `ADD AX, 05H` (`83 C0 05` vs. `05 05 00`) and how it reduces code size.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 20,
    "difficulty": "Medium",
    "text": "Compare `INC AX` and `ADD AX, 1` with respect to flags affected—specifically why `INC` does not modify `CF`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 21,
    "difficulty": "Medium",
    "text": "Trace `SUB AL, BL` and `CMP AL, BL` for `AL = 40H` and `BL = 80H`; compute all 6 status flags and interpret signed vs. unsigned comparison.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 22,
    "difficulty": "Medium",
    "text": "Explain `CBW` and `CWD` and show why they are necessary before `IDIV` but not before `DIV`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 23,
    "difficulty": "Medium",
    "text": "Trace `MUL BL` vs. `IMUL BL` when `AL = F0H` and `BL = 04H`; give the exact 16-bit result in `AX` and the state of `CF` and `OF`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 24,
    "difficulty": "Medium",
    "text": "Trace `DIV BL` when `AX = 1234H` and `BL = 10H`. Under what exact condition does `DIV` trigger a Type 0 divide overflow interrupt?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 25,
    "difficulty": "Medium",
    "text": "Explain the `XLAT` (translate) instruction: which registers does it implicitly use, and how does it perform fast lookup-table conversion?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 26,
    "difficulty": "Medium",
    "text": "Explain `LDS SI, [2000H]` and `LES DI, [2000H]`: how many bytes are read from memory, and in what order are the offset and segment loaded?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 27,
    "difficulty": "Medium",
    "text": "Given an array of 16-bit signed integers starting at `DS:1000H`, show how Based-Indexed-with-Displacement addressing `[BX + SI + 04H]` accesses element `arr[i][j]` of a 2D array.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 28,
    "difficulty": "Medium",
    "text": "Contrast `LAHF`/`SAHF` with `PUSHF`/`POPF`: which flags are saved by each?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 29,
    "difficulty": "Medium",
    "text": "Explain `PTR` overrides (`BYTE PTR`, `WORD PTR`): why does `MOV [BX], 05H` cause an assembly error while `MOV BYTE PTR [BX], 05H` succeeds?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 30,
    "difficulty": "Medium",
    "text": "Calculate the instruction length in bytes for: (a) `MOV AL, 05H`, (b) `MOV AX, [1234H]`, (c) `ADD WORD PTR [BX+SI+1234H], 5678H`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 31,
    "difficulty": "Medium",
    "text": "Show how `DAA` (Decimal Adjust after Addition) adjusts `AL` after `ADD AL, BL` for `AL = 59H` and `BL = 38H` (packed BCD).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 32,
    "difficulty": "Medium",
    "text": "Show how `DAS` (Decimal Adjust after Subtraction) adjusts `AL` after `SUB AL, BL` for `AL = 42H` and `BL = 19H`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 33,
    "difficulty": "Medium",
    "text": "Explain how `AAA`, `AAS`, `AAM`, and `AAD` operate on unpacked BCD numbers in `AL`/`AH`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 34,
    "difficulty": "Medium",
    "text": "Why does the 8086 provide short 1-byte opcodes for `MOV AL/AX, mem` and `ADD AL/AX, imm` (accumulator-specific encodings)?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 35,
    "difficulty": "Medium",
    "text": "Identify which segment register is used by default for `[BP + DI]`, `[BX + DI]`, `[SI + 20H]`, and `ES:[BP + SI]`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 36,
    "difficulty": "Hard",
    "text": "Hand-assemble the instruction `ADD WORD PTR ES:[BP + DI + 0100H], 1234H` completely, including the segment override prefix (`26H`), opcode, `MOD-REG-R/M`, displacement, and immediate bytes.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 37,
    "difficulty": "Hard",
    "text": "Why can `POP CS` not be safely used on the 8086 (and was removed in 80286+), whereas `PUSH CS` is valid?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 38,
    "difficulty": "Hard",
    "text": "Analyze the byte-length encoding efficiency of 8086 variable-length instructions (1 to 6 bytes) vs. fixed-length 32-bit RISC instructions in terms of instruction cache footprint and decoder complexity.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 3,
    "number": 39,
    "difficulty": "Hard",
    "text": "Explain the exact behavior of `PUSH SP` on the 8086 (pushes the decremented `SP`) vs. the 80286/80386 (pushes the original `SP`), and show how software uses this to detect an 8086 CPU.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 40,
    "difficulty": "Hard",
    "text": "Write the exact 8086 instruction sequence (using `ADD`/`ADC`) to add two 64-bit unsigned integers stored in Little-Endian format at `[SI]` and `[DI]` without clobbering `CF` during loop indexing (hint: `INC` vs. `ADD`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 41,
    "difficulty": "Hard",
    "text": "Predict the exact `AX`, `DX`, `CF`, and `OF` values after executing `MOV AX, -50` followed by `CWD` and `MOV BX, 7` and `IDIV BX`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 42,
    "difficulty": "Hard",
    "text": "Prove why `MOV SS, AX` automatically disables maskable interrupts (`INTR`) for the immediately following instruction (`MOV SP, BX`), and explain the stack corruption bug that would occur otherwise.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 43,
    "difficulty": "Hard",
    "text": "Determine the exact flags (`CF, PF, AF, ZF, SF, OF`) after executing `MOV AL, 80H` followed by `NEG AL`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 44,
    "difficulty": "Hard",
    "text": "Explain why `CMP A, B` followed by signed conditional branches checks `SF != OF` (for `<`) rather than just `SF = 1`.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 3,
    "number": 45,
    "difficulty": "Hard",
    "text": "Show how `AAD` converts a 2-digit unpacked BCD number in `AX` to binary *before* `DIV`, whereas `AAM` converts binary to unpacked BCD *after* `MUL`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 46,
    "difficulty": "Hard",
    "text": "Given a 3-byte instruction `81 7C 04 12 34` (Wait—5 bytes!), decode each field given opcode `81H` with `REG = 111` (`CMP r/m16, imm16`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 47,
    "difficulty": "Hard",
    "text": "Explain why `MOV CS, AX` is illegal while `JMP FAR` modifies `CS:IP` atomically.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 3,
    "number": 48,
    "difficulty": "Hard",
    "text": "Write a branchless 8086 assembly sequence (using `CWD` and `XOR`/`SUB`) to compute the absolute value `|AX|` of a 16-bit signed integer.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 3,
    "number": 49,
    "difficulty": "Hard",
    "text": "Calculate the exact machine-code size and memory-bus fetches required for `MOV ES:[BX+SI+04H], AX` when fetched from an odd address.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 3,
    "number": 50,
    "difficulty": "Hard",
    "text": "Explain how prefix bytes (`26H`, `2EH`, `36H`, `3EH`, `F0H`, `F2H`, `F3H`) interact with interrupt resumption on the 8086 (the famous 8086 multi-prefix `REP` + segment-override interrupt bug).",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 4,
    "number": 1,
    "difficulty": "Easy",
    "text": "Differentiate between `SHL`/`SAL` and `SHR`/`SAR` on `AL = 96H` with `CL = 2`; show the resulting `AL` and `CF`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 2,
    "difficulty": "Easy",
    "text": "Differentiate between `ROL`/`ROR` and `RCL`/`RCR` on `AL = B3H` with `CF = 1`, `CL = 1`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 3,
    "difficulty": "Easy",
    "text": "Why does the 8086 only allow shift/rotate counts to be either `1` or in register `CL` (not an arbitrary immediate like `SHL AX, 4`)?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 4,
    "difficulty": "Easy",
    "text": "List the 8086 flag manipulation instructions (`CLC`, `STC`, `CMC`, `CLD`, `STD`, `CLI`, `STI`) and state their effects.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 5,
    "difficulty": "Easy",
    "text": "Differentiate between Short Jump (`-128` to `+127`), Near Jump (intra-segment), and Far Jump (inter-segment).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 6,
    "difficulty": "Easy",
    "text": "Explain the difference between unsigned conditional jumps (`JA`, `JAE`, `JB`, `JBE`) and signed conditional jumps (`JG`, `JGE`, `JL`, `JLE`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 7,
    "difficulty": "Easy",
    "text": "What is the maximum jump range of any conditional jump instruction (`JZ`, `JNZ`, `JC`, etc.) in the 8086, and how do you jump further?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 8,
    "difficulty": "Easy",
    "text": "Explain the exact operation of `LOOP`, `LOOPE`/`LOOPZ`, and `LOOPNE`/`LOOPNZ`; which register do they decrement and which flags do they test?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 9,
    "difficulty": "Easy",
    "text": "Trace what happens if `CX = 0000H` upon entering a `LOOP` instruction (hint: 65,536 iterations), and explain how `JCXZ` prevents this bug.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 10,
    "difficulty": "Easy",
    "text": "Differentiate between `CALL NEAR` and `CALL FAR` in terms of what is pushed onto the stack and how `RET` / `RETF` restores control.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 11,
    "difficulty": "Easy",
    "text": "Explain the 5 primitive 8086 string instructions (`MOVS`, `CMPS`, `SCAS`, `LODS`, `STOS`) and their implicit registers (`DS:SI`, `ES:DI`, `AL`/`AX`).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 12,
    "difficulty": "Easy",
    "text": "How does the Direction Flag (`DF`) affect `SI` and `DI` during `MOVSB` vs. `MOVSW`?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 13,
    "difficulty": "Easy",
    "text": "Differentiate between the `REP`, `REPE`/`REPZ`, and `REPNE`/`REPNZ` prefixes and specify which string instructions pair with each.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 14,
    "difficulty": "Easy",
    "text": "Explain the processor control instructions: `NOP`, `HLT`, `WAIT`, `ESC`, and `LOCK`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 15,
    "difficulty": "Easy",
    "text": "What does `RET 06H` do to `IP` and `SP`, and in which calling convention (`stdcall`/`Pascal` vs. `cdecl`) is it used?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 16,
    "difficulty": "Medium",
    "text": "Trace the exact register and flag state after: `MOV AL, 85H; STC; RCR AL, 1; SAR AL, 1`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 17,
    "difficulty": "Medium",
    "text": "Show how to multiply an unsigned number in `AX` by 10 using only `SHL` and `ADD` instructions (no `MUL`).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 18,
    "difficulty": "Medium",
    "text": "Write a 4-instruction sequence using `REP MOVSW` to copy 500 bytes from `DS:1000H` to `ES:2000H` in the forward direction.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 19,
    "difficulty": "Medium",
    "text": "What happens if source (`DS:1000H`) and destination (`ES:1002H`, with `DS = ES`) overlap during a `REP MOVSB` of 100 bytes? How do you fix it using `STD`?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 20,
    "difficulty": "Medium",
    "text": "Explain how `REPNE SCASB` searches a null-terminated string for a character; write the formula to recover the exact index of the match from `DI`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 21,
    "difficulty": "Medium",
    "text": "Explain how `REPE CMPSB` compares two 20-byte strings and how to determine whether `STR1 < STR2`, `STR1 == STR2`, or `STR1 > STR2` afterward.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 22,
    "difficulty": "Medium",
    "text": "Compute the 8-bit signed displacement byte for a `JNZ` instruction located at offset `0120H` (2 bytes long) jumping back to label `AGAIN` at offset `0110H`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 23,
    "difficulty": "Medium",
    "text": "Compute the 16-bit displacement for a `CALL NEAR` instruction at `0200H` (3 bytes long) calling a procedure at `0540H`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 24,
    "difficulty": "Medium",
    "text": "Compare `CALL BX` (indirect near) vs. `CALL WORD PTR [BX]` vs. `CALL DWORD PTR [BX]` (indirect far).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 25,
    "difficulty": "Medium",
    "text": "How is `OF` (Overflow Flag) affected by `SHL AL, 1` vs. `SHL AL, CL` (when `CL > 1`)?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 26,
    "difficulty": "Medium",
    "text": "Explain why `LODSB` is almost never used with the `REP` prefix, while `STOSB` is frequently used with `REP` (e.g., `memset`).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 27,
    "difficulty": "Medium",
    "text": "Trace `INT 21H` vs. `CALL FAR`: list the exact 3 words pushed onto the stack by `INT n` and explain why `IRET` must be used instead of `RETF`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 28,
    "difficulty": "Medium",
    "text": "Explain how `INTO` (Interrupt on Overflow) works and when it triggers a Type 4 interrupt.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 29,
    "difficulty": "Medium",
    "text": "Explain how `LOCK XCHG AL, [SEMAPHORE]` implements a spinlock / mutual exclusion primitive in a dual-8086 system.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 30,
    "difficulty": "Medium",
    "text": "Explain how `ESC` and `WAIT` coordinate execution between the 8086 CPU and the 8087 Floating-Point Coprocessor.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 31,
    "difficulty": "Medium",
    "text": "Trace a 32-bit left shift of `DX:AX` by 1 bit using `SHL AX, 1` and `RCL DX, 1`; extend it to a 32-bit arithmetic right shift.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 32,
    "difficulty": "Medium",
    "text": "Show how to set bit 5, clear bit 2, toggle bit 7, and test bit 3 of `AL` using bitwise instructions (`OR`, `AND`, `XOR`, `TEST`).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 33,
    "difficulty": "Medium",
    "text": "Explain the `JPE`/`JP` (Parity Even) and `JPO`/`JNP` (Parity Odd) jumps; why does `PF` only examine the lower 8 bits of a 16-bit result?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 34,
    "difficulty": "Medium",
    "text": "Contrast `SAR AX, 1` with `IDIV 2` for negative odd integers (e.g., `AX = -5`): explain why `SAR` rounds toward $-\\infty$ while `IDIV` truncates toward $0$.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 35,
    "difficulty": "Medium",
    "text": "Write a short sequence to reverse the bit order of an 8-bit register `AL` into `BL` using `RCR`/`RCL` and `LOOP`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 36,
    "difficulty": "Hard",
    "text": "Hand-encode `JNZ -12` (`75 F4`) and `JMP NEAR +0100H` (`E9 00 01`), proving why `IP` points to the *next* instruction before adding the displacement.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 37,
    "difficulty": "Hard",
    "text": "Given a loop using `REPE CMPSB` where two strings differ at the *very last* byte (`CX` reaches `0`), explain why testing `JCXZ` alone fails to detect equality and why `JZ`/`JNZ` must be tested instead.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 38,
    "difficulty": "Hard",
    "text": "Design a jump-table implementation of a C `switch(x)` statement (for `x` in `0..7`) using `JMP WORD PTR CS:[BX + TABLE]` and analyze its $O(1)$ branch performance vs. an `if-else` chain.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 4,
    "number": 39,
    "difficulty": "Hard",
    "text": "Explain how `NOP` (`90H`) is actually encoded as `XCHG AX, AX` in the 8086 ISA and why it takes 3 clock cycles without modifying any flags.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 40,
    "difficulty": "Hard",
    "text": "Trace the exact contents of the stack (addresses and bytes) after `SP = 1000H`, `CS = 2000H`, `IP = 0050H`, `FLAGS = 0246H` executes `CALL FAR 3000H:0100H` followed by `PUSH BP; MOV BP, SP; SUB SP, 04H`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 41,
    "difficulty": "Hard",
    "text": "Explain why `REP MOVSW` is nearly twice as fast as `REP MOVSB` on an 8086 only when both `SI` and `DI` are even; quantify the degradation when one is even and one is odd.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 42,
    "difficulty": "Hard",
    "text": "Write a 6-instruction 8086 routine to count the number of set bits (popcount) in `AX` without using a lookup table.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 43,
    "difficulty": "Hard",
    "text": "Predict the exact output in `AX` after executing: `MOV AX, 0001H; MOV CX, 4; L1: SHL AX, 1; ADC AX, 0; LOOP L1` vs. replacing `SHL` with `ROL`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 44,
    "difficulty": "Hard",
    "text": "Explain how stack frames (`BP`-relative addressing) enable reentrant and recursive procedures in 8086 assembly; draw the stack frame for a recursive `fact(3)` call.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 4,
    "number": 45,
    "difficulty": "Hard",
    "text": "Explain why executing `HLT` with `IF = 0` permanently locks the CPU until `NMI` or `RESET` occurs.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 46,
    "difficulty": "Hard",
    "text": "Show how to implement a 64-bit unsigned right shift by `CL` bits across `DX:CX:BX:AX` (saving `CL` or using memory) without corrupting the shift count.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 47,
    "difficulty": "Hard",
    "text": "Explain the difference between `MOVSW` with `ES:` override vs. `DS:` override: why can the source segment (`DS:SI`) be overridden (e.g., `ES:MOVSB` → `ES:SI` to `ES:DI`), whereas the destination segment (`ES:DI`) can never be overridden?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 4,
    "number": 48,
    "difficulty": "Hard",
    "text": "Write a macro vs. a `NEAR` procedure in MASM for swapping two 16-bit words; analyze the code-size vs. execution-time trade-off.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 4,
    "number": 49,
    "difficulty": "Hard",
    "text": "Trace what happens if an interrupt occurs mid-way through a `REP MOVSW` of 1000 words: what values of `IP`, `CX`, `SI`, and `DI` are preserved so `IRET` resumes cleanly?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 4,
    "number": 50,
    "difficulty": "Hard",
    "text": "Explain how self-modifying code interacts with the 8086 6-byte instruction prefetch queue (a write to an instruction 2 bytes ahead executes the *old* prefetched opcode unless a jump flushes the queue).",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 5,
    "number": 1,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to find the largest and smallest unsigned 8-bit numbers in an array of 20 bytes at `DS:2000H`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 2,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to compute the 16-bit sum and 8-bit average of an array of 10 unsigned bytes.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 3,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to count the number of positive, negative, and zero elements in a signed 16-bit array of size `N`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 5,
    "number": 4,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to convert a 2-digit packed BCD number in `AL` (e.g., `58H`) into its binary equivalent (`3AH`).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 5,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to convert an 8-bit binary number (0–99) into packed BCD.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 6,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to convert a lowercase ASCII string terminated by `'$'` to uppercase in-place.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 7,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to reverse an ASCII string of length `N` in-place using `SI` and `DI`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 8,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to check whether a given string of length `N` is a palindrome and set `AL = 1` if true, `0` otherwise.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 5,
    "number": 9,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to compute the factorial of a number `N` ($0 \\le N \\le 8$) iteratively and store the 16-bit result in `AX`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 10,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to generate the first `N` Fibonacci numbers (16-bit) and store them in an array.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 11,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to convert a single hexadecimal digit (`0–9`, `A–F`) in `AL` to its ASCII character code.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 12,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to convert an ASCII hex digit (`'0'–'9'`, `'A'–'F'`) in `AL` to its 4-bit binary value.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 13,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to count the number of occurrences of a target byte `KEY` in an array using `SCASB`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 5,
    "number": 14,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP to separate even and odd numbers from an array into two separate destination arrays.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 15,
    "difficulty": "Easy",
    "text": "Write an 8086 ALP using `XLAT` to convert a 4-bit BCD digit (0–9) into a 7-segment common-cathode display code.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 16,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to sort an array of `N` signed 16-bit integers in ascending order using Bubble Sort with an early-exit swapped flag.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 17,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to perform Binary Search on a sorted array of `N` 16-bit unsigned integers, returning the index in `BX` or `FFFFH` if not found.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 5,
    "number": 18,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to add two multi-byte (e.g., 10-digit) packed BCD numbers stored in memory using `ADC` and `DAA`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 19,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to multiply two 32-bit unsigned numbers (`DX:AX` × `BX:CX`) producing a 64-bit result in memory.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 20,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to compute the GCD (Greatest Common Divisor) of two 16-bit unsigned integers using Euclid's algorithm.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 5,
    "number": 21,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to find a substring `PAT` of length `M` inside a text `TXT` of length `N` using `REPE CMPSB`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 22,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to compute an exact 10 ms software time delay loop for an 8086 running at 5 MHz, showing the T-state calculation for every instruction.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 23,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to convert a 16-bit unsigned binary number in `AX` into a 5-digit ASCII decimal string for display.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 24,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to convert a 5-digit ASCII decimal string into a 16-bit binary integer in `AX` (checking for overflow).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 25,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to transpose an $N \\times N$ matrix of 16-bit integers in-place.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 5,
    "number": 26,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to multiply two $3 \\times 3$ matrices of 8-bit unsigned integers into a $3 \\times 3$ matrix of 16-bit integers.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 27,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP using DOS `INT 21H` functions (`01H`, `02H`, `09H`, `0AH`, `4CH`) to read a user's name and print `\"Hello, <name>\"`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 28,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to compute the integer square root $\\lfloor \\sqrt{N} \\rfloor$ of a 16-bit unsigned number using the odd-number subtraction method ($1+3+5+\\dots$).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 29,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to compute even parity for a block of 100 bytes and append an 8-bit XOR checksum at the end.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 30,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to test whether a given 16-bit unsigned integer `N` is prime.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 5,
    "number": 31,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to pack an array of 16 unpacked BCD digits into 8 packed BCD bytes.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 32,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to insert a new 16-bit element into a sorted array while maintaining sorted order (shifting elements backward with `STD` + `REP MOVSW`).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 33,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to merge two sorted arrays of sizes `M` and `N` into a single sorted array of size `M+N`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 34,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to remove duplicate elements in-place from a sorted array of 16-bit integers and return the new length in `CX`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 35,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to convert a Gray code byte in `AL` to binary and vice versa (`G = B ^ (B >> 1)`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 5,
    "number": 36,
    "difficulty": "Hard",
    "text": "Write a recursive 8086 procedure using `BP`-based stack frames to compute `nCr` (binomial coefficient) or `fact(n)`, preserving all callee-saved registers.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 37,
    "difficulty": "Hard",
    "text": "Write a 32-bit by 16-bit unsigned division routine (`DX:AX / BX`) that avoids Type 0 divide overflow when the quotient exceeds 16 bits, returning a 32-bit quotient.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 5,
    "number": 38,
    "difficulty": "Hard",
    "text": "Write an 8086 ALP implementing QuickSort (or Insertion Sort) on an array of 16-bit signed integers using an explicit stack.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 5,
    "number": 39,
    "difficulty": "Hard",
    "text": "Write an 8086 ALP to compute a CRC-8 (polynomial `0x07`) over a 64-byte packet in memory.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 40,
    "difficulty": "Hard",
    "text": "Write an 8086 ALP for a simple 4-function RPN (postfix) calculator operating on a stack of 16-bit signed integers.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 41,
    "difficulty": "Hard",
    "text": "Write an 8086 ALP to perform fixed-point Q8.8 multiplication of two signed numbers with proper rounding and saturation.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 42,
    "difficulty": "Hard",
    "text": "Write a reentrant 8086 procedure (no static/global variables) that computes a dot product of two 16-bit vectors passed by pointer on the stack.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 5,
    "number": 43,
    "difficulty": "Hard",
    "text": "Write an 8086 ALP to find the length of the longest run of consecutive `1` bits in a 32-bit doubleword `DX:AX`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 5,
    "number": 44,
    "difficulty": "Hard",
    "text": "Write a nested-loop 1-second delay subroutine for an 8 MHz 8086, accounting accurately for `CALL`, `RET`, `LOOP` taken (17 cycles) vs. not taken (5 cycles), and `PUSH`/`POP`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 45,
    "difficulty": "Hard",
    "text": "Write an 8086 ALP to sort an array of pointers to null-terminated strings lexicographically using `CMPSB` without moving the string data itself.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 5,
    "number": 46,
    "difficulty": "Hard",
    "text": "Write an 8086 ALP to implement a circular ring buffer (`enqueue` and `dequeue` procedures) of 256 bytes using power-of-2 index wrap-around.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 47,
    "difficulty": "Hard",
    "text": "Optimize a 16-bit memory-fill routine using `REP STOSW` that handles arbitrary unaligned starting addresses and odd byte counts cleanly.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 5,
    "number": 48,
    "difficulty": "Hard",
    "text": "Write an 8086 ALP to evaluate a polynomial $P(x) = a_n x^n + \\dots + a_0$ using Horner's method for 16-bit signed integers.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 5,
    "number": 49,
    "difficulty": "Hard",
    "text": "Write an 8086 ALP to perform a 64-bit by 32-bit restoring binary division using shift-and-subtract loops.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 5,
    "number": 50,
    "difficulty": "Hard",
    "text": "Write a DOS TSR (Terminate and Stay Resident) skeleton in 8086 assembly that hooks `INT 1CH` (timer tick) and increments a memory counter every tick.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 1,
    "difficulty": "Easy",
    "text": "Why must 8086 memory be organized into Even (`D0–D7`) and Odd (`D8–D15`) banks when interfacing 8-bit wide RAM/EPROM chips?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 2,
    "difficulty": "Easy",
    "text": "Which address lines of the 8086 connect directly to a $32\\text{K} \\times 8$ memory chip in a 16-bit bank pair (`A1–A15` vs. `A0–A14`)? Explain why `A0` is not connected to the chip's address pins.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 3,
    "difficulty": "Easy",
    "text": "Differentiate between Full (Exhaustive) Address Decoding and Partial Address Decoding; define foldback (shadow/mirror) memory.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 4,
    "difficulty": "Easy",
    "text": "State the exact pin functions of a standard 2764 ($8\\text{K} \\times 8$ EPROM) and 6264 ($8\\text{K} \\times 8$ SRAM): `CE'`, `OE'`, `WE'`, `A0–A12`, `D0–D7`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 5,
    "difficulty": "Easy",
    "text": "Why must EPROM always be mapped to include the top of the 8086 address space (`FFFF0H–FFFFFH`)?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 6,
    "difficulty": "Easy",
    "text": "Why must RAM typically be mapped starting at `00000H` in an 8086 system (hint: Interrupt Vector Table)?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 7,
    "difficulty": "Easy",
    "text": "Explain the operation of the 74LS138 (3-to-8 decoder) including its three enable pins (`G1`, `G2A'`, `G2B'`).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 8,
    "difficulty": "Easy",
    "text": "Explain how `M/IO'` is used in memory address decoding to prevent I/O cycles from accidentally selecting RAM/EPROM.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 9,
    "difficulty": "Easy",
    "text": "Calculate the number of $16\\text{K} \\times 8$ SRAM chips required to build a 64 KB RAM subsystem for an 8086, and state how many are in the even bank vs. odd bank.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 10,
    "difficulty": "Easy",
    "text": "Why does the 8086 need separate write-enable signals (`WR_EVEN'` and `WR_ODD'`) for RAM banks, whereas `RD'` can often be shared directly with both banks?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 11,
    "difficulty": "Easy",
    "text": "Write the Boolean logic equations for `WR_EVEN'` and `WR_ODD'` in terms of `WR'`, `A0`, and `BHE'`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 12,
    "difficulty": "Easy",
    "text": "What is the size of the address block decoded by a single output of a 74LS138 if its inputs are `A19, A18, A17`?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 13,
    "difficulty": "Easy",
    "text": "Define memory access time ($t_{AA}$), chip-enable access time ($t_{CE}$), and output-enable access time ($t_{OE}$).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 14,
    "difficulty": "Easy",
    "text": "What is a PROM/PAL/PLD address decoder, and why is it preferred over discrete NAND/74LS138 gates in compact designs?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 15,
    "difficulty": "Easy",
    "text": "Determine the starting and ending hex addresses of a 32 KB memory block selected when `A19=1, A18=1, A17=1, A16=1, A15=1`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 16,
    "difficulty": "Medium",
    "text": "Interface two $16\\text{K} \\times 8$ EPROMs (32 KB total) to an 8086 ending at `FFFFFH` using a 74LS138 decoder. Show the complete address map and gate connections.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 17,
    "difficulty": "Medium",
    "text": "Interface four $8\\text{K} \\times 8$ SRAM chips (32 KB total) to an 8086 starting at `00000H` using a 74LS138. Derive the exact even and odd chip address ranges.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 18,
    "difficulty": "Medium",
    "text": "Design a memory interface for 64 KB EPROM (using $32\\text{K} \\times 8$ chips) at the top of memory and 64 KB RAM (using $16\\text{K} \\times 8$ chips) starting at `00000H` with full decoding.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 19,
    "difficulty": "Medium",
    "text": "Given a partial decoding circuit where `A19` and `A18` are left unconnected (don't-care) for a 64 KB RAM at `00000H–0FFFFH`, list all foldback (mirror) address ranges.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 20,
    "difficulty": "Medium",
    "text": "Explain why connecting `RD'` directly to `OE'` of both even and odd RAM banks is safe during a byte read, but connecting `WR'` directly to `WE'` of both banks causes data corruption during a byte write.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 21,
    "difficulty": "Medium",
    "text": "Explain how the 8086 Minimum Mode control signals (`M/IO'`, `RD'`, `WR'`) are combined using logic gates to generate `MEMR'`, `MEMW'`, `IOR'`, and `IOW'`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 22,
    "difficulty": "Medium",
    "text": "Design a 1-wait-state generator circuit using a D flip-flop (74LS74) and the 8284 `RDY1` input for a slow EPROM bank while keeping fast RAM at 0 wait states.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 23,
    "difficulty": "Medium",
    "text": "An 8086 system has 128 KB RAM starting at `20000H` built from $32\\text{K} \\times 8$ chips. Find the ending address, number of chips, and address lines connected to the decoder.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 24,
    "difficulty": "Medium",
    "text": "Explain how `CAS'` and `RAS'` row/column address multiplexing works when interfacing DRAM (e.g., 4164 or 41256) to an 8086.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 25,
    "difficulty": "Medium",
    "text": "Describe the role of a DRAM controller (e.g., Intel 8203/8208) in generating `RAS'`, `CAS'`, address multiplexing, and periodic refresh cycles.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 26,
    "difficulty": "Medium",
    "text": "A designer uses a 74LS138 with `A16, A15, A14` on inputs `C, B, A`, `G1 = A19`, `G2A' = A18`, `G2B' = A17`. What is the exact address range selected by output `Y5'`?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 27,
    "difficulty": "Medium",
    "text": "Show how to interface an 8-bit wide battery-backed NVRAM (only connected to `D0–D7`) to an 8086; explain what addresses software must use to access consecutive bytes (even addresses only).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 28,
    "difficulty": "Medium",
    "text": "Calculate the worst-case timing budget (setup/hold margins) for a 5 MHz 8086 reading from a 200 ns EPROM through a 74LS373 latch (25 ns), 74LS138 decoder (20 ns), and 74LS245 transceiver (15 ns).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 29,
    "difficulty": "Medium",
    "text": "Compare NAND-gate decoding vs. 74LS138 decoding vs. 74LS139 (dual 2-to-4) decoding for interfacing 32 KB EPROM and 16 KB RAM.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 30,
    "difficulty": "Medium",
    "text": "Explain how `MEMW_EVEN'` and `MEMW_ODD'` can be generated either at the chip-select (`CS'`) level or at the write-enable (`WE'`) level; compare power consumption and bus contention of both approaches.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 31,
    "difficulty": "Medium",
    "text": "Design a memory map for an 8086 system requiring 16 KB EPROM at `FC000H–FFFFFH`, 32 KB SRAM at `00000H–07FFFH`, and 32 KB SRAM at `40000H–47FFFH`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 32,
    "difficulty": "Medium",
    "text": "If a $16\\text{K} \\times 8$ RAM chip's `A13` pin is accidentally tied to GND, what is the observable behavior when writing to `00000H` and `04000H`?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 33,
    "difficulty": "Medium",
    "text": "Explain the purpose of decoupling capacitors ($0.1\\,\\mu\\text{F}$) placed across $V_{CC}$ and GND of every RAM/EPROM IC during high-speed bus switching.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 34,
    "difficulty": "Medium",
    "text": "Explain how bank switching (memory paging via an output latch) allows an 8086 to access more than 1 MB of physical memory (EMS — Expanded Memory Specification).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 35,
    "difficulty": "Medium",
    "text": "Given an 8086 with `CS'` active-low logic `CS' = (A19 · A18 · A17' · M/IO')'`, calculate the total memory size decoded and its start/end hex addresses.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 36,
    "difficulty": "Hard",
    "text": "Design a complete, contention-free memory interface for 256 KB SRAM (using $64\\text{K} \\times 8$ chips) starting at `00000H` and 64 KB EPROM (using $32\\text{K} \\times 8$ chips) ending at `FFFFFH` on an 8086 in Maximum Mode (using `MRDC'`, `MWTC'` from 8288).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 37,
    "difficulty": "Hard",
    "text": "A 10 MHz 8086 (T = 100 ns) has $t_{AVDV} = 2.5T - 55\\text{ ns}$ and $t_{RLDV} = 1.5T - 45\\text{ ns}$. Determine the minimum number of wait states required for a 250 ns EPROM with 22 ns latch delay and 18 ns transceiver delay.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 38,
    "difficulty": "Hard",
    "text": "Analyze a bus-contention hazard when switching from a slow EPROM read (`t_DF = 60 ns` output float delay) to an immediately following SRAM write on the next bus cycle; calculate if a wait state or buffer isolation is needed.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 6,
    "number": 39,
    "difficulty": "Hard",
    "text": "Design a programmable wait-state circuit using a shift register (74LS164) that injects 0 wait states for RAM (`00000H–7FFFFH`), 2 wait states for EPROM (`F0000H–FFFFFH`), and 3 wait states for I/O.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 40,
    "difficulty": "Hard",
    "text": "Design a 16-bit ECC/Parity memory subsystem for an 8086 that stores 1 parity bit per byte (using two $32\\text{K} \\times 9$ SRAMs and 74LS280 parity generators/checkers) and triggers `NMI` on a read parity error.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 41,
    "difficulty": "Hard",
    "text": "Write the Boolean equations to program a PAL16L8 address decoder for 64 KB RAM at `00000H`, 32 KB Video RAM at `B8000H`, and 32 KB BIOS ROM at `F8000H`, including `BHE'`/`A0` bank qualification.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 42,
    "difficulty": "Hard",
    "text": "Explain why byte-wide parity checking must be qualified with `BHE'` and `A0` during single-byte reads so an unselected bank doesn't trigger false `NMI` parity errors.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 43,
    "difficulty": "Hard",
    "text": "A memory system uses two $32\\text{K} \\times 8$ SRAMs mapped to `80000H–8FFFFH`, but the PCB designer forgot to connect `M/IO'` to the decoder. Describe the exact failure when `OUT 80H, AL` or `IN AL, 00H` executes.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 44,
    "difficulty": "Hard",
    "text": "Design a dual-port memory arbitration interface allowing both an 8086 and a secondary controller to share a 16 KB SRAM using `READY` wait-state insertion on contention.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 6,
    "number": 45,
    "difficulty": "Hard",
    "text": "Analyze the write-pulse width ($t_{WP}$) and data-hold time ($t_{DH}$) timing equations for an 8086 writing to a 6264 SRAM at 8 MHz; verify whether `MWTC'` or `AMWC'` (Advanced Memory Write Command from 8288) is required.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 46,
    "difficulty": "Hard",
    "text": "Calculate the exact physical address range where two partially decoded memory banks overlap if Bank 1 ignores `A16` (mapped at `00000H`, 64 KB) and Bank 2 ignores `A17` (mapped at `10000H`, 64 KB).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 6,
    "number": 47,
    "difficulty": "Hard",
    "text": "Explain how Flash memory (NOR Flash) interfacing to an 8086 differs from EPROM during in-circuit programming (command sequences, sector erase, `READY/BUSY'` polling).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 6,
    "number": 48,
    "difficulty": "Hard",
    "text": "Design an odd/even 16-bit memory interface using four $64\\text{K} \\times 4$ SRAM chips (128 KB total) starting at `40000H`—specify data-bus nibble wiring (`D0–D3`, `D4–D7`, `D8–D11`, `D12–D15`).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 6,
    "number": 49,
    "difficulty": "Hard",
    "text": "Evaluate the thermal and dynamic power dissipation ($P = C V^2 f$) savings of gating `CE'` with `A0`/`BHE'` (placing the unselected bank in standby) vs. keeping `CE'` active and gating only `WE'`/`OE'`.",
    "sourceTag": "Ivy/UPenn"
  },
  {
    "topicId": 6,
    "number": 50,
    "difficulty": "Hard",
    "text": "Suppose an 8086 boots from `FFFF0H` where a `JMP FAR 0000H:1000H` is stored, but `A19` is stuck at `0` on the PCB. Trace what actually happens on `RESET`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 1,
    "difficulty": "Easy",
    "text": "Differentiate between Isolated (I/O-Mapped) I/O and Memory-Mapped I/O in the 8086 across address space, instructions, and control signals.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 2,
    "difficulty": "Easy",
    "text": "List all forms of the 8086 `IN` and `OUT` instructions (fixed 8-bit port vs. variable 16-bit port in `DX`, 8-bit `AL` vs. 16-bit `AX`).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 3,
    "difficulty": "Easy",
    "text": "What is the maximum number of 8-bit I/O ports and 16-bit I/O ports addressable in 8086 Isolated I/O space?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 4,
    "difficulty": "Easy",
    "text": "Why can `IN AL, 0F0H` access port `00F0H` directly, whereas accessing port `03F8H` requires loading `DX` first (`MOV DX, 03F8H; IN AL, DX`)?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 5,
    "difficulty": "Easy",
    "text": "State the exact state of `M/IO'`, `RD'`, and `WR'` during an 8086 `IN` cycle and an `OUT` cycle in Minimum Mode.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 6,
    "difficulty": "Easy",
    "text": "Which hardware IC is typically used to build a simple 8-bit output port (e.g., 74LS373 latch or 74LS374 flip-flop) and an 8-bit input port (74LS244 tri-state buffer)?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 7,
    "difficulty": "Easy",
    "text": "Why must an input port use a tri-state buffer (74LS244) rather than connecting switches directly to the 8086 data bus?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 8,
    "difficulty": "Easy",
    "text": "Why must an output port use a latch/register (74LS373/374) rather than a simple buffer when driving LEDs?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 9,
    "difficulty": "Easy",
    "text": "Which data bus lines (`D0–D7` vs. `D8–D15`) are used when an 8086 executes `OUT 80H, AL` vs. `OUT 81H, AL`?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 10,
    "difficulty": "Easy",
    "text": "What happens to address lines `A16–A19` during an 8086 Isolated I/O instruction (`IN`/`OUT`)?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 11,
    "difficulty": "Easy",
    "text": "Explain why Memory-Mapped I/O allows using *any* memory-referencing instruction (`ADD`, `AND`, `MOVSB`, `INC`) directly on I/O registers.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 12,
    "difficulty": "Easy",
    "text": "How many address lines (`A0–A7` vs. `A0–A15`) must be decoded for fixed-port I/O vs. variable-port I/O?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 13,
    "difficulty": "Easy",
    "text": "Explain the role of `IORC'` and `IOWC'` generated by the 8288 Bus Controller in Maximum Mode.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 14,
    "difficulty": "Easy",
    "text": "Explain handshaking (strobed) I/O using `STB'`, `IBF`, `OBF'`, and `ACK'` signals between a CPU and a slow peripheral like a printer.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 15,
    "difficulty": "Easy",
    "text": "In 8086 Isolated I/O, what is the difference between accessing a 16-bit port at an even address (`0080H`) vs. an odd address (`0081H`)?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 16,
    "difficulty": "Medium",
    "text": "Design an 8-bit output port at I/O address `F0H` (even) driving 8 LEDs using a 74LS374, 74LS138, and basic gates (full 8-bit decoding).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 17,
    "difficulty": "Medium",
    "text": "Design an 8-bit input port at I/O address `F1H` (odd) reading 8 DIP switches using a 74LS244; specify exact data bus connections (`D8–D15`) and `BHE'` decoding.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 18,
    "difficulty": "Medium",
    "text": "Design a 16-bit I/O port at address `0200H` (even) using two 74LS374 latches so it supports byte writes to `0200H`, byte writes to `0201H`, and word writes to `0200H`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 19,
    "difficulty": "Medium",
    "text": "Design a Memory-Mapped 8-bit input port and 8-bit output port sharing address `80000H` (read reads switches, write drives LEDs).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 20,
    "difficulty": "Medium",
    "text": "Explain why an 8-bit peripheral chip (like 8255 or 8254) connected to `D0–D7` on an 8086 is typically wired with `A1` and `A2` (skipping `A0`) so its 4 internal registers appear at consecutive *even* addresses (`80H, 82H, 84H, 86H`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 21,
    "difficulty": "Medium",
    "text": "Conversely, if an 8-bit peripheral is wired to `D8–D15` with `BHE'` qualifying its `CS'`, at what addresses (`81H, 83H, 85H, 87H`) do its registers appear?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 22,
    "difficulty": "Medium",
    "text": "Analyze what happens if a designer forgets to include `M/IO' = 0` in an I/O port decoder for address `0080H`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 23,
    "difficulty": "Medium",
    "text": "Calculate the exact I/O port addresses decoded by a 74LS138 whose `A, B, C` inputs are `A3, A4, A5`, with `G1 = A7`, `G2A' = A6`, `G2B' = M/IO'`, and `A0 = 0` (even bank).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 24,
    "difficulty": "Medium",
    "text": "Compare edge-triggered latches (74LS374, clocked on rising edge of `IOW'`) vs. level-sensitive transparent latches (74LS373) for output port interfacing.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 25,
    "difficulty": "Medium",
    "text": "Write an 8086 polling loop that reads a status port at `03FDH`, waits until bit 5 (`TX_READY`) is `1`, and then writes a byte from `[SI]` to data port `03F8H`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 26,
    "difficulty": "Medium",
    "text": "Calculate the maximum polling transfer rate (in bytes/sec) of a 5 MHz 8086 executing a tight `IN AL, DX / TEST AL, 20H / JZ` loop.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 27,
    "difficulty": "Medium",
    "text": "Explain optical isolation (optocouplers like 4N25) and Darlington drivers (ULN2003) when interfacing 8086 TTL I/O ports to high-voltage/inductive loads (relays, motors).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 28,
    "difficulty": "Medium",
    "text": "Design an interface for a $4 \\times 4$ matrix keypad using one 8-bit output port (4 row drivers) and one 8-bit input port (4 column inputs with pull-up resistors), and explain key debouncing.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 29,
    "difficulty": "Medium",
    "text": "Explain why `IN AX, 0081H` executes two separate I/O read bus cycles on the 8086 and specify the exact `A15–A0` and `BHE'` values on each cycle.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 30,
    "difficulty": "Medium",
    "text": "Show how to interface a 4-digit multiplexed 7-segment LED display using two 8-bit output ports (one for segment data, one for digit select) and calculate the minimum refresh rate to avoid flicker.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 31,
    "difficulty": "Medium",
    "text": "Explain the difference between sink current ($I_{OL}$) and source current ($I_{OH}$) in TTL outputs and why LEDs are usually wired active-low (cathode to latch output).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 32,
    "difficulty": "Medium",
    "text": "If an 8086 I/O decoder only decodes `A7–A3` (ignoring `A15–A8` and `A2–A1`), how many alias (mirror) port addresses map to the same 8-bit peripheral register?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 33,
    "difficulty": "Medium",
    "text": "Explain how the `AIOWC'` (Advanced I/O Write Command) signal of the 8288 gives slow I/O peripherals earlier write-strobe notification.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 34,
    "difficulty": "Medium",
    "text": "Contrast double-buffered I/O ports vs. single-buffered I/O ports in preventing data overrun during high-speed peripheral transfers.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 35,
    "difficulty": "Medium",
    "text": "Compare the instruction byte size and cycle count of `MOV AL, ES:[0080H]` (Memory-Mapped I/O) vs. `IN AL, 80H` (Isolated I/O).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 36,
    "difficulty": "Hard",
    "text": "Design a complete 16-bit full-address-decoded I/O subsystem for 8 consecutive 8-bit peripherals mapped at `0300H, 0302H, ..., 030EH` using 74LS138s and 74LS688 (8-bit magnitude comparator).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 37,
    "difficulty": "Hard",
    "text": "An 8-bit peripheral with a 350 ns read access time is interfaced to an 8 MHz 8086. Design the wait-state logic to insert wait states *only* when this specific I/O port is accessed.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 38,
    "difficulty": "Hard",
    "text": "Analyze the race condition in polled I/O when a peripheral asserts `DATA_READY` asynchronously to the 8086 clock; explain metastability and the 2-flip-flop synchronizer fix.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 7,
    "number": 39,
    "difficulty": "Hard",
    "text": "Design a bidirectional 8-bit I/O port at `02F0H` with full hardware handshaking (`STB'`, `ACK'`, `BUSY`) using discrete latches (74LS374), buffers (74LS244), and SR flip-flops.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 40,
    "difficulty": "Hard",
    "text": "Explain why an 8086 cannot use `OUT 80H, AX` to write two consecutive registers of an 8-bit peripheral wired to `D0–D7` (`80H` and `82H`), and what actually happens if you try.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 41,
    "difficulty": "Hard",
    "text": "Design a Centronics parallel printer interface on an 8086 using an 8-bit data latch (`0378H`), a status buffer (`0379H`: `BUSY`, `ACK'`, `PE`), and a control latch (`037AH`: `STROBE'`, `INIT'`), and write the driver ALP.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 42,
    "difficulty": "Hard",
    "text": "Calculate the worst-case CPU overhead (%) of polling a 115,200 bps UART (1 byte every 86.8 $\\mu\\text{s}$) vs. interrupt-driven I/O (ISR takes 120 T-states) on an 8 MHz 8086.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 43,
    "difficulty": "Hard",
    "text": "Explain why Memory-Mapped I/O registers must be marked `volatile` in C (and uncacheable in cached x86 systems) to prevent compiler/hardware reordering and dead-store elimination.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 7,
    "number": 44,
    "difficulty": "Hard",
    "text": "A designer connects an 8-bit I/O chip to `D0–D7` without gating `CS'` with `A0'`. Predict what happens when the CPU executes `OUT 81H, AL` (an odd port write) or `OUT 80H, AX` (a word write).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 45,
    "difficulty": "Hard",
    "text": "Design a hardware debouncer (SR latch with SPDT switch vs. RC + Schmitt trigger 74LS14) and compare it with a 20 ms software debounce routine in 8086 ALP.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 46,
    "difficulty": "Hard",
    "text": "Design an interface for an alphanumeric $16 \\times 2$ HD44780 LCD module to an 8086 I/O port (`RS`, `R/W'`, `E`, `D0–D7`) and handle its minimum 450 ns `E`-pulse width requirement.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 7,
    "number": 47,
    "difficulty": "Hard",
    "text": "Suppose an 8086 uses Memory-Mapped I/O at `E0000H–E00FFH` and executes `REP OUTSB` (wait: `OUTSB` is 80186+!)—show how `REP MOVSB` can burst-write a block to a Memory-Mapped FIFO register using `DF` or an unrolled loop.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 7,
    "number": 48,
    "difficulty": "Hard",
    "text": "Design a stepper motor controller interface (4-phase unipolar motor) via an 8-bit output port and write an 8086 ALP supporting full-step, half-step, and variable RPM speed control.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 7,
    "number": 49,
    "difficulty": "Hard",
    "text": "Analyze bus loading when 12 I/O peripherals share the 8086 data bus: compute DC fan-out (`I_OL / I_IL`) and justify adding a dedicated buffered I/O data bus via 74LS245.",
    "sourceTag": "Ivy/UPenn"
  },
  {
    "topicId": 7,
    "number": 50,
    "difficulty": "Hard",
    "text": "Design a hardware circuit that automatically maps an 8-bit peripheral to respond to *both* even and odd byte accesses on the same 8-bit chip using a byte-swap transceiver (74LS245 between `D0–D7` and `D8–D15`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 1,
    "difficulty": "Easy",
    "text": "Define an interrupt and explain why interrupt-driven I/O is more efficient than polling for infrequent or asynchronous events.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 2,
    "difficulty": "Easy",
    "text": "Describe the 8086 Interrupt Vector Table (IVT): its starting address (`00000H`), ending address (`003FFH`), total size (1 KB), and number of interrupt types (256).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 3,
    "difficulty": "Easy",
    "text": "Given interrupt type `N` (e.g., `INT 21H`), calculate the exact 20-bit physical addresses of the 4 bytes storing its `IP` and `CS` in the IVT.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 4,
    "difficulty": "Easy",
    "text": "List the 5 dedicated (predefined) 8086 interrupts: Type 0 (Divide Error), Type 1 (Single Step), Type 2 (NMI), Type 3 (Breakpoint), and Type 4 (INTO).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 5,
    "difficulty": "Easy",
    "text": "Differentiate between Hardware Interrupts (`NMI`, `INTR`), Software Interrupts (`INT n`, `INT 3`, `INTO`), and Internal Exceptions (Type 0, Type 1).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 6,
    "difficulty": "Easy",
    "text": "Compare `NMI` and `INTR` in terms of trigger sensitivity (edge vs. level), maskability (`IF` flag), vector type generation, and priority.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 7,
    "difficulty": "Easy",
    "text": "List the exact sequence of 5 operations performed automatically by the 8086 when servicing an interrupt (push FLAGS, clear IF & TF, push CS, push IP, load CS:IP from IVT).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 8,
    "difficulty": "Easy",
    "text": "Why does the 8086 automatically clear `IF` and `TF` upon entering an ISR?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 9,
    "difficulty": "Easy",
    "text": "Differentiate between `RET` and `IRET` in terms of bytes popped from the stack and registers restored.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 10,
    "difficulty": "Easy",
    "text": "Why is `INT 3` (Breakpoint) encoded as a single byte (`CCH`) instead of 2 bytes (`CD 03`)?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 11,
    "difficulty": "Easy",
    "text": "State the fixed priority order among simultaneous 8086 interrupts: Internal/Software → `NMI` → `INTR` → Single Step (`TF`).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 12,
    "difficulty": "Easy",
    "text": "If `00084H` contains `50H, 12H, 00H, 30H`, identify the interrupt type number and the exact `CS:IP` address of its ISR.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 13,
    "difficulty": "Easy",
    "text": "Explain how the `STI` and `CLI` instructions control maskable interrupts (`INTR`).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 14,
    "difficulty": "Easy",
    "text": "What is the difference between a vectored interrupt and a non-vectored (polled) interrupt?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 15,
    "difficulty": "Easy",
    "text": "How many bytes of stack space are consumed by a single 8086 interrupt before the ISR executes its first instruction?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 16,
    "difficulty": "Medium",
    "text": "Trace the two `INTA'` bus cycles executed by the 8086 in response to an `INTR` signal: what happens on the bus during the first `INTA'` vs. the second `INTA'`?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 17,
    "difficulty": "Medium",
    "text": "Explain how to enable nested interrupts inside an `INTR` ISR so higher-priority interrupts can preempt a long-running ISR without corrupting registers.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 18,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP snippet to safely install a custom ISR `MY_ISR` at `INT 60H` by updating the IVT directly (remembering to disable interrupts during the 4-byte update).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 19,
    "difficulty": "Medium",
    "text": "Explain how DOS `INT 21H` functions `35H` (Get Interrupt Vector) and `25H` (Set Interrupt Vector) safely chain a new ISR onto an existing interrupt.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 20,
    "difficulty": "Medium",
    "text": "Explain how a debugger implements Single-Stepping using the Trap Flag (`TF`, Type 1): since there is no `STF` instruction, write the exact 4-instruction sequence to set `TF = 1` via the stack.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 21,
    "difficulty": "Medium",
    "text": "Explain why `DIV` overflow triggers Type 0 with the saved `CS:IP` pointing to the *next* instruction on the 8086 (a trap), whereas on the 80286+ it points to the *faulting* `DIV` instruction (a fault).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 22,
    "difficulty": "Medium",
    "text": "Trace what happens if `NMI` arrives while the CPU is executing an `INTR` ISR, and then a second `NMI` arrives while still inside the `NMI` ISR.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 23,
    "difficulty": "Medium",
    "text": "Why must `INTR` remain HIGH until the first `INTA'` pulse is received, and why must it be removed before `IRET` (or masked) to prevent infinite re-triggering?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 24,
    "difficulty": "Medium",
    "text": "Design a simple non-8259 hardware circuit (using a 74LS244 buffer and pull-up/pull-down resistors) to place interrupt vector `40H` onto `AD0–AD7` during the second `INTA'` pulse.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 25,
    "difficulty": "Medium",
    "text": "Explain the exact behavior when `STI` is executed: why are interrupts not recognized until *after* the instruction immediately following `STI` completes?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 26,
    "difficulty": "Medium",
    "text": "Compute the worst-case interrupt latency (in $\\mu\\text{s}$) of a 5 MHz 8086 if `INTR` arrives right as a 16-bit `IDIV` (165 cycles) begins, plus the 61-cycle interrupt acknowledge overhead.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 27,
    "difficulty": "Medium",
    "text": "Explain how a debugger uses `INT 3` (`CCH`) to set a software breakpoint: saving the original opcode byte, patching `CCH`, and restoring/decrementing `IP` on the stack inside the Type 3 ISR.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 28,
    "difficulty": "Medium",
    "text": "Write a complete ISR for `INT 00H` (Divide Error) that prints `\"DIV BY ZERO\"` and sets `AX = FFFFH` before returning cleanly.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 29,
    "difficulty": "Medium",
    "text": "Suppose an ISR forgets to save and restore `AX` and `FLAGS` (Wait: `FLAGS` is saved by hardware, `AX` is not). Describe the exact intermittent bug this causes in the main program.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 30,
    "difficulty": "Medium",
    "text": "Explain why `NMI` is commonly wired to power-fail detection, RAM parity error, or watchdog timer circuits rather than keyboard/UART I/O.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 31,
    "difficulty": "Medium",
    "text": "Trace the exact execution order if `TF = 1` and an `INT 20H` instruction is executed simultaneously: why does Single Step have the lowest priority?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 32,
    "difficulty": "Medium",
    "text": "Explain how `LOCK'` is automatically asserted by the 8086 between the first and second `INTA'` pulses in Maximum Mode so no DMA/coprocessor steals the bus mid-acknowledge.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 33,
    "difficulty": "Medium",
    "text": "Write an 8086 ISR for a periodic timer interrupt (`INT 08H`) that maintains a software real-time clock (`HOURS:MINS:SECS`) in memory.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 34,
    "difficulty": "Medium",
    "text": "Compare interrupt-driven keyboard input vs. polled keyboard input when the CPU is simultaneously performing heavy matrix multiplication.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 35,
    "difficulty": "Medium",
    "text": "If `SP = 0004H` and an `NMI` occurs, trace the exact physical addresses written during the interrupt push sequence (64 KB stack segment wrap-around).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 36,
    "difficulty": "Hard",
    "text": "Analyze the 8086 `REP MOVSB` with segment override (`ES: REP MOVSB`) interrupt bug: why does `IP` point to the *last* prefix byte instead of the first prefix byte on resumption, and how do programmers work around it?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 37,
    "difficulty": "Hard",
    "text": "Design a reentrant, stack-switching ISR in 8086 assembly that switches from the interrupted task's small stack to a dedicated kernel ISR stack, services the interrupt, and restores the original `SS:SP`.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 8,
    "number": 38,
    "difficulty": "Hard",
    "text": "Calculate the maximum allowable ISR execution time for a real-time 8086 system receiving 2000 interrupts/sec on `INTR` while reserving at least 40% CPU bandwidth for background tasks (at 8 MHz, 61-cycle entry + 32-cycle `IRET`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 39,
    "difficulty": "Hard",
    "text": "Write a cooperative/preemptive 2-task context switcher triggered by a periodic hardware interrupt (`INT 08H`) that saves all registers + `SS:SP` into a Task Control Block (TCB) and resumes the other task via `IRET`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 40,
    "difficulty": "Hard",
    "text": "Explain why modifying `FLAGS` on the stack inside an ISR (`OR WORD PTR [BP+6], 0001H`) is the standard way to return with a modified `CF` or `TF` (used by BIOS/DOS interrupts).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 41,
    "difficulty": "Hard",
    "text": "Trace what happens if a buggy ISR uses `RET` instead of `IRET` (or `RETF` instead of `IRET`): predict the exact stack leak and `IF` flag state.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 42,
    "difficulty": "Hard",
    "text": "Compare hardware-vectored interrupts (8086 + 8259) vs. single-vector software-polled interrupts (e.g., ARM/MIPS exception vector) in terms of dispatch latency, IVT memory overhead, and OS flexibility.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 8,
    "number": 43,
    "difficulty": "Hard",
    "text": "Design an 8-source hardware priority encoder (74LS148) + 74LS244 circuit that generates 8 distinct interrupt vectors (`80H–87H`) for an 8086 without using an 8259 PIC.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 44,
    "difficulty": "Hard",
    "text": "A system has an `NMI` pulse lasting 150 ns on a 5 MHz 8086 (T = 200 ns). Will `NMI` be reliably recognized? Cite the 8086 `NMI` minimum pulse-width specification (2 clock cycles).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 45,
    "difficulty": "Hard",
    "text": "Explain how the `INTO` instruction is used after signed arithmetic (`ADD`/`IMUL`) to trap arithmetic overflow, and write a Type 4 ISR that saturates `AX` to `+32767` or `-32768`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 8,
    "number": 46,
    "difficulty": "Hard",
    "text": "Analyze priority inversion when a low-priority ISR disables interrupts (`CLI`) for too long, causing a high-priority UART receive interrupt to suffer buffer overrun.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 47,
    "difficulty": "Hard",
    "text": "Given a nested interrupt depth of up to 8 levels where each ISR pushes 9 registers plus 12 bytes of local variables, calculate the minimum safe stack size in bytes.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 8,
    "number": 48,
    "difficulty": "Hard",
    "text": "Explain why `POPF` on the 8086 can accidentally trigger a pending `INTR` on the *next* instruction, and trace the interaction between `POPF` setting `TF = 1` and the single-step trap.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 8,
    "number": 49,
    "difficulty": "Hard",
    "text": "Design a watchdog timer circuit using a retriggerable one-shot (74LS123) that asserts `NMI` (or `RESET`) if the 8086 fails to toggle an I/O port within 100 ms.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 8,
    "number": 50,
    "difficulty": "Hard",
    "text": "Trace the exact byte-by-byte stack layout and register values when `INT 03H` executes inside an `INT 21H` handler while `TF = 0`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 1,
    "difficulty": "Easy",
    "text": "Draw the block diagram of the Intel 8255A PPI showing Group A (Port A, Port C upper) and Group B (Port B, Port C lower), and state the function of `A1, A0`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 2,
    "difficulty": "Easy",
    "text": "Decode the 8255A Control Word format for both I/O Mode (`D7 = 1`) and BSR (Bit Set/Reset) Mode (`D7 = 0`).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 3,
    "difficulty": "Easy",
    "text": "Write the 8255A Control Word (in hex) to configure Port A = Mode 0 Input, Port B = Mode 0 Output, Port C Upper = Output, Port C Lower = Input.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 4,
    "difficulty": "Easy",
    "text": "Write the 8255A BSR Control Words to set `PC5 = 1` and then reset `PC5 = 0`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 5,
    "difficulty": "Easy",
    "text": "Summarize the three operating modes of the 8255A: Mode 0 (Basic I/O), Mode 1 (Strobed I/O), and Mode 2 (Bidirectional Bus on Port A only).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 6,
    "difficulty": "Easy",
    "text": "Draw the block diagram of the 8254 Programmable Interval Timer (3 independent 16-bit down counters) and decode `A1, A0` for Counter 0, 1, 2, and Control Word.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 7,
    "difficulty": "Easy",
    "text": "List the 6 operating modes of the 8254 (Modes 0–5) and classify each as software-triggered vs. hardware-triggered and periodic vs. one-shot.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 8,
    "difficulty": "Easy",
    "text": "What is the key feature added in the 8254 that was missing in the older 8253 (Read-Back Command, higher clock frequency, CMOS)?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 9,
    "difficulty": "Easy",
    "text": "Write the 8254 Control Word to program Counter 1 in Mode 3 (Square Wave), 16-bit binary count (LSB then MSB).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 10,
    "difficulty": "Easy",
    "text": "Draw the block diagram of the 8259A PIC showing `IRR`, `ISR`, `IMR`, Priority Resolver, and Cascade Buffer (`CAS0–CAS2`, `SP'/EN'`).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 11,
    "difficulty": "Easy",
    "text": "State the purpose of `IRR` (Interrupt Request Register), `ISR` (In-Service Register), and `IMR` (Interrupt Mask Register) in the 8259A.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 12,
    "difficulty": "Easy",
    "text": "How many interrupt inputs can a single 8259A handle, and what is the maximum number in a 2-level master-slave cascade?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 13,
    "difficulty": "Easy",
    "text": "Differentiate between `ICW1–ICW4` (Initialization Command Words) and `OCW1–OCW3` (Operational Command Words) in the 8259A, and state which `A0` address selects each.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 14,
    "difficulty": "Easy",
    "text": "Define resolution (LSB step size), conversion time, and quantization error for an $N$-bit ADC and DAC (e.g., 8-bit with $V_{\\text{ref}} = 5\\text{ V}$).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 15,
    "difficulty": "Easy",
    "text": "Compare Flash ADC, Successive Approximation Register (SAR, e.g., ADC0808/0804), and Dual-Slope ADC in terms of speed, hardware complexity, and noise immunity.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 16,
    "difficulty": "Medium",
    "text": "Explain 8255A Mode 1 Input handshaking (`STB'`, `IBF`, `INTR`, `INTE`) and trace the timing diagram for reading a byte from a keyboard/ADC.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 17,
    "difficulty": "Medium",
    "text": "Explain 8255A Mode 1 Output handshaking (`OBF'`, `ACK'`, `INTR`, `INTE`) and show which specific Port C bits act as `INTE_A` and `INTE_B` (controlled via BSR mode).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 18,
    "difficulty": "Medium",
    "text": "Interface an 8255A to an 8086 at even I/O addresses `80H, 82H, 84H, 86H` and write an ALP to read 8 switches on Port A and display their complement on Port B.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 19,
    "difficulty": "Medium",
    "text": "Contrast 8254 Mode 2 (Rate Generator) and Mode 3 (Square Wave Generator) for an odd count $N = 5$: sketch the exact `OUT` waveform for both.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 20,
    "difficulty": "Medium",
    "text": "Given an 8254 driven by a 2 MHz clock, calculate the exact count value (in hex) and write the initialization ALP to generate a 1 kHz square wave on Counter 0.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 21,
    "difficulty": "Medium",
    "text": "How do you generate a 1 Hz (1-second) pulse from a 2 MHz clock using two cascaded 8254 counters (Counter 0 → Counter 1), since $2,000,000 > 65,536$?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 22,
    "difficulty": "Medium",
    "text": "Explain the 8254 Counter Latch Command vs. Read-Back Command for reading a running 16-bit counter on-the-fly without corrupting the count.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 23,
    "difficulty": "Medium",
    "text": "Trace the exact 8259A initialization sequence (`ICW1`, `ICW2`, `ICW4`) for a single 8259A in an 8086 system, edge-triggered, non-buffered, normal EOI, with base interrupt vector `40H` (`IR0` → `40H`, ..., `IR7` → `47H`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 24,
    "difficulty": "Medium",
    "text": "Explain `ICW3` format differences between a Master 8259A (bitmask of slave IR pins) and a Slave 8259A (3-bit slave ID on `D2–D0`).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 25,
    "difficulty": "Medium",
    "text": "Differentiate between Non-Specific EOI, Specific EOI, and Automatic EOI (AEOI) in the 8259A; when is Specific EOI mandatory?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 26,
    "difficulty": "Medium",
    "text": "Explain 8259A Fully Nested Mode vs. Automatic Rotation Mode vs. Special Mask Mode.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 27,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP using `OCW1` to mask `IR2` and `IR5` while leaving all other IR lines unmasked, and using `OCW3` to read the `ISR` register.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 28,
    "difficulty": "Medium",
    "text": "Interface an ADC0808/0809 (8-channel, 8-bit SAR ADC) to an 8086 via an 8255A: explain the roles of `ALE`, `START` (`SOC`), `EOC`, `OE`, and channel select `A, B, C`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 29,
    "difficulty": "Medium",
    "text": "Write an 8086 ALP to select channel 3 of an ADC0808 connected to an 8255A, issue `SOC`, poll `EOC`, and read the converted 8-bit digital sample.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 30,
    "difficulty": "Medium",
    "text": "Interface a DAC0800 (8-bit current-output DAC with op-amp I-to-V converter) via an 8255A and write an 8086 ALP to generate a triangular wave and a sawtooth wave.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 31,
    "difficulty": "Medium",
    "text": "Calculate the output voltage of an 8-bit R-2R ladder DAC with $V_{\\text{ref}} = 5\\text{ V}$ for digital inputs `00H`, `80H`, `A5H`, and `FFH`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 32,
    "difficulty": "Medium",
    "text": "Explain how the `GATE` pin affects counting in each of the 6 modes of the 8254 (level-sensitive inhibit vs. rising-edge trigger/retrigger).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 33,
    "difficulty": "Medium",
    "text": "Explain 8255A Mode 2 (Bidirectional I/O on Port A): which 5 Port C pins (`PC3–PC7`) are dedicated to handshaking, and what modes can Port B operate in simultaneously?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 34,
    "difficulty": "Medium",
    "text": "Explain how the 8259A resolves two simultaneous interrupts (`IR3` and `IR6`) and what happens if `IR1` arrives while `IR3` is currently in service.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 35,
    "difficulty": "Medium",
    "text": "Calculate the conversion time of an 8-bit SAR ADC clocked at 640 kHz if each conversion takes 64 clock cycles, and determine the maximum Nyquist signal frequency it can sample.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 36,
    "difficulty": "Hard",
    "text": "Design a 2-level cascaded 8259A system (1 Master at `20H/22H`, 1 Slave connected to `IR2` at `A0H/A2H`) for an 8086: write the complete `ICW1–ICW4` initialization ALP for both chips and trace the two `INTA'` pulses when a slave IRQ fires.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 37,
    "difficulty": "Hard",
    "text": "In a cascaded 8259A system, why must the ISR for a slave interrupt send an EOI to *both* the Slave and the Master (and check if the Slave `ISR` is zero before sending EOI to the Master in Special Fully Nested Mode)?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 38,
    "difficulty": "Hard",
    "text": "Explain a \"Spurious Interrupt\" (`IR7`) on the 8259A caused by a short glitch on an `IR` line disappearing before the first `INTA'` pulse, and write the ISR check (reading `ISR` bit 7 via `OCW3`) to handle it safely.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 9,
    "number": 39,
    "difficulty": "Hard",
    "text": "Interface a DAC0800 via an 8255A and write an 8086 ALP using a 36-entry sine lookup table and an 8254 timer interrupt to synthesize a clean 1 kHz sine wave.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 40,
    "difficulty": "Hard",
    "text": "An 8254 Counter 0 is loaded with `0000H` in binary Mode 3 vs. BCD Mode 3 with a 1.19318 MHz PC clock. Compute the exact output frequency in both cases (since `0000H` represents $65536$ in binary and $10000$ in BCD).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 41,
    "difficulty": "Hard",
    "text": "Design a digital frequency counter using an 8254 (Counter 0 generates a 1-second gate window in Mode 1/2, Counter 1 counts unknown input pulses while `GATE1` is HIGH) and write the 8086 measurement ALP.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 42,
    "difficulty": "Hard",
    "text": "Interface an ADC0808 using 8255A Mode 1 Interrupt-Driven I/O (`EOC` inverted to `STB'`, `INTR` wired to 8259A `IR4`) and write both the initialization and ISR to fill a 256-sample buffer.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 43,
    "difficulty": "Hard",
    "text": "Analyze the exact effect of 8255A Mode 0 vs. Mode 1 when switching Port A from output to input during runtime (note: writing a new Control Word resets all output latches to 0!).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 44,
    "difficulty": "Hard",
    "text": "Compare the differential non-linearity (DNL), integral non-linearity (INL), and monotonicity requirements of an R-2R ladder DAC vs. a Binary-Weighted Resistor DAC (and why binary-weighted fails at 12+ bits).",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 9,
    "number": 45,
    "difficulty": "Hard",
    "text": "Design an 8254-based Pulse Width Modulation (PWM) generator (using Counter 0 in Mode 2 to trigger Counter 1 in Mode 1 One-Shot) to control DC motor speed from 10% to 90% duty cycle.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 46,
    "difficulty": "Hard",
    "text": "Explain how to connect an 8255A to an 8086 so that Port A (`80H`) and Port B (`81H`) can be written in a single 16-bit `OUT 80H, AX` instruction—or prove why a single 8-bit 8255A cannot do this without two 8255As (even/odd banks).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 47,
    "difficulty": "Hard",
    "text": "Write an 8086 ALP to interface a $4 \\times 4$ matrix keypad and a 4-digit 7-segment display simultaneously through a single 8255A (Port A = segments, Port B = digit select + keypad rows, Port C = keypad columns).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 9,
    "number": 48,
    "difficulty": "Hard",
    "text": "Explain the 8259A Poll Mode (`OCW3` with `P = 1`): how does the CPU service interrupts via software polling without using `INTR`/`INTA'`?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 9,
    "number": 49,
    "difficulty": "Hard",
    "text": "A 12-bit ADC (e.g., AD574) is interfaced to an 8-bit 8255A port. Show the hardware connections (8 MSBs on Port A, 4 LSBs on Port C lower) and write the 8086 ALP to assemble the 12-bit signed/unsigned value into `AX`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 9,
    "number": 50,
    "difficulty": "Hard",
    "text": "Analyze aliasing and aperture jitter when sampling a 5 kHz analog signal with an ADC0808 via an 8086 without a Sample-and-Hold (S/H) circuit; calculate the maximum input slew rate allowed for $\\lt \\frac{1}{2}\\text{ LSB}$ error.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 10,
    "number": 1,
    "difficulty": "Easy",
    "text": "List the essential core ICs required to build a minimal working 8086 Minimum Mode microcomputer system (8086, 8284, 74LS373, 74LS245, EPROM, SRAM, decoder).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 2,
    "difficulty": "Easy",
    "text": "Draw the top-level block diagram of an 8086-based temperature monitoring and control system (sensor → amp → ADC → 8255 → 8086 → relay/display).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 3,
    "difficulty": "Easy",
    "text": "Explain the purpose of a complete system memory map and I/O map before writing firmware or wiring address decoders.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 4,
    "difficulty": "Easy",
    "text": "What is the role of the 8284A Clock Generator's `RES'` RC power-on reset circuit during system boot?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 5,
    "difficulty": "Easy",
    "text": "Explain why `READY` is tied HIGH (through a pull-up) if all memory and I/O devices in the system are fast enough for 0-wait-state operation.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 6,
    "difficulty": "Easy",
    "text": "Summarize the exact boot sequence of an 8086-based embedded system from power-on `RESET` (`FFFF0H`) to initializing `DS`, `SS`, `SP`, IVT, and peripherals.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 7,
    "difficulty": "Easy",
    "text": "Explain how a traffic light controller is partitioned between 8086 software (state machine + delays) and hardware (8255 + 8254 + LED drivers).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 8,
    "difficulty": "Easy",
    "text": "Differentiate between Minimum Mode system design (single processor) and Maximum Mode system design (8288 + 8087 coprocessor / multiprocessor).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 9,
    "difficulty": "Easy",
    "text": "Why must unused interrupt pins (`INTR`, `NMI`) and `HOLD` be tied to GND (inactive) in a minimal 8086 design?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 10,
    "difficulty": "Easy",
    "text": "Explain the role of an RS-232 level shifter (MAX232) and a UART (8251A / 8250) in adding serial console debugging to an 8086 board.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 11,
    "difficulty": "Easy",
    "text": "State the design criteria for choosing between polling, 8259A interrupts, and 8237 DMA in a multi-peripheral 8086 system.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 12,
    "difficulty": "Easy",
    "text": "How do you allocate non-overlapping address spaces for 32 KB EPROM, 32 KB SRAM, one 8255A, one 8254, and one 8259A?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 13,
    "difficulty": "Easy",
    "text": "Explain the role of power-supply decoupling, ground planes, and pull-up resistors on open-collector/tri-state control lines (`READY`, `INTR`).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 14,
    "difficulty": "Easy",
    "text": "Outline the hardware and software components of a microprocessor-based digital voltmeter (DVM) using 8086, ADC0808, and 8255A.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 15,
    "difficulty": "Easy",
    "text": "Explain why stack initialization (`MOV SS, ...; MOV SP, ...`) must occur at the very start of the boot ROM code before any `CALL` or `INT` instruction.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 16,
    "difficulty": "Medium",
    "text": "Design an 8086-based Temperature Controller (LM35 sensor → op-amp → ADC0808 → 8255A → heater relay + 7-segment display) with hysteresis control (`T_low = 28°C`, `T_high = 32°C`): draw the hardware block diagram and write the main control ALP.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 17,
    "difficulty": "Medium",
    "text": "Design a 4-way Traffic Light Controller with pedestrian crossing button (on `INTR`) using 8086, 8255A, and 8254 (for exact 1-second ticks): show port assignments and state-table ALP.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 18,
    "difficulty": "Medium",
    "text": "Design the complete address-decoding network (using 74LS138s) for an 8086 system containing: 64 KB EPROM (`F0000H–FFFFFH`), 64 KB RAM (`00000H–0FFFFH`), 8255A (`0080H–0086H`), 8254 (`0090H–0096H`), and 8259A (`00A0H–00A2H`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 19,
    "difficulty": "Medium",
    "text": "Design an 8086-based Elevator Controller (4 floors, call buttons, limit switches, DC motor direction/brake, floor display) using two 8255As and an 8259A.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 20,
    "difficulty": "Medium",
    "text": "Design a Stepper Motor Angle & Speed Controller where the user enters target degrees (`0–360°`) and RPM on a $4 \\times 4$ keypad; show the 8255A + 8254 hardware and ALP.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 21,
    "difficulty": "Medium",
    "text": "Design a Power-On Self-Test (POST) routine in EPROM that tests: (a) EPROM checksum, (b) SRAM walking-ones/zeros pattern test, and (c) 8254 timer tick verification.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 22,
    "difficulty": "Medium",
    "text": "Design an 8086-based Data Acquisition System (DAS) sampling 8 analog channels at 1 kHz each using ADC0808, 8254 (sampling clock), 8259A (EOC interrupt), and storing 10 seconds of data in SRAM.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 23,
    "difficulty": "Medium",
    "text": "Design an 8086-based Digital Weighing Scale (load cell → instrumentation amp → 12-bit ADC → 8255A → LCD) including tare (zeroing) and calibration factor scaling in ALP.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 24,
    "difficulty": "Medium",
    "text": "Perform a DC fan-out and bus-loading check for an 8086 Minimum Mode system driving 4 SRAMs, 2 EPROMs, 2 × 8255As, 1 × 8254, and 1 × 8259A; determine where 74LS245 buffers are mandatory.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 25,
    "difficulty": "Medium",
    "text": "Design an 8086-based Waveform Generator (sine, square, triangle, sawtooth selectable via keypad, variable frequency via 8254) using a DAC0800 and 8255A.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 26,
    "difficulty": "Medium",
    "text": "Design an 8086-based Automated Parking Gate System (IR entry/exit sensors, barrier stepper motor, occupancy counter on 7-segment display, \"FULL\" LED).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 27,
    "difficulty": "Medium",
    "text": "Calculate the worst-case interrupt response and total CPU utilization of a system running: 1 kHz 8254 timer ISR (80 cycles), 9600 bps UART RX ISR (110 cycles), and 100 Hz keypad scan ISR (200 cycles) on an 8 MHz 8086.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 28,
    "difficulty": "Medium",
    "text": "Design an 8086-based Washing Machine Controller (wash, rinse, spin cycles, water-level sensor, door-interlock switch on `NMI`, timer via 8254) with complete I/O port mapping.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 29,
    "difficulty": "Medium",
    "text": "Explain how to integrate an 8251A USART with an 8254 baud-rate generator (e.g., generating $16 \\times 9600 = 153.6\\text{ kHz}$ clock) into an 8086 system.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 30,
    "difficulty": "Medium",
    "text": "Design the `RESET` and `NMI` fault-handling strategy for an industrial 8086 controller so that on brown-out (`NMI`), critical state is saved to battery-backed NVRAM before power fails.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 31,
    "difficulty": "Medium",
    "text": "Design an 8086-based PID (Proportional-Integral-Derivative) DC motor speed controller using an optical encoder (pulses counted by 8254), DAC/PWM output, and fixed-point ALP.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 32,
    "difficulty": "Medium",
    "text": "Explain how In-Circuit Emulators (ICE) and Logic Analyzers are used to debug hardware/software integration faults on a custom 8086 PCB.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 33,
    "difficulty": "Medium",
    "text": "Compare a single-board 8086 design using Isolated I/O vs. Memory-Mapped I/O for 6 peripheral chips in terms of decoder IC count and software driver simplicity.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 34,
    "difficulty": "Medium",
    "text": "Design a multi-channel Digital Clock & Alarm system using 8086, 8254 (1 Hz interrupt via 8259A), 6-digit multiplexed 7-segment display, and 3 setting buttons.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 35,
    "difficulty": "Medium",
    "text": "Explain how ROM shadowing (copying slow 250 ns EPROM routines into fast 0-wait-state SRAM during boot) accelerates BIOS/monitor execution in an 8086 system.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 36,
    "difficulty": "Hard",
    "text": "Complete End-to-End System Design: Architect an 8086 Maximum Mode system (8 MHz) with 128 KB SRAM (`00000H–1FFFFH`), 64 KB EPROM (`F0000H–FFFFFH`), 8259A (`20H–22H`), 8254 (`40H–46H`), 8255A (`60H–66H`), and 8237 DMA (`00H–1EH`). Provide the full address map, decoder logic, wait-state logic, and boot initialization sequence.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 37,
    "difficulty": "Hard",
    "text": "Analyze a real-time schedulability problem on an 8086 system using Rate-Monotonic Analysis (RMA) for 3 periodic interrupt tasks managed by an 8259A PIC; assign `IR0–IR2` priorities optimally.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 10,
    "number": 38,
    "difficulty": "Hard",
    "text": "Design a dual-8086 tightly coupled multiprocessor system using 8288 Bus Controllers, 8289 Bus Arbiters, `LOCK'`, and shared dual-port SRAM; explain bus-lock deadlock prevention.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 39,
    "difficulty": "Hard",
    "text": "Design a High-Speed Oscilloscope front-end on an 8086 using a Flash ADC, 8237 DMA (bursting 16 KB samples directly into SRAM), and an 8254 trigger-delay timer.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 40,
    "difficulty": "Hard",
    "text": "Design an 8086-based Logic Analyzer that captures 8 digital channels at 500 kHz into SRAM on a programmable trigger pattern and dumps the waveform over RS-232 (8251A).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 41,
    "difficulty": "Hard",
    "text": "Perform a complete worst-case timing analysis (both read and write cycles) across the 8086, 8288, 74LS373, 74LS245, 74LS138, 62256 SRAM (70 ns), 27256 EPROM (200 ns), and 8255A-5 (250 ns) at 8 MHz; specify exact wait states per device.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 42,
    "difficulty": "Hard",
    "text": "Design a fault-tolerant 8086 industrial controller with a hardware watchdog (8254 Mode 0 wired to `RESET`), RAM parity check (wired to `NMI`), and fail-safe relay outputs that de-energize on `RESET`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 43,
    "difficulty": "Hard",
    "text": "Design an 8086-based Audio Recorder/Playback system: microphone → anti-aliasing filter → ADC0808 (8 kHz via 8254 + 8259A) → 64 KB SRAM → DAC0800 → reconstruction filter. Calculate max recording duration and bus bandwidth.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 10,
    "number": 44,
    "difficulty": "Hard",
    "text": "A custom 8086 board fails to boot: `ALE` pulses continuously, `A19–A0` shows `FFFF0H` on reset, then jumps to `00000H` and halts. Diagnose the 3 most likely hardware faults (e.g., EPROM `OE'`/`CE'`, swapped `D0–D7`/`D8–D15`, or floating `READY`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 45,
    "difficulty": "Hard",
    "text": "Design an 8086 + 8087 Numeric Data Processor system: show the `QS0/QS1`, `BUSY/TEST'`, `RQ'/GT0'`, and `INT` connections and explain how 8087 floating-point exceptions are routed through the 8259A.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 46,
    "difficulty": "Hard",
    "text": "Design a 16-bit Memory-Mapped VGA/CGA-style text-mode frame buffer (80×25 characters = 4000 bytes at `B8000H`) shared between the 8086 and a CRT timing controller without snow/flicker.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 10,
    "number": 47,
    "difficulty": "Hard",
    "text": "Design a complete power-budget and thermal analysis for a 5 V 8086 system (NMOS 8086 = 340 mA vs. CMOS 80C86 = 50 mA + peripherals), justifying CMOS migration for battery-powered systems.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 10,
    "number": 48,
    "difficulty": "Hard",
    "text": "Design an 8086-based Smart Energy Meter (voltage & current sensing via dual-channel ADC, real-time $V \\cdot I$ power integration in ALP, kWh display, and EEPROM tariff storage).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 10,
    "number": 49,
    "difficulty": "Hard",
    "text": "Contrast designing an embedded controller with an 8086 + external 8255/8254/8259/SRAM/EPROM vs. an integrated x86 microcontroller (80186) or modern ARM Cortex-M: evaluate BOM cost, PCB area, interrupt latency, and determinism.",
    "sourceTag": "Ivy/UPenn"
  },
  {
    "topicId": 10,
    "number": 50,
    "difficulty": "Hard",
    "text": "Write the complete ROM startup (`crt0`) and interrupt vector setup code for an 8086 system that copies initialized `.data` from EPROM to SRAM, zeroes `.bss`, configures 8259A + 8254 + 8255A, and jumps to `main`.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 1,
    "difficulty": "Easy",
    "text": "Compare the 8086, 80286, 80386DX, and 80486DX in a table covering data bus width, address bus width, max physical memory, max virtual memory, and on-chip cache/FPU.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 11,
    "number": 2,
    "difficulty": "Easy",
    "text": "Differentiate between Real Mode and Protected Mode in the 80286/80386.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 3,
    "difficulty": "Easy",
    "text": "What is the maximum physical memory and maximum virtual memory addressable by the 80286 (16 MB physical, 1 GB virtual) and 80386 (4 GB physical, 64 TB virtual)?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 4,
    "difficulty": "Easy",
    "text": "Explain the role of the Global Descriptor Table (GDT), Local Descriptor Table (LDT), and Interrupt Descriptor Table (IDT) in Protected Mode.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 11,
    "number": 5,
    "difficulty": "Easy",
    "text": "What are the 4 privilege levels (Rings 0–3) in x86 Protected Mode, and which ring runs the OS kernel vs. user applications?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 6,
    "difficulty": "Easy",
    "text": "Explain the structure of a 16-bit Segment Selector in Protected Mode: Index (13 bits), Table Indicator `TI` (1 bit), and Requestor Privilege Level `RPL` (2 bits).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 7,
    "difficulty": "Easy",
    "text": "List the new 32-bit general-purpose registers (`EAX–EDI`), segment registers (`FS`, `GS`), and Control Registers (`CR0–CR3`) introduced in the 80386.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 11,
    "number": 8,
    "difficulty": "Easy",
    "text": "What is the function of the `PE` (Protection Enable) bit and `PG` (Paging) bit in `CR0`?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 9,
    "difficulty": "Easy",
    "text": "Differentiate between the 80386DX (32-bit external data/address bus) and the 80386SX (16-bit external data bus, 24-bit address bus).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 10,
    "difficulty": "Easy",
    "text": "Define Virtual 8086 (V86) Mode in the 80386 and explain why it was introduced.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 11,
    "number": 11,
    "difficulty": "Easy",
    "text": "What are the three major architectural upgrades introduced in the 80486DX over the 80386DX (8 KB unified L1 cache, on-chip x87 FPU, 5-stage RISC-like pipeline)?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 12,
    "difficulty": "Easy",
    "text": "Differentiate between the 80486DX and the 80486SX (disabled/absent FPU).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 13,
    "difficulty": "Easy",
    "text": "Explain the role of the Translation Lookaside Buffer (TLB) in the 80386/80486 paging unit.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 11,
    "number": 14,
    "difficulty": "Easy",
    "text": "What is the page size in standard 80386/80486 two-level paging (4 KB), and how is a 32-bit linear address split (10-bit Directory, 10-bit Table, 12-bit Offset)?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 15,
    "difficulty": "Easy",
    "text": "Explain the purpose of the `A20` gate in 80286+ PCs for backward compatibility with 8086 address wrap-around.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 16,
    "difficulty": "Medium",
    "text": "Draw and decode the 8-byte Segment Descriptor format of the 80286 vs. 80386 (Base, Limit, Granularity `G`, `D/B`, Present `P`, `DPL`, Type).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 17,
    "difficulty": "Medium",
    "text": "Explain how the Granularity bit (`G`) in an 80386 Segment Descriptor allows a 20-bit Limit field to address either 1 MB (byte-granular, `G=0`) or 4 GB (4 KB page-granular, `G=1`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 18,
    "difficulty": "Medium",
    "text": "Trace the complete address translation pipeline in an 80386 with both Segmentation and Paging enabled: Logical Address → Linear Address → Physical Address.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 11,
    "number": 19,
    "difficulty": "Medium",
    "text": "Explain why the 80286 could switch from Real Mode to Protected Mode (via `LMSW`) but could *not* switch back to Real Mode without a hardware CPU reset, and how the 80386 fixed this.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 11,
    "number": 20,
    "difficulty": "Medium",
    "text": "Explain the invisible \"Descriptor Cache\" (shadow registers) attached to every segment register (`CS`, `DS`, etc.) and why they prevent extra memory lookups on every memory access.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 21,
    "difficulty": "Medium",
    "text": "Given an 80386 with 4 KB pages and 4-byte Page Table Entries (PTEs), calculate: (a) entries per Page Table, (b) memory mapped by one Page Table (4 MB), and (c) total Page Table memory required to map a full 4 GB address space.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 22,
    "difficulty": "Medium",
    "text": "Explain how `CR3` (Page Directory Base Register) and `CR2` (Page Fault Linear Address) are used by an OS during context switches and demand paging.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 11,
    "number": 23,
    "difficulty": "Medium",
    "text": "Explain the 4-way set-associative 8 KB unified L1 cache in the 80486: line size (16 bytes), number of sets (128), write-through policy, and pseudo-LRU replacement.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 11,
    "number": 24,
    "difficulty": "Medium",
    "text": "Explain the 5-stage pipeline of the 80486 (Fetch, Decode 1, Decode 2, Execute, Write-Back) and how it achieves ~1 CPI for common register-to-register instructions.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 25,
    "difficulty": "Medium",
    "text": "Explain 80486 Burst Bus Mode (`BRDY'`, `BLAST'`): how many clock cycles does it take to fill a 16-byte (4 × 32-bit) cache line in burst mode (2-1-1-1 = 5 cycles) vs. non-burst mode (8 cycles)?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 26,
    "difficulty": "Medium",
    "text": "Differentiate between `CPL` (Current Privilege Level), `DPL` (Descriptor Privilege Level), and `RPL` (Requestor Privilege Level), and state the exact check performed on a data segment load (`max(CPL, RPL) <= DPL`).",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 11,
    "number": 27,
    "difficulty": "Medium",
    "text": "Explain Call Gates, Interrupt Gates, Trap Gates, and Task Gates in 80286/80386 Protected Mode; how does a user Ring 3 program safely invoke a Ring 0 OS syscall via a Call Gate?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 11,
    "number": 28,
    "difficulty": "Medium",
    "text": "Explain how the 80386 hardware Task State Segment (TSS) and Task Register (`TR`) perform single-instruction hardware task switching (and why modern OSes prefer software task switching).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 29,
    "difficulty": "Medium",
    "text": "Decode the 80386 Page Table Entry (PTE) control bits: `P` (Present), `R/W`, `U/S` (User/Supervisor), `A` (Accessed), and `D` (Dirty).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 30,
    "difficulty": "Medium",
    "text": "Explain the 80386 scaled-index addressing mode (`[Base + Index * Scale + Disp]`, where Scale $\\in \\{1, 2, 4, 8\\}$) and the `SIB` byte added to the x86 instruction format.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 11,
    "number": 31,
    "difficulty": "Medium",
    "text": "Explain how the 80386 Debug Registers (`DR0–DR7`) enable hardware breakpoints on code execution and data read/write without modifying code in ROM.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 32,
    "difficulty": "Medium",
    "text": "Why does the 80486 include `BS8'` and `BS16'` (dynamic bus sizing) pins, and how do they allow a 32-bit CPU to interface with 8-bit ROMs or 16-bit ISA cards?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 33,
    "difficulty": "Medium",
    "text": "Explain how the 80486 maintains cache coherency with external DMA controllers using the `AHOLD`, `EADS'`, `FLUSH'`, and `KEN'` pins (bus snooping/invalidation).",
    "sourceTag": "Ivy/Princeton"
  },
  {
    "topicId": 11,
    "number": 34,
    "difficulty": "Medium",
    "text": "Explain the 80486DX2 (clock-doubled) and 80486DX4 (clock-tripled) internal clock multiplication and why on-chip L1 cache makes clock doubling effective.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 11,
    "number": 35,
    "difficulty": "Medium",
    "text": "Contrast Exception handling in Protected Mode (IDT, error codes pushed for `#GP`, `#PF`, `#SS`) with Real Mode (IVT, no error codes).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 36,
    "difficulty": "Hard",
    "text": "Trace a complete 80386 Protected-Mode Page Fault (`#PF`, Interrupt 14): what is pushed onto the Ring 0 kernel stack (including the error code bits `P, W/R, U/S`), where is the faulting linear address stored (`CR2`), and why does `IRETD` re-execute the faulting instruction?",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 11,
    "number": 37,
    "difficulty": "Hard",
    "text": "An 80386 linear address is `0x00805124`. Extract the exact 10-bit Page Directory Index, 10-bit Page Table Index, and 12-bit Page Offset. If `CR3 = 0x00100000`, compute the exact physical address of the PDE and PTE.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 38,
    "difficulty": "Hard",
    "text": "Explain how a Ring 3 → Ring 0 privilege transition via an Interrupt Gate switches stacks automatically using `SS0:ESP0` from the TSS, and draws the exact 5-dword stack frame (`SS, ESP, EFLAGS, CS, EIP`) pushed onto the kernel stack.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 39,
    "difficulty": "Hard",
    "text": "Explain the \"Flat Memory Model\" used by Linux and Windows on the 80386+: how are `CS`, `DS`, `ES`, `SS` descriptors configured (Base=0, Limit=4 GB) to effectively neutralize segmentation and rely purely on paging?",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 11,
    "number": 40,
    "difficulty": "Hard",
    "text": "Compute the Effective Access Time of an 80386 paging unit with a 32-entry 4-way set-associative TLB (98% hit rate, 0-cycle penalty on hit) when a TLB miss requires 2 extra memory reads (PDE + PTE) at 60 ns each, plus 60 ns for the actual data read.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 41,
    "difficulty": "Hard",
    "text": "Explain why the 80486's 4-entry Write Buffer improves write-through L1 cache performance, and describe the read-after-write hazard (and forwarding/flushing rule) it must handle.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 11,
    "number": 42,
    "difficulty": "Hard",
    "text": "Explain how `V86` mode runs multiple legacy DOS 8086 applications concurrently inside a 32-bit Protected Mode OS: how are `CLI`, `STI`, `INT n`, `IN`, and `OUT` trapped via `#GP` (General Protection Fault) and emulated by the monitor?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 43,
    "difficulty": "Hard",
    "text": "Analyze a 1-cycle pipeline stall (AGI — Address Generation Interlock) in the 80486 5-stage pipeline when `ADD EBX, 4` is immediately followed by `MOV EAX, [EBX]`, and show how instruction scheduling eliminates it.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 11,
    "number": 44,
    "difficulty": "Hard",
    "text": "Explain the difference between a Conforming Code Segment and a Non-Conforming Code Segment in 80386 Protected Mode when called from a lower-privilege ring.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 45,
    "difficulty": "Hard",
    "text": "Explain the `CR0` `WP` (Write Protect) bit added in the 80486: why did the 80386's lack of `WP` complicate Copy-on-Write (`fork()`) in Ring 0 kernel code?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 46,
    "difficulty": "Hard",
    "text": "Explain the 80486 `CMPXCHG` and `XADD` instructions (with `LOCK` prefix) and how they enable lock-free synchronization primitives unavailable on the 80386.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 11,
    "number": 47,
    "difficulty": "Hard",
    "text": "Compare the 80486's unified 8 KB L1 cache (write-through) against a split 4 KB I-cache + 4 KB D-cache (write-back): analyze structural hazards during simultaneous instruction fetch and data load.",
    "sourceTag": "Ivy/UPenn"
  },
  {
    "topicId": 11,
    "number": 48,
    "difficulty": "Hard",
    "text": "Given an 80386 Segment Descriptor `00 CF 9A 00 00 00 FF FF` (in hex bytes, MSB to LSB), decode its exact 32-bit Base Address, Limit, Granularity, DPL, Segment Type, and Default Operand Size (16-bit vs. 32-bit).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 11,
    "number": 49,
    "difficulty": "Hard",
    "text": "Explain the 80386 `INVLP` / 80486 `INVLPG` instruction: why did the 80386 have to flush the *entire* TLB (by reloading `CR3`) on a single page unmap, and how did 80486's `INVLPG` optimize TLB shootdowns?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 11,
    "number": 50,
    "difficulty": "Hard",
    "text": "Trace the exact sequence of steps an 80386 bootloader must execute to transition safely from 16-bit Real Mode to 32-bit Protected Mode (`CLI`, enable A20, `LGDT`, set `CR0.PE=1`, execute a `FAR JMP` to flush the prefetch queue and load 32-bit `CS`).",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 12,
    "number": 1,
    "difficulty": "Easy",
    "text": "Define Direct Memory Access (DMA) and explain why it achieves much higher throughput than Programmed I/O or Interrupt-Driven I/O for bulk data transfers.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 2,
    "difficulty": "Easy",
    "text": "List the key features of the Intel 8237A DMA Controller (4 independent channels, 64 KB max block per channel, 3 transfer types, 4 transfer modes).",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 3,
    "difficulty": "Easy",
    "text": "Differentiate between Idle Cycle (Slave Mode, CPU programs 8237) and Active Cycle (Master Mode, 8237 drives the system buses).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 4,
    "difficulty": "Easy",
    "text": "State the exact pin functions of `DREQ0–DREQ3`, `DACK0–DACK3`, `HRQ`, `HLDA`, `AEN`, `ADSTB`, and `EOP'`.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 5,
    "difficulty": "Easy",
    "text": "Explain the role of the 8237's internal Current Address Register (16-bit), Base Address Register (16-bit), Current Word Count Register (16-bit), and Base Word Count Register (16-bit) per channel.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 6,
    "difficulty": "Easy",
    "text": "Why does the 8237 only have 4 dedicated lower address pins (`A0–A3`), 4 bidirectional pins (`A4–A7`), and output upper address bits `A8–A15` on `DB0–DB7`? Which external IC latches `A8–A15` using `ADSTB`?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 7,
    "difficulty": "Easy",
    "text": "Since the 8237 only generates 16-bit addresses (64 KB), what external hardware (Page Register, e.g., 74LS670) is required to interface it to the 20-bit address bus (1 MB) of an 8086?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 8,
    "difficulty": "Easy",
    "text": "List the 4 operating modes of the 8237: Single Transfer, Block Transfer, Demand Transfer, and Cascade Mode.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 9,
    "difficulty": "Easy",
    "text": "List the 3 transfer types supported by an 8237 channel: Read Transfer (Memory → I/O), Write Transfer (I/O → Memory), and Verify Transfer.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 10,
    "difficulty": "Easy",
    "text": "Explain the Autoinitialization feature of the 8237: what happens to the Current Address and Current Word Count registers when Terminal Count (`TC`) is reached?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 11,
    "difficulty": "Easy",
    "text": "Explain the purpose of the Internal Byte Pointer Flip-Flop (`F/L`) in the 8237 when reading or writing 16-bit address/count registers over an 8-bit data bus, and how the Clear Byte Pointer command resets it.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 12,
    "difficulty": "Easy",
    "text": "What value must be loaded into an 8237 Word Count Register to transfer $N$ bytes (e.g., 1024 bytes)? Explain why it is $N - 1$.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 13,
    "difficulty": "Easy",
    "text": "Differentiate between Fixed Priority (`CH0` highest → `CH3` lowest) and Rotating Priority in the 8237 Command Register.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 14,
    "difficulty": "Easy",
    "text": "Explain the function of the `AEN` (Address Enable) signal during an Active DMA cycle: which system buffers does it disable so the 8237 can drive the bus without contention?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 15,
    "difficulty": "Easy",
    "text": "Explain what happens during a Memory-to-Memory DMA transfer on the 8237: which two channels are used (`CH0` source, `CH1` destination) and where is the byte temporarily stored?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 16,
    "difficulty": "Medium",
    "text": "Trace the complete hardware handshake sequence of a Single-Mode I/O-to-Memory DMA transfer from `DREQ` assertion through `HRQ`, `HLDA`, `AEN`, `ADSTB`, `DACK`, `IOR'`, `MEMW'`, to `TC`/`EOP'`.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 17,
    "difficulty": "Medium",
    "text": "Compare Single Transfer Mode, Block Transfer Mode, and Demand Transfer Mode in terms of CPU bus starvation, peripheral buffer requirements, and when `HRQ` is dropped.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 18,
    "difficulty": "Medium",
    "text": "Decode the 8-bit 8237 Mode Register format: Channel Select (`D1–D0`), Transfer Type (`D3–D2`), Autoinit (`D4`), Address Increment/Decrement (`D5`), and Mode (`D7–D6`).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 19,
    "difficulty": "Medium",
    "text": "Decode the 8-bit 8237 Command Register format: Memory-to-Memory enable, Channel 0 address hold, Controller enable/disable, Compressed timing, Rotating priority, Extended write, DREQ/DACK polarity.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 20,
    "difficulty": "Medium",
    "text": "Write the exact 8086 ALP initialization sequence to configure 8237 Channel 2 (base I/O `00H`) to transfer 4096 bytes from a floppy controller (I/O) to RAM starting at physical address `23000H` in Single Mode, incrementing address, no autoinit.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 21,
    "difficulty": "Medium",
    "text": "Explain Compressed Timing in the 8237: how does skipping state `S3` reduce a DMA read/write cycle from 4 clock states (`S1–S4`) to 2 clock states (`S2, S4`) when `A8–A15` does not change?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 22,
    "difficulty": "Medium",
    "text": "Explain Extended Write selection in the 8237 Command Register: why do slow memory/I/O devices benefit from asserting `MEMW'`/`IOW'` one clock state earlier (`S3` instead of `S4`)?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 23,
    "difficulty": "Medium",
    "text": "What happens if a DMA transfer crosses a 64 KB physical page boundary (e.g., `2FFFEH` → `2FFFFH` → next byte)? Why does the 8237 wrap around to `20000H` instead of incrementing the Page Register to `30000H`?",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 24,
    "difficulty": "Medium",
    "text": "Explain the 8237 Status Register (`08H` read): what do bits `D0–D3` (Terminal Count reached) and `D4–D7` (Pending DREQ) indicate, and why are `TC` bits cleared upon reading?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 25,
    "difficulty": "Medium",
    "text": "Explain how software triggers a Memory-to-Memory DMA transfer using the 8237 Request Register (`09H`) without needing an external hardware `DREQ` pin.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 26,
    "difficulty": "Medium",
    "text": "Explain how Channel 0 Address Hold in Memory-to-Memory mode allows the 8237 to rapidly fill a 64 KB block of RAM with a single constant byte (hardware `memset`).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 27,
    "difficulty": "Medium",
    "text": "Differentiate between the Single Mask Register (`0AH`) and the Write All Mask Register Bits (`0FH`) in the 8237, and explain why a channel should always be masked before reprogramming its Address/Count registers.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 28,
    "difficulty": "Medium",
    "text": "Explain how two 8237As are cascaded (as in the IBM PC/AT: Slave 8237A #1 connected to Master 8237A #2 Channel 4 in Cascade Mode) to provide 7 usable DMA channels.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 29,
    "difficulty": "Medium",
    "text": "Compare Cycle Stealing (Single Mode) vs. Burst Mode (Block Mode) DMA in terms of worst-case interrupt latency for an 8086 running real-time tasks.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 30,
    "difficulty": "Medium",
    "text": "Explain the exact state machine of an 8237 Active Cycle (`SI`, `S0`, `S1`, `S2`, `S3`, `SW`, `S4`): what occurs during `S1` (upper address latch via `ADSTB`) and when can `S1` be omitted on subsequent bytes?",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 31,
    "difficulty": "Medium",
    "text": "Why does the 8237 assert *both* `IOR'` and `MEMW'` simultaneously during a Write Transfer (fly-by / single-cycle transfer), rather than reading into an internal register first?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 32,
    "difficulty": "Medium",
    "text": "Calculate the maximum theoretical DMA transfer bandwidth (in MB/s) of a 5 MHz 8237A in Block Mode using: (a) Normal Timing (4 states/byte) and (b) Compressed Timing (2 states/byte, ignoring `S1` every 256 bytes).",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 33,
    "difficulty": "Medium",
    "text": "Explain the role of the bidirectional `EOP'` (End of Process) pin: as an output when `TC` is reached vs. as an external input to abort a DMA transfer early.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 34,
    "difficulty": "Medium",
    "text": "How does an 8237A interface with an 8086 in Maximum Mode (which lacks `HOLD`/`HLDA` and instead uses `RQ'/GT0'` or an 8289 Bus Arbiter)?",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 35,
    "difficulty": "Medium",
    "text": "Explain how the IBM PC used 8237 Channel 0 coupled with 8254 Counter 1 (generating `DREQ0` every 15 $\\mu\\text{s}$) to perform automatic DRAM row refresh via dummy read cycles.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 36,
    "difficulty": "Hard",
    "text": "Design the complete hardware schematic interfacing an 8237A (8-bit DMA) to an 8086 Minimum Mode system with 1 MB memory: include the 74LS373 upper-address latch (`ADSTB`), 74LS670 4-bit Page Register (`A16–A19`), `AEN` gating of 8086 latches/transceivers, and `BHE'`/`A0` bank-steering logic.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 37,
    "difficulty": "Hard",
    "text": "Explain the hardware challenge of performing 8-bit DMA transfers to *both* even and odd physical addresses on a 16-bit 8086 bus: design the byte-swap transceiver (74LS245 controlled by `A0` and `AEN`) required so an 8-bit peripheral on `D0–D7` can DMA into both Even (`D0–D7`) and Odd (`D8–D15`) RAM banks.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 38,
    "difficulty": "Hard",
    "text": "Contrast 8-bit DMA (8237 #1) vs. 16-bit word DMA (8237 #2 in PC/AT, where `A0–A15` of the 8237 are shifted left by 1 to drive `A1–A16`, allowing 128 KB transfers on even boundaries): derive the exact address translation formula.",
    "sourceTag": "Ivy/MIT"
  },
  {
    "topicId": 12,
    "number": 39,
    "difficulty": "Hard",
    "text": "Calculate the exact percentage of CPU bus bandwidth stolen by an 8237A transferring 512 KB/s in Single Mode (5 cycles per transfer including `HRQ`/`HLDA` overhead) on an 8 MHz 8086.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 40,
    "difficulty": "Hard",
    "text": "Analyze what happens if a peripheral asserts `DREQ` while the 8086 is executing a `LOCK XCHG` instruction or is mid-way between the two `INTA'` pulses of an interrupt acknowledge cycle.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 41,
    "difficulty": "Hard",
    "text": "Write a complete 8086 driver (DMA setup + `EOP'`-triggered 8259A ISR) that streams a 160 KB audio buffer to a DAC using an 8237A by splitting the transfer across three 64 KB page boundaries (double-buffering with Autoinit or chained ISR reprogramming).",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 42,
    "difficulty": "Hard",
    "text": "Explain why Memory-to-Memory DMA on the 8237 takes at least 8 clock cycles per byte (read cycle into internal Temp Register + write cycle out) and compare its speed against an 8086 `REP MOVSW` loop at 8 MHz.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 43,
    "difficulty": "Hard",
    "text": "Explain the DMA Cache Coherency problem on an 80486 system with an 8237 DMA controller: trace both a stale-read bug (DMA reads old RAM before CPU write-back) and a stale-cache bug (DMA overwrites RAM while CPU holds old line in L1), and explain hardware snooping (`EADS'`) vs. software cache flushing.",
    "sourceTag": "Ivy/Cornell"
  },
  {
    "topicId": 12,
    "number": 44,
    "difficulty": "Hard",
    "text": "Design a wait-state circuit for an 8237A (`READY` pin) that inserts 1 wait state (`SW`) during DMA transfers to a slow I/O device while allowing 0-wait-state Memory-to-Memory DMA.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 45,
    "difficulty": "Hard",
    "text": "Explain Scatter-Gather DMA (descriptor-linked DMA in modern PCI/x86 controllers) and contrast its CPU interrupt overhead against the 8237A's contiguous 64 KB block limitation when transferring fragmented OS virtual-memory pages.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 46,
    "difficulty": "Hard",
    "text": "Trace the exact bus-handover timing hazard if `AEN` disables the 8086 address/data buffers *simultaneously* with enabling the 8237A address latch; calculate the minimum dead-time needed to prevent bus contention.",
    "sourceTag": "Brey/Hall"
  },
  {
    "topicId": 12,
    "number": 47,
    "difficulty": "Hard",
    "text": "An 8237A is programmed for Autoinitialization in Demand Mode on Channel 1 (`Base Addr = 4000H`, `Base Count = 00FFH`). If `DREQ1` drops after 100 bytes, then re-asserts for 200 more bytes, trace the exact final Current Address, Current Count, and `TC` status.",
    "sourceTag": "GATE"
  },
  {
    "topicId": 12,
    "number": 48,
    "difficulty": "Hard",
    "text": "Design an arbitration strategy where an 8237A (DMA) and an 8087 (coprocessor) coexist with an 8086 in Maximum Mode using `RQ'/GT0'` and `RQ'/GT1'`; justify which device should get the higher-priority `RQ'/GT0'` line.",
    "sourceTag": "IIT/NPTEL"
  },
  {
    "topicId": 12,
    "number": 49,
    "difficulty": "Hard",
    "text": "Analyze the impact of DMA bus-mastering on an 8086's 6-byte instruction prefetch queue: explain how the EU can continue executing already-prefetched instructions (like `MUL` or `DIV`) *concurrently* while the 8237 owns the external bus.",
    "sourceTag": "Ivy/UPenn"
  },
  {
    "topicId": 12,
    "number": 50,
    "difficulty": "Hard",
    "text": "A programmer sets up an 8237A transfer of 512 bytes starting at physical address `1FF00H` (Page Register = `01H`, Base Addr = `FF00H`, Count = `01FFH`). Specify the exact physical memory ranges actually overwritten and explain how a DMA driver detects and prevents this 64 KB wrap bug.",
    "sourceTag": "GATE"
  }
];
