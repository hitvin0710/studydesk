import { useMemo, useState } from "react";
import { recordMpiAttempt } from "./mpiLearningData";
import { QuestionSolution } from "./QuestionSolution";

type RevisionQuestion = {
  id: string;
  topicId: number;
  topic: string;
  kind: "Formula" | "Theory";
  difficulty: "Easy" | "Medium" | "Hard";
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

const topics = [
  "Introduction to Microprocessors and Microcomputers",
  "Architecture of 8086",
  "Assembly Language Programming: Part I",
  "Assembly Language Programming: Part II",
  "Assembly Language Programming: Part III — Examples and Practical Usage",
  "Memory Interface",
  "I/O Interface",
  "Interrupts",
  "Programmable Peripheral Devices: 8255, 8254, 8259, ADCs and DACs",
  "8086-Based System Design",
  "Advanced Processors: 80286 to 80486",
  "DMA Controller: Intel 8237",
];

const bank: RevisionQuestion[] = [
  { id:"1a",topicId:1,topic:topics[0],kind:"Formula",difficulty:"Easy",prompt:"A processor has 20 address lines and uses byte-addressable memory. What is its maximum address space?",options:["20 bytes","2^10 bytes","2^20 bytes (1 MiB)","20 MiB"],answer:2,explanation:"n address lines select 2^n distinct addresses. With 20 lines, capacity is 2^20 bytes = 1,048,576 bytes = 1 MiB." },
  { id:"1b",topicId:1,topic:topics[0],kind:"Theory",difficulty:"Easy",prompt:"Which statement best distinguishes a microprocessor from a microcomputer?",options:["A microprocessor includes all peripherals on-chip","A microprocessor is the CPU; a microcomputer is the complete system around it","A microcomputer is only a memory device","They are always interchangeable terms"],answer:1,explanation:"A microprocessor is the processing unit. A microcomputer combines it with memory, I/O interfaces and supporting circuitry." },
  { id:"2a",topicId:2,topic:topics[1],kind:"Formula",difficulty:"Medium",prompt:"In 8086, a segment base is 2450H and the offset is 1200H. What physical address is generated?",options:["24620H","25700H","3650H","25720H"],answer:1,explanation:"Physical address = segment × 10H + offset = 24500H + 1200H = 25700H." },
  { id:"2b",topicId:2,topic:topics[1],kind:"Theory",difficulty:"Easy",prompt:"Which register pair is used to form the physical address of an instruction fetch by default?",options:["SS:SP","DS:SI","CS:IP","ES:DI"],answer:2,explanation:"The code segment (CS) and instruction pointer (IP) together identify the next instruction." },
  { id:"3a",topicId:3,topic:topics[2],kind:"Theory",difficulty:"Easy",prompt:"Which 8086 addressing mode uses a constant value embedded in the instruction?",options:["Register indirect","Immediate","Based indexed","Direct memory"],answer:1,explanation:"Immediate addressing places the operand value directly in the instruction." },
  { id:"3b",topicId:3,topic:topics[2],kind:"Theory",difficulty:"Medium",prompt:"Which instruction copies the contents of the source operand into the destination without changing the source?",options:["XCHG","MOV","LEA","CMP"],answer:1,explanation:"MOV transfers a copy of the source operand to the destination. It does not perform an exchange." },
  { id:"4a",topicId:4,topic:topics[3],kind:"Theory",difficulty:"Medium",prompt:"Which flag indicates an unsigned arithmetic carry out of the most significant bit?",options:["OF","SF","CF","ZF"],answer:2,explanation:"Carry Flag (CF) records carry out in addition or borrow in subtraction, useful for unsigned arithmetic." },
  { id:"4b",topicId:4,topic:topics[3],kind:"Theory",difficulty:"Medium",prompt:"What is the main purpose of the CMP instruction?",options:["Subtract and store the result","Compare operands by updating flags as if subtracting","Copy one operand to another","Complement every bit"],answer:1,explanation:"CMP performs a subtraction for flag-setting but discards the arithmetic result." },
  { id:"5a",topicId:5,topic:topics[4],kind:"Formula",difficulty:"Medium",prompt:"A loop executes 250 times. Each iteration takes 8 clock cycles and the clock is 5 MHz. Ignoring other overhead, what is the execution time?",options:["0.04 ms","0.4 ms","4 ms","40 ms"],answer:1,explanation:"Total cycles = 250 × 8 = 2000. At 5 MHz, one cycle is 0.2 μs; time = 400 μs = 0.4 ms." },
  { id:"5b",topicId:5,topic:topics[4],kind:"Theory",difficulty:"Easy",prompt:"Which instruction is commonly used to repeat a string operation while the count register is nonzero?",options:["LOOP","REP","CALL","RET"],answer:1,explanation:"REP prefixes repeat supported string instructions according to the count in CX (with conditional variants for comparison strings)." },
  { id:"6a",topicId:6,topic:topics[5],kind:"Formula",difficulty:"Easy",prompt:"How many 8K × 8 memory chips are required to build a 32K × 8 memory module?",options:["2","4","8","16"],answer:1,explanation:"Depth expansion is 32K / 8K = 4 chips. The data width already matches at 8 bits." },
  { id:"6b",topicId:6,topic:topics[5],kind:"Theory",difficulty:"Medium",prompt:"Why is address decoding used in a memory interface?",options:["To increase the processor clock frequency","To select the intended memory chip or address range","To convert binary data to BCD","To refresh the instruction queue"],answer:1,explanation:"Address decoding examines address lines and generates chip-select signals for the device mapped to that address range." },
  { id:"7a",topicId:7,topic:topics[6],kind:"Theory",difficulty:"Easy",prompt:"Which instruction pair is associated with isolated I/O transfers on the 8086?",options:["MOV and XCHG","IN and OUT","PUSH and POP","JMP and CALL"],answer:1,explanation:"The 8086 uses IN and OUT instructions to transfer data through its separate I/O port address space." },
  { id:"7b",topicId:7,topic:topics[6],kind:"Theory",difficulty:"Medium",prompt:"In memory-mapped I/O, peripheral registers are:",options:["Accessed only through IN and OUT","Assigned addresses in the memory address space","Never decoded by address lines","Stored inside the instruction queue"],answer:1,explanation:"Memory-mapped devices occupy part of the memory address space and can be accessed using ordinary memory instructions." },
  { id:"8a",topicId:8,topic:topics[7],kind:"Formula",difficulty:"Medium",prompt:"The 8086 interrupt vector table begins at physical address 00000H. Each vector occupies 4 bytes. What is the starting address of type 21H?",options:["00021H","00054H","00084H","00210H"],answer:2,explanation:"Vector address = interrupt type × 4 = 21H × 4 = 84H, so the vector begins at 00084H." },
  { id:"8b",topicId:8,topic:topics[7],kind:"Theory",difficulty:"Easy",prompt:"What does an Interrupt Service Routine (ISR) do?",options:["Permanently changes the instruction set","Services the event that caused an interrupt, then returns control","Decodes every memory address","Refreshes dynamic RAM continuously"],answer:1,explanation:"An ISR is the program executed to handle an interrupt event. It typically saves/restores required state and returns using IRET on 8086." },
  { id:"9a",topicId:9,topic:topics[8],kind:"Theory",difficulty:"Medium",prompt:"Which 8255 operating mode provides strobed or handshaked I/O?",options:["Mode 0","Mode 1","Mode 2 only for all ports","Timer mode"],answer:1,explanation:"8255 Mode 1 provides strobed I/O with handshaking. Mode 2 supports bidirectional bus I/O on Port A." },
  { id:"9b",topicId:9,topic:topics[8],kind:"Theory",difficulty:"Medium",prompt:"Which device is primarily a programmable interval timer?",options:["8255","8259","8254","8237"],answer:2,explanation:"Intel 8254 is a programmable interval timer with three independent counters." },
  { id:"10a",topicId:10,topic:topics[9],kind:"Theory",difficulty:"Medium",prompt:"In 8086 maximum mode, which external controller is commonly used to help generate bus control signals?",options:["8288 bus controller","8255 PPI","8259 PIC","8237 DMA controller"],answer:0,explanation:"In maximum mode, the 8288 bus controller decodes status signals and generates the required bus command/control signals." },
  { id:"10b",topicId:10,topic:topics[9],kind:"Theory",difficulty:"Hard",prompt:"Why must chip-select logic consider both address range and device organisation in a system design?",options:["To guarantee all devices share one data width","To avoid address aliasing and select the correct device for each mapped range","To eliminate the need for control signals","To convert maximum mode into minimum mode"],answer:1,explanation:"Correct decoding maps each device to its intended range and prevents unintended multiple selections or mirrored addresses." },
  { id:"11a",topicId:11,topic:topics[10],kind:"Theory",difficulty:"Medium",prompt:"Which major architectural feature was introduced with the 80386 family?",options:["Only 8-bit registers","32-bit architecture and 32-bit registers","The first programmable interrupt controller","The first DMA controller"],answer:1,explanation:"The 80386 extended the x86 architecture to 32 bits, including 32-bit general-purpose registers and addressing capabilities." },
  { id:"11b",topicId:11,topic:topics[10],kind:"Theory",difficulty:"Hard",prompt:"What is the key role of the 80286 protected mode?",options:["Allowing only 8-bit arithmetic","Providing protected, descriptor-based memory management","Replacing all external memory with cache","Removing privilege separation"],answer:1,explanation:"80286 protected mode introduced descriptor-based addressing and protection mechanisms to support controlled multitasking environments." },
  { id:"12a",topicId:12,topic:topics[11],kind:"Theory",difficulty:"Easy",prompt:"What is the main purpose of a DMA controller?",options:["Execute arithmetic instructions","Transfer data between an I/O device and memory with reduced CPU involvement","Decode assembly mnemonics","Generate the system clock"],answer:1,explanation:"DMA allows data transfers between memory and I/O devices without the CPU moving every byte or word itself." },
  { id:"12b",topicId:12,topic:topics[11],kind:"Theory",difficulty:"Medium",prompt:"During a DMA transfer, what does the CPU typically do after granting the bus?",options:["Continues using the same bus simultaneously","Allows the DMA controller to become bus master for the transfer","Disables all memory","Executes the DMA data transfer instruction-by-instruction"],answer:1,explanation:"After bus arbitration, the DMA controller temporarily controls the system bus and performs the transfer." },
];


type RevisionFact = { concept: string; correct: string; explanation: string; kind: "Formula" | "Theory"; difficulty: "Easy" | "Medium" | "Hard" };

// Additional topic-specific recall items. Each topic contributes 18 distinct questions,
// bringing the bank to 20 questions per topic (240 total).
const revisionFacts: RevisionFact[][] = [
[
{concept:"address-space capacity",correct:"An n-bit address bus can identify 2^n distinct byte addresses.",explanation:"Each address line has two states, so n independent lines select 2^n locations.",kind:"Formula",difficulty:"Easy"},
{concept:"8086-era memory capacity",correct:"A 20-bit physical address bus addresses 1 MiB of byte-addressable memory.",explanation:"2^20 bytes equals 1,048,576 bytes, or 1 MiB.",kind:"Formula",difficulty:"Easy"},
{concept:"data-bus width",correct:"A 16-bit data bus transfers 16 bits, or 2 bytes, in one bus data phase.",explanation:"Bus width is the number of data bits transferred in parallel.",kind:"Formula",difficulty:"Easy"},
{concept:"clock period",correct:"Clock period in seconds is the reciprocal of clock frequency in hertz.",explanation:"T = 1/f; for example, 10 MHz corresponds to 100 ns.",kind:"Formula",difficulty:"Easy"},
{concept:"processor components",correct:"The ALU performs arithmetic and logical operations while the control unit sequences them.",explanation:"The ALU computes; the control unit coordinates instruction execution.",kind:"Theory",difficulty:"Easy"},
{concept:"microprocessor versus microcomputer",correct:"A microprocessor is the CPU, whereas a microcomputer is a complete computer system built around it.",explanation:"A microcomputer also includes memory, I/O and supporting circuitry.",kind:"Theory",difficulty:"Easy"},
{concept:"address bus direction",correct:"The address bus is normally driven by the bus master toward the selected device.",explanation:"The master specifies which memory location or I/O port is being accessed.",kind:"Theory",difficulty:"Easy"},
{concept:"data bus direction",correct:"The data bus is bidirectional because reads and writes move data in opposite directions.",explanation:"The processor receives data on reads and sends data on writes.",kind:"Theory",difficulty:"Easy"},
{concept:"Von Neumann architecture",correct:"Von Neumann architecture uses a shared memory system for instructions and data.",explanation:"Sharing the path can create the Von Neumann bottleneck.",kind:"Theory",difficulty:"Easy"},
{concept:"Harvard architecture",correct:"Harvard architecture provides separate instruction and data memory paths.",explanation:"Separate paths can permit instruction fetch and data access concurrently.",kind:"Theory",difficulty:"Easy"},
{concept:"volatile memory",correct:"SRAM and DRAM are volatile and lose stored contents when power is removed.",explanation:"Volatile memories require power to retain their data.",kind:"Theory",difficulty:"Easy"},
{concept:"DRAM refresh",correct:"DRAM stores bits as charge in capacitors and therefore requires periodic refresh.",explanation:"Capacitor charge leaks over time, so refresh restores stored values.",kind:"Theory",difficulty:"Medium"},
{concept:"SRAM storage",correct:"An SRAM cell commonly uses a bistable latch and does not need periodic refresh.",explanation:"The latch retains its state while power is supplied.",kind:"Theory",difficulty:"Medium"},
{concept:"instruction cycle",correct:"The instruction cycle consists broadly of fetching, decoding and executing an instruction.",explanation:"The control unit coordinates these stages and any required operand or result transfers.",kind:"Theory",difficulty:"Easy"},
{concept:"little-endian storage",correct:"Little-endian systems store the least significant byte at the lowest memory address.",explanation:"For a multi-byte value, the byte order starts with the least significant byte.",kind:"Theory",difficulty:"Medium"},
{concept:"tri-state buffers",correct:"A tri-state buffer can electrically disconnect its output using a high-impedance state.",explanation:"High impedance lets multiple devices share a bus without driving it simultaneously.",kind:"Theory",difficulty:"Medium"},
{concept:"CPI",correct:"Average CPI is total clock cycles divided by the number of instructions executed.",explanation:"CPI = total cycles / instruction count; it depends on the instruction mix and implementation.",kind:"Formula",difficulty:"Medium"},
{concept:"MIPS",correct:"MIPS is approximately clock frequency divided by average CPI and one million.",explanation:"For frequency in MHz, MIPS = MHz / CPI under the stated average-throughput convention.",kind:"Formula",difficulty:"Medium"}
],
[
{concept:"physical address formation",correct:"8086 physical address = segment value × 10H + offset.",explanation:"The segment is shifted left by four bits and added to the 16-bit offset.",kind:"Formula",difficulty:"Easy"},
{concept:"maximum segment size",correct:"A single 8086 segment can span 64 KiB because its offset is 16 bits.",explanation:"A 16-bit offset selects 2^16 = 65,536 byte positions.",kind:"Formula",difficulty:"Easy"},
{concept:"segment alignment",correct:"8086 segment bases begin at addresses aligned to 16-byte boundaries.",explanation:"The segment value is interpreted as a base shifted left by four bits.",kind:"Theory",difficulty:"Medium"},
{concept:"instruction fetch",correct:"CS:IP identifies the default address of the next instruction byte.",explanation:"The BIU forms the physical fetch address from CS and IP.",kind:"Theory",difficulty:"Easy"},
{concept:"stack addressing",correct:"SS:SP identifies the top of the stack by default.",explanation:"SS supplies the stack segment and SP supplies the stack offset.",kind:"Theory",difficulty:"Easy"},
{concept:"data segment default",correct:"DS is the default segment for most data-memory references.",explanation:"Some addressing forms use a segment override or a different default such as SS.",kind:"Theory",difficulty:"Medium"},
{concept:"BIU function",correct:"The Bus Interface Unit handles bus operations, address generation and instruction prefetching.",explanation:"The BIU fetches instruction bytes and performs memory and I/O bus cycles.",kind:"Theory",difficulty:"Easy"},
{concept:"EU function",correct:"The Execution Unit decodes and executes instructions using the ALU and registers.",explanation:"The EU requests the BIU to perform external bus transfers when needed.",kind:"Theory",difficulty:"Easy"},
{concept:"prefetch queue size",correct:"The 8086 has a 6-byte instruction prefetch queue.",explanation:"The BIU fetches instruction bytes ahead of the EU when the bus is available.",kind:"Theory",difficulty:"Easy"},
{concept:"8086 data bus",correct:"The 8086 has a 16-bit external data bus.",explanation:"It can transfer a 16-bit word in one bus cycle when alignment and bus conditions permit.",kind:"Theory",difficulty:"Easy"},
{concept:"8086 address bus",correct:"The 8086 exposes 20 address lines and a 1 MiB physical address space.",explanation:"Twenty address bits produce 2^20 distinct byte addresses.",kind:"Formula",difficulty:"Easy"},
{concept:"general-purpose registers",correct:"AX, BX, CX and DX are the four 16-bit general-purpose registers.",explanation:"Each can also be accessed as two 8-bit halves.",kind:"Theory",difficulty:"Easy"},
{concept:"pointer and index registers",correct:"SP, BP, SI and DI are pointer/index registers used in addressing and stack operations.",explanation:"They support stack, based, indexed and string-related addressing forms.",kind:"Theory",difficulty:"Medium"},
{concept:"flag register",correct:"The 8086 FLAGS register contains status and control flags.",explanation:"Status flags reflect operation results; control flags affect processor operation.",kind:"Theory",difficulty:"Easy"},
{concept:"physical address example",correct:"For CS = 2000H and IP = 0100H, the physical instruction address is 20100H.",explanation:"2000H × 10H = 20000H; adding 0100H gives 20100H.",kind:"Formula",difficulty:"Medium"},
{concept:"overlapping segments",correct:"8086 segments can overlap because segment bases are separated in 16-byte increments.",explanation:"Different segment:offset pairs can refer to the same physical address.",kind:"Theory",difficulty:"Hard"},
{concept:"minimum mode",correct:"Minimum mode is selected when the 8086 MN/MX# pin is high.",explanation:"Minimum mode is intended for a single-processor system and provides bus control signals directly.",kind:"Theory",difficulty:"Medium"},
{concept:"maximum mode",correct:"Maximum mode is selected when the 8086 MN/MX# pin is low.",explanation:"Maximum mode supports multiprocessor or coprocessor configurations and uses an external bus controller.",kind:"Theory",difficulty:"Medium"}
],
[
{concept:"immediate addressing",correct:"Immediate addressing places a constant operand within the instruction itself.",explanation:"The value is encoded as part of the instruction rather than fetched from a separate memory location.",kind:"Theory",difficulty:"Easy"},
{concept:"register addressing",correct:"Register addressing specifies a CPU register as the operand location.",explanation:"The operand is held in a named register such as AX or BL.",kind:"Theory",difficulty:"Easy"},
{concept:"direct addressing",correct:"Direct memory addressing encodes the effective memory offset in the instruction.",explanation:"The instruction contains the displacement/address field used to locate the memory operand.",kind:"Theory",difficulty:"Medium"},
{concept:"MOV operation",correct:"MOV copies the source operand to the destination without changing the source.",explanation:"MOV is a data-transfer instruction, not an exchange.",kind:"Theory",difficulty:"Easy"},
{concept:"LEA operation",correct:"LEA loads the effective address of a memory operand into a register.",explanation:"LEA computes an offset; it does not load the memory contents at that address.",kind:"Theory",difficulty:"Medium"},
{concept:"XCHG operation",correct:"XCHG exchanges the contents of its two operands.",explanation:"After execution, each operand contains the value previously held by the other.",kind:"Theory",difficulty:"Easy"},
{concept:"PUSH stack update",correct:"A 16-bit PUSH on 8086 decrements SP by 2 before storing the word.",explanation:"The 8086 stack grows toward lower addresses and uses word-sized stack transfers.",kind:"Theory",difficulty:"Medium"},
{concept:"POP stack update",correct:"A 16-bit POP reads the word at SS:SP and then increments SP by 2.",explanation:"Removing a word moves the stack pointer toward higher addresses.",kind:"Theory",difficulty:"Medium"},
{concept:"effective address",correct:"An effective address is the offset computed from displacement, base and index components.",explanation:"The resulting offset is combined with a segment base to form the physical address.",kind:"Theory",difficulty:"Medium"},
{concept:"based-indexed addressing",correct:"Based-indexed addressing combines one base register and one index register.",explanation:"8086 effective-address forms can add BX or BP with SI or DI, optionally with displacement.",kind:"Theory",difficulty:"Medium"},
{concept:"assembler role",correct:"An assembler translates assembly mnemonics and directives into machine-code object output.",explanation:"It resolves symbols and encodes instructions and data.",kind:"Theory",difficulty:"Easy"},
{concept:"label purpose",correct:"A label gives a symbolic name to an instruction or data location.",explanation:"The assembler resolves the label to an address or offset.",kind:"Theory",difficulty:"Easy"},
{concept:"ORG directive",correct:"ORG sets the location counter origin used by the assembler.",explanation:"It controls the assumed assembly offset for subsequent statements.",kind:"Theory",difficulty:"Medium"},
{concept:"DB directive",correct:"DB reserves or defines byte-sized data.",explanation:"DB emits one or more 8-bit values or character bytes.",kind:"Theory",difficulty:"Easy"},
{concept:"DW directive",correct:"DW reserves or defines word-sized data of 16 bits.",explanation:"A word in 8086 assembly is 16 bits.",kind:"Theory",difficulty:"Easy"},
{concept:"segment override",correct:"A segment-override prefix changes the default segment used for a memory operand.",explanation:"It allows an instruction to use a segment register other than the default.",kind:"Theory",difficulty:"Hard"},
{concept:"operand size",correct:"The 8086 instruction encoding and operand form determine whether an operation is byte- or word-sized.",explanation:"The processor does not have a general 32-bit operand size in its original 8086 instruction set.",kind:"Theory",difficulty:"Medium"},
{concept:"memory-to-memory MOV",correct:"The 8086 MOV instruction does not permit a general memory-to-memory transfer in one instruction.",explanation:"At least one operand must be a register or immediate value; memory-to-memory data movement uses an intermediate register.",kind:"Theory",difficulty:"Hard"}
],
[
{concept:"arithmetic flags",correct:"ADD and SUB update status flags according to the arithmetic result.",explanation:"Flags such as CF, OF, ZF, SF and PF provide information about the operation.",kind:"Theory",difficulty:"Easy"},
{concept:"carry flag",correct:"CF indicates an unsigned carry out or borrow in arithmetic.",explanation:"Carry is especially useful for multiword unsigned arithmetic.",kind:"Theory",difficulty:"Easy"},
{concept:"overflow flag",correct:"OF indicates signed two's-complement overflow.",explanation:"Signed overflow occurs when the mathematical result is outside the representable signed range.",kind:"Theory",difficulty:"Medium"},
{concept:"zero flag",correct:"ZF is set when the result of an operation is zero.",explanation:"A zero result sets ZF; a nonzero result clears it.",kind:"Theory",difficulty:"Easy"},
{concept:"sign flag",correct:"SF copies the most significant bit of the result.",explanation:"For signed two's-complement values, this bit represents the sign.",kind:"Theory",difficulty:"Easy"},
{concept:"parity flag",correct:"PF is set when the low-order byte of the result contains an even number of one bits.",explanation:"8086 parity is computed over the least significant byte.",kind:"Theory",difficulty:"Medium"},
{concept:"CMP instruction",correct:"CMP updates flags as if subtracting its operands but does not store the subtraction result.",explanation:"Conditional jumps then test the flags produced by CMP.",kind:"Theory",difficulty:"Easy"},
{concept:"INC instruction",correct:"INC increments an operand by one and does not modify CF.",explanation:"INC updates several status flags but preserves the carry flag.",kind:"Theory",difficulty:"Medium"},
{concept:"DEC instruction",correct:"DEC decrements an operand by one and does not modify CF.",explanation:"DEC preserves CF while updating other arithmetic status flags.",kind:"Theory",difficulty:"Medium"},
{concept:"two's complement",correct:"The two's-complement negative of a binary value is formed by inverting the bits and adding one.",explanation:"This representation allows subtraction to use addition hardware.",kind:"Theory",difficulty:"Easy"},
{concept:"signed 8-bit range",correct:"An 8-bit two's-complement value ranges from −128 through +127.",explanation:"The range is −2^7 to 2^7−1.",kind:"Formula",difficulty:"Easy"},
{concept:"unsigned 8-bit range",correct:"An 8-bit unsigned value ranges from 0 through 255.",explanation:"There are 2^8 distinct values, from 0 to 2^8−1.",kind:"Formula",difficulty:"Easy"},
{concept:"multiplication",correct:"MUL performs unsigned multiplication and IMUL performs signed multiplication.",explanation:"The instruction variant determines whether operands are interpreted as unsigned or signed.",kind:"Theory",difficulty:"Medium"},
{concept:"division",correct:"DIV performs unsigned division and IDIV performs signed division.",explanation:"The dividend is held in the architecture-defined register pair for the operand size.",kind:"Theory",difficulty:"Medium"},
{concept:"conditional branches",correct:"A conditional jump tests one or more status flags to decide whether to branch.",explanation:"For example, JZ branches when ZF is set.",kind:"Theory",difficulty:"Easy"},
{concept:"LOOP instruction",correct:"LOOP decrements CX and branches while CX is not zero.",explanation:"The count register controls repetition; LOOP itself updates CX.",kind:"Theory",difficulty:"Medium"},
{concept:"REP prefix",correct:"REP repeats a supported string instruction using CX as the repetition count.",explanation:"The count is decremented as string operations are repeated.",kind:"Theory",difficulty:"Medium"},
{concept:"decimal adjust",correct:"DAA adjusts AL after packed-BCD addition to obtain a valid packed-BCD result.",explanation:"DAA uses the auxiliary carry and carry conditions to correct the decimal digits.",kind:"Theory",difficulty:"Hard"}
],
[
{concept:"instruction timing",correct:"Instruction execution time is the number of clock cycles multiplied by the clock period.",explanation:"Time = cycles × (1/frequency).",kind:"Formula",difficulty:"Easy"},
{concept:"clock period conversion",correct:"At 4 MHz, one clock period is 250 ns.",explanation:"T = 1/(4 × 10^6) seconds = 250 ns.",kind:"Formula",difficulty:"Easy"},
{concept:"machine-cycle timing",correct:"A machine cycle consists of bus or internal timing states needed for an operation.",explanation:"An instruction may require one or several machine cycles.",kind:"Theory",difficulty:"Easy"},
{concept:"T-state",correct:"A T-state is one period of the processor clock.",explanation:"Machine cycles are composed of T-states.",kind:"Theory",difficulty:"Easy"},
{concept:"string source",correct:"MOVS transfers a byte or word from the source string addressed through DS:SI by default.",explanation:"SI identifies the source element and is adjusted according to the direction flag.",kind:"Theory",difficulty:"Medium"},
{concept:"string destination",correct:"The destination of a string operation is addressed through ES:DI by default.",explanation:"The destination segment for 8086 string instructions is fixed as ES.",kind:"Theory",difficulty:"Medium"},
{concept:"direction flag",correct:"DF determines whether string index registers increment or decrement after an operation.",explanation:"CLD clears DF for forward processing; STD sets DF for backward processing.",kind:"Theory",difficulty:"Medium"},
{concept:"CLD instruction",correct:"CLD clears the direction flag so string indexes advance.",explanation:"With DF = 0, SI and/or DI are incremented after string operations.",kind:"Theory",difficulty:"Easy"},
{concept:"STD instruction",correct:"STD sets the direction flag so string indexes move backward.",explanation:"With DF = 1, SI and/or DI are decremented after string operations.",kind:"Theory",difficulty:"Easy"},
{concept:"REPNE prefix",correct:"REPNE repeats a string comparison while CX is nonzero and ZF is zero.",explanation:"It is commonly used with SCAS or CMPS to search for a nonmatching condition.",kind:"Theory",difficulty:"Hard"},
{concept:"CALL instruction",correct:"CALL saves the return address on the stack before transferring control to a procedure.",explanation:"RET later retrieves the saved return address.",kind:"Theory",difficulty:"Easy"},
{concept:"near return",correct:"A near RET restores IP from the stack without changing CS.",explanation:"A near procedure remains within the current code segment.",kind:"Theory",difficulty:"Medium"},
{concept:"far return",correct:"A far return restores both IP and CS from the stack.",explanation:"A far procedure can return to a different code segment.",kind:"Theory",difficulty:"Medium"},
{concept:"software interrupt",correct:"INT n invokes the interrupt service routine associated with vector type n.",explanation:"The processor uses the interrupt vector table to locate the handler.",kind:"Theory",difficulty:"Easy"},
{concept:"IRET",correct:"IRET restores IP, CS and FLAGS when returning from an interrupt service routine.",explanation:"The interrupt return restores the interrupted program's control state.",kind:"Theory",difficulty:"Medium"},
{concept:"loop count",correct:"For a loop with N iterations and c cycles per iteration, the repeated body accounts for N × c cycles.",explanation:"Total execution time is N × c divided by the clock frequency, excluding setup and branch overhead.",kind:"Formula",difficulty:"Medium"},
{concept:"instruction prefetch",correct:"A taken control-transfer instruction can cause prefetched sequential bytes to be discarded.",explanation:"The queue must be refilled from the branch target address.",kind:"Theory",difficulty:"Hard"},
{concept:"procedure parameter",correct:"The stack is commonly used to pass parameters and preserve return information across procedure calls.",explanation:"The calling convention defines how parameters and saved registers are arranged.",kind:"Theory",difficulty:"Medium"}
],
[
{concept:"memory chip capacity",correct:"A 16K × 8 memory chip stores 16K bytes and has 8 data bits per location.",explanation:"The first dimension is the number of locations; the second is the width of each location.",kind:"Formula",difficulty:"Easy"},
{concept:"memory address lines",correct:"A memory with 32K locations requires 15 address lines.",explanation:"32K = 32 × 1024 = 2^15 locations.",kind:"Formula",difficulty:"Easy"},
{concept:"memory width expansion",correct:"To expand an 8-bit memory word to 16 bits, two 8-bit-wide banks operate in parallel.",explanation:"Each bank supplies one byte of the 16-bit word.",kind:"Theory",difficulty:"Medium"},
{concept:"memory depth expansion",correct:"Depth expansion increases the number of addressable locations by selecting among multiple chips.",explanation:"Higher-order address bits can be decoded to generate chip-select signals.",kind:"Theory",difficulty:"Medium"},
{concept:"chip select",correct:"A chip-select input enables a memory device to respond to a bus access.",explanation:"Only the device selected by the address decoder should drive or accept the data bus.",kind:"Theory",difficulty:"Easy"},
{concept:"address decoder",correct:"Address decoding maps a processor address range to a particular memory chip or device.",explanation:"The decoder converts address bits into chip-select signals.",kind:"Theory",difficulty:"Easy"},
{concept:"ROM",correct:"ROM retains its contents without power and is commonly used for firmware.",explanation:"Nonvolatile storage preserves data when the system is switched off.",kind:"Theory",difficulty:"Easy"},
{concept:"RAM read operation",correct:"During a memory read, the selected memory device drives data onto the data bus.",explanation:"The processor or bus master receives the data during the read cycle.",kind:"Theory",difficulty:"Easy"},
{concept:"RAM write operation",correct:"During a memory write, the bus master places data on the bus and the selected memory stores it.",explanation:"Write control and chip select determine when the memory accepts the data.",kind:"Theory",difficulty:"Easy"},
{concept:"memory-mapped range",correct:"A memory device occupying 8 KiB requires 13 address bits to select its internal byte locations.",explanation:"8 KiB = 8192 bytes = 2^13.",kind:"Formula",difficulty:"Medium"},
{concept:"wait states",correct:"Wait states extend a bus cycle so slower memory can complete its access.",explanation:"The processor delays completion until the device is ready.",kind:"Theory",difficulty:"Medium"},
{concept:"memory timing",correct:"Memory access time must fit within the processor's available read or write timing window.",explanation:"If the memory is too slow, wait states or faster memory are required.",kind:"Theory",difficulty:"Medium"},
{concept:"EPROM",correct:"EPROM can be erased using ultraviolet light and then reprogrammed.",explanation:"EPROM is a nonvolatile memory technology with a UV-transparent erase window on traditional packages.",kind:"Theory",difficulty:"Medium"},
{concept:"EEPROM",correct:"EEPROM can be electrically erased and reprogrammed.",explanation:"Electrical erasure avoids the UV erase procedure used by EPROM.",kind:"Theory",difficulty:"Easy"},
{concept:"odd/even banks",correct:"The 8086 memory system uses even and odd banks to support byte selection and 16-bit word transfers.",explanation:"A0 and BHE# control selection of the lower and upper byte banks.",kind:"Theory",difficulty:"Hard"},
{concept:"8086 bank selection",correct:"A0 = 0 selects the lower/even byte bank, while BHE# = 0 enables the upper/odd byte bank.",explanation:"The bank enables determine which byte lane participates in a transfer.",kind:"Theory",difficulty:"Hard"},
{concept:"memory capacity calculation",correct:"A 64K × 8 memory contains 65,536 bytes, or 64 KiB.",explanation:"64K locations multiplied by one byte per location gives 64 KiB.",kind:"Formula",difficulty:"Easy"},
{concept:"memory aliasing",correct:"Incomplete address decoding can cause multiple address ranges to select the same physical memory.",explanation:"This effect is called address mirroring or aliasing.",kind:"Theory",difficulty:"Hard"}
],
[
{concept:"isolated I/O",correct:"Isolated I/O uses a separate I/O address space and IN/OUT instructions on the 8086.",explanation:"I/O port addresses are distinct from memory addresses.",kind:"Theory",difficulty:"Easy"},
{concept:"memory-mapped I/O",correct:"Memory-mapped I/O assigns peripheral registers addresses within the memory address space.",explanation:"Ordinary memory instructions can access the mapped registers.",kind:"Theory",difficulty:"Easy"},
{concept:"I/O address space",correct:"The 8086 supports a 64K-port isolated I/O address space.",explanation:"The I/O address is 16 bits wide.",kind:"Formula",difficulty:"Medium"},
{concept:"IN instruction",correct:"IN transfers data from an I/O port to the accumulator.",explanation:"The destination is AL for byte input or AX for word input.",kind:"Theory",difficulty:"Easy"},
{concept:"OUT instruction",correct:"OUT transfers data from the accumulator to an I/O port.",explanation:"The source is AL for byte output or AX for word output.",kind:"Theory",difficulty:"Easy"},
{concept:"I/O read control",correct:"IORC# is an active-low control signal associated with an I/O read cycle.",explanation:"The signal indicates that the processor is reading from an I/O device.",kind:"Theory",difficulty:"Medium"},
{concept:"I/O write control",correct:"IOWC# is an active-low control signal associated with an I/O write cycle.",explanation:"The signal indicates that the processor is writing to an I/O device.",kind:"Theory",difficulty:"Medium"},
{concept:"peripheral interface",correct:"An I/O interface provides buffering, decoding and control between the processor bus and a peripheral.",explanation:"The interface adapts electrical and timing differences between devices.",kind:"Theory",difficulty:"Easy"},
{concept:"handshaking",correct:"Handshaking coordinates data transfer between devices that may operate at different speeds.",explanation:"Request/acknowledge or ready signals indicate when each side can proceed.",kind:"Theory",difficulty:"Easy"},
{concept:"polling",correct:"In programmed I/O polling, the processor repeatedly checks a device status condition.",explanation:"Polling is simple but can waste CPU time while a device is not ready.",kind:"Theory",difficulty:"Easy"},
{concept:"memory-mapped instruction access",correct:"A memory-mapped peripheral can be accessed using instructions such as MOV.",explanation:"Its registers appear as locations in the processor's memory space.",kind:"Theory",difficulty:"Medium"},
{concept:"I/O decoding",correct:"I/O address decoding generates a select signal for the addressed peripheral port.",explanation:"The decoder ensures that only the intended port responds.",kind:"Theory",difficulty:"Medium"},
{concept:"input buffering",correct:"An input buffer can isolate a peripheral's data output from the processor data bus.",explanation:"Buffering improves drive capability and helps manage bus loading.",kind:"Theory",difficulty:"Medium"},
{concept:"output latching",correct:"An output latch holds data for a peripheral after the processor's bus write has ended.",explanation:"The peripheral can use stable output data between processor accesses.",kind:"Theory",difficulty:"Medium"},
{concept:"synchronous transfer",correct:"A synchronous bus transfer is coordinated by a shared clock.",explanation:"Timing is specified relative to clock edges.",kind:"Theory",difficulty:"Medium"},
{concept:"asynchronous transfer",correct:"An asynchronous transfer uses control handshaking rather than requiring a shared transfer clock.",explanation:"The sender and receiver coordinate completion using request and acknowledge signals.",kind:"Theory",difficulty:"Medium"},
{concept:"I/O port address",correct:"A 16-bit I/O port address can represent 65,536 distinct port numbers.",explanation:"2^16 = 65,536 possible addresses.",kind:"Formula",difficulty:"Easy"},
{concept:"isolated I/O distinction",correct:"Isolated I/O does not consume the processor's memory address range.",explanation:"It has its own port space and dedicated I/O control operations.",kind:"Theory",difficulty:"Hard"}
],
[
{concept:"interrupt vector table size",correct:"The 8086 interrupt vector table occupies 1 KiB at physical addresses 00000H through 003FFH.",explanation:"There are 256 vectors and each vector occupies 4 bytes: 256 × 4 = 1024 bytes.",kind:"Formula",difficulty:"Medium"},
{concept:"vector address",correct:"The vector entry for interrupt type n begins at physical address 4 × n.",explanation:"Each 8086 vector stores a 16-bit IP and a 16-bit CS value.",kind:"Formula",difficulty:"Easy"},
{concept:"interrupt vector contents",correct:"Each 8086 interrupt vector contains the handler's IP followed by its CS.",explanation:"The two words together identify the interrupt service routine address.",kind:"Theory",difficulty:"Medium"},
{concept:"hardware interrupt pins",correct:"INTR is the maskable interrupt request input and NMI is the non-maskable interrupt input.",explanation:"NMI is not disabled by clearing the interrupt-enable flag.",kind:"Theory",difficulty:"Easy"},
{concept:"interrupt enable flag",correct:"IF controls recognition of maskable INTR requests.",explanation:"When IF is cleared, maskable interrupts are disabled; NMI remains available.",kind:"Theory",difficulty:"Medium"},
{concept:"trap flag",correct:"TF enables single-step operation for debugging.",explanation:"With TF set, the processor generates a type 1 interrupt after an instruction.",kind:"Theory",difficulty:"Medium"},
{concept:"interrupt acknowledge",correct:"The INTA bus cycle acknowledges a maskable hardware interrupt request.",explanation:"The interrupting device or controller can supply the interrupt type during acknowledgement.",kind:"Theory",difficulty:"Medium"},
{concept:"interrupt priority",correct:"An interrupt controller can prioritize multiple interrupt requests before presenting one to the CPU.",explanation:"Priority logic determines which pending request is serviced first.",kind:"Theory",difficulty:"Easy"},
{concept:"ISR return",correct:"IRET is used to return from an 8086 interrupt service routine.",explanation:"IRET restores IP, CS and FLAGS from the stack.",kind:"Theory",difficulty:"Easy"},
{concept:"software interrupt",correct:"INT n invokes the interrupt vector associated with the immediate type number n.",explanation:"The processor uses the type number to index the interrupt vector table.",kind:"Theory",difficulty:"Easy"},
{concept:"divide error",correct:"A divide error on 8086 generates type 0 interrupt.",explanation:"The processor invokes the type 0 handler for divide overflow or division by zero.",kind:"Theory",difficulty:"Medium"},
{concept:"single-step interrupt",correct:"The single-step debug interrupt is type 1.",explanation:"It is associated with the trap flag.",kind:"Theory",difficulty:"Medium"},
{concept:"breakpoint interrupt",correct:"The breakpoint interrupt uses type 3.",explanation:"INT 3 is commonly used to insert a one-byte breakpoint instruction.",kind:"Theory",difficulty:"Medium"},
{concept:"overflow interrupt",correct:"INTO invokes type 4 when the overflow flag is set.",explanation:"INTO conditionally triggers the overflow interrupt.",kind:"Theory",difficulty:"Medium"},
{concept:"interrupt stack state",correct:"On interrupt entry, the 8086 saves FLAGS, CS and IP on the stack.",explanation:"This saved state allows IRET to resume the interrupted program.",kind:"Theory",difficulty:"Hard"},
{concept:"interrupt latency",correct:"Interrupt latency is the time between an interrupt request and the start of its service routine.",explanation:"It includes recognition, completion of the current instruction and entry overhead.",kind:"Theory",difficulty:"Medium"},
{concept:"maskable interrupt",correct:"A maskable interrupt can be disabled through the interrupt-enable flag.",explanation:"INTR recognition depends on IF being set.",kind:"Theory",difficulty:"Easy"},
{concept:"NMI behaviour",correct:"NMI is edge-triggered and cannot be masked by clearing IF on the 8086.",explanation:"It is intended for important events that must not be blocked by the normal interrupt flag.",kind:"Theory",difficulty:"Hard"}
],
[
{concept:"8255 ports",correct:"The 8255 provides 24 programmable I/O lines organized as Ports A, B and C.",explanation:"Each port is 8 bits wide.",kind:"Formula",difficulty:"Easy"},
{concept:"8255 mode 0",correct:"8255 Mode 0 provides basic simple input and output without handshaking.",explanation:"Mode 0 is the basic I/O mode.",kind:"Theory",difficulty:"Easy"},
{concept:"8255 mode 1",correct:"8255 Mode 1 provides strobed I/O using handshaking signals.",explanation:"Port C lines are used for status and handshake functions.",kind:"Theory",difficulty:"Easy"},
{concept:"8255 mode 2",correct:"8255 Mode 2 supports bidirectional bus operation on Port A.",explanation:"Mode 2 uses handshake signals and is available for Port A.",kind:"Theory",difficulty:"Medium"},
{concept:"8255 control word",correct:"The 8255 mode-set control word has D7 = 1.",explanation:"A control word with D7 set selects I/O mode configuration.",kind:"Theory",difficulty:"Medium"},
{concept:"8255 BSR",correct:"The 8255 Bit Set/Reset mode is selected when control-word D7 is zero.",explanation:"BSR allows individual Port C bits to be set or reset.",kind:"Theory",difficulty:"Medium"},
{concept:"8254 counters",correct:"The 8254 contains three independent 16-bit counters.",explanation:"Each counter can be programmed for a timing or counting function.",kind:"Formula",difficulty:"Easy"},
{concept:"8254 modes",correct:"The 8254 provides six programmable counter modes.",explanation:"The modes support functions such as interrupt-on-terminal-count and rate generation.",kind:"Theory",difficulty:"Medium"},
{concept:"8259 function",correct:"The 8259A programmable interrupt controller manages and prioritizes interrupt requests.",explanation:"It accepts multiple requests and presents prioritized interrupts to the processor.",kind:"Theory",difficulty:"Easy"},
{concept:"8259 request register",correct:"The 8259 IRR records interrupt requests that are pending.",explanation:"The Interrupt Request Register tracks requests awaiting service.",kind:"Theory",difficulty:"Medium"},
{concept:"8259 in-service register",correct:"The 8259 ISR identifies interrupt levels currently being serviced.",explanation:"The In-Service Register records the request level accepted for service.",kind:"Theory",difficulty:"Medium"},
{concept:"8259 mask register",correct:"The 8259 IMR masks selected interrupt request inputs.",explanation:"Setting a mask bit prevents the corresponding request from being forwarded for service.",kind:"Theory",difficulty:"Medium"},
{concept:"ADC function",correct:"An ADC converts an analog input quantity into a digital representation.",explanation:"The converter samples and quantizes the analog signal.",kind:"Theory",difficulty:"Easy"},
{concept:"DAC function",correct:"A DAC converts a digital code into a corresponding analog output.",explanation:"The output may be a voltage or current proportional to the digital input.",kind:"Theory",difficulty:"Easy"},
{concept:"ADC resolution",correct:"An ideal n-bit ADC has 2^n quantization codes.",explanation:"The number of distinct output codes is determined by its bit resolution.",kind:"Formula",difficulty:"Medium"},
{concept:"ADC step size",correct:"For an ideal ADC spanning a range R with 2^n codes, nominal code width is approximately R/2^n.",explanation:"Resolution becomes finer as the number of bits increases.",kind:"Formula",difficulty:"Medium"},
{concept:"8254 frequency",correct:"For a counter loaded with N in rate-generator mode, the output repetition rate is approximately input clock frequency divided by N.",explanation:"The programmed count determines the division ratio.",kind:"Formula",difficulty:"Hard"},
{concept:"peripheral interfacing",correct:"Programmable peripheral devices reduce processor software burden by providing dedicated I/O, timing or interrupt functions.",explanation:"The 8255, 8254 and 8259 provide specialized hardware support.",kind:"Theory",difficulty:"Easy"}
],
[
{concept:"minimum mode selection",correct:"The 8086 operates in minimum mode when MN/MX# is tied high.",explanation:"Minimum mode is intended for a single-processor system.",kind:"Theory",difficulty:"Easy"},
{concept:"maximum mode selection",correct:"The 8086 operates in maximum mode when MN/MX# is tied low.",explanation:"Maximum mode supports systems using external bus arbitration/control logic.",kind:"Theory",difficulty:"Easy"},
{concept:"8288 controller",correct:"The 8288 bus controller generates command and control signals for an 8086 maximum-mode system.",explanation:"It decodes the processor status outputs to produce bus commands.",kind:"Theory",difficulty:"Easy"},
{concept:"ALE signal",correct:"ALE indicates that multiplexed address information is valid and can be latched.",explanation:"An external latch captures the address before the shared pins carry data.",kind:"Theory",difficulty:"Medium"},
{concept:"multiplexed bus",correct:"The 8086 multiplexes address and data on AD0–AD15 to reduce pin count.",explanation:"The same pins carry address early in the bus cycle and data later.",kind:"Theory",difficulty:"Easy"},
{concept:"BHE signal",correct:"BHE# enables the upper byte bank of the 8086 memory interface.",explanation:"It works with A0 to select even and odd byte banks.",kind:"Theory",difficulty:"Medium"},
{concept:"READY input",correct:"READY allows external devices to extend a bus cycle by inserting wait states.",explanation:"The processor waits when the addressed device is not ready.",kind:"Theory",difficulty:"Medium"},
{concept:"HOLD input",correct:"HOLD requests that the 8086 release its local buses.",explanation:"It is used by another bus master such as a DMA controller.",kind:"Theory",difficulty:"Medium"},
{concept:"HLDA output",correct:"HLDA indicates that the 8086 has acknowledged HOLD and released the bus.",explanation:"The external bus master can take control after the acknowledgement.",kind:"Theory",difficulty:"Medium"},
{concept:"8284 clock generator",correct:"The 8284A provides clock generation and synchronization support for the 8086 system.",explanation:"It supplies CLK and synchronizes READY and RESET-related inputs.",kind:"Theory",difficulty:"Medium"},
{concept:"minimum-mode write",correct:"In minimum mode, WR# is the active-low write control signal.",explanation:"It indicates a processor write bus cycle.",kind:"Theory",difficulty:"Easy"},
{concept:"read control",correct:"RD# is the active-low read control output in minimum mode.",explanation:"It signals that the processor is performing a read operation.",kind:"Theory",difficulty:"Easy"},
{concept:"status signals",correct:"In maximum mode, S2, S1 and S0 encode the type of bus cycle.",explanation:"The 8288 decodes these status outputs into command signals.",kind:"Theory",difficulty:"Hard"},
{concept:"bus transceiver",correct:"A bidirectional bus transceiver buffers data and controls the direction of transfer.",explanation:"It isolates the processor data bus from external system loading.",kind:"Theory",difficulty:"Medium"},
{concept:"address latch",correct:"An address latch holds the multiplexed address after the processor pins switch to data.",explanation:"ALE is used to capture the address at the start of the bus cycle.",kind:"Theory",difficulty:"Easy"},
{concept:"memory bank selection",correct:"A0 and BHE# together select the byte lanes used for 8086 byte and word transfers.",explanation:"The lower and upper banks can be enabled independently or together.",kind:"Theory",difficulty:"Hard"},
{concept:"bus cycle timing",correct:"A basic 8086 bus cycle contains T1, T2, T3 and T4 states.",explanation:"Wait states may be inserted between T3 and T4 when READY is not asserted.",kind:"Theory",difficulty:"Medium"},
{concept:"system reset",correct:"RESET initializes the processor and causes execution to begin from its defined reset location.",explanation:"The 8086 begins fetching from physical address FFFF0H after reset.",kind:"Theory",difficulty:"Hard"}
],
[
{concept:"80286 data width",correct:"The 80286 has a 16-bit external data bus and a 24-bit address bus.",explanation:"Its 24 address lines allow a 16 MiB physical address space.",kind:"Formula",difficulty:"Medium"},
{concept:"80286 address capacity",correct:"A 24-bit physical address bus can address 16 MiB.",explanation:"2^24 bytes equals 16 MiB.",kind:"Formula",difficulty:"Easy"},
{concept:"80286 protected mode",correct:"80286 protected mode uses descriptor-based addressing and memory protection.",explanation:"Descriptors define segment properties and access rights.",kind:"Theory",difficulty:"Medium"},
{concept:"80286 real mode",correct:"The 80286 real-address mode provides 8086-compatible addressing behaviour.",explanation:"It supports compatibility with software written for the 8086 environment.",kind:"Theory",difficulty:"Easy"},
{concept:"80386 data width",correct:"The 80386 introduced 32-bit general-purpose registers and 32-bit processing.",explanation:"The 386 extended the x86 architecture from 16-bit to 32-bit operation.",kind:"Theory",difficulty:"Easy"},
{concept:"80386 address space",correct:"The 80386 can address up to 4 GiB of linear address space with 32-bit addressing.",explanation:"2^32 byte addresses equal 4 GiB.",kind:"Formula",difficulty:"Medium"},
{concept:"80386 paging",correct:"The 80386 introduced hardware paging as part of its memory-management architecture.",explanation:"Paging translates linear addresses to physical addresses using page tables.",kind:"Theory",difficulty:"Medium"},
{concept:"80386 virtual 8086 mode",correct:"Virtual 8086 mode allows 8086-style programs to run in a protected environment.",explanation:"It provides a compatibility mechanism within protected mode.",kind:"Theory",difficulty:"Hard"},
{concept:"80486 cache",correct:"The 80486 integrates an on-chip cache to reduce average memory access time.",explanation:"Frequently used instructions and data can be supplied from the faster internal cache.",kind:"Theory",difficulty:"Easy"},
{concept:"80486 pipeline",correct:"The 80486 uses a pipeline to overlap stages of instruction processing.",explanation:"Pipelining can increase instruction throughput by overlapping work.",kind:"Theory",difficulty:"Medium"},
{concept:"80486 FPU",correct:"The 80486DX integrates a floating-point unit on the processor chip.",explanation:"The integrated FPU accelerates floating-point operations.",kind:"Theory",difficulty:"Medium"},
{concept:"80486SX distinction",correct:"The 80486SX variant does not provide an enabled integrated floating-point unit.",explanation:"It was positioned as a lower-cost variant relative to the 80486DX.",kind:"Theory",difficulty:"Hard"},
{concept:"protected-mode privilege",correct:"Protected-mode privilege levels restrict access to selected operations and resources.",explanation:"Privilege checks help isolate operating-system and application code.",kind:"Theory",difficulty:"Medium"},
{concept:"segment descriptor",correct:"A segment descriptor stores information such as base, limit and access rights.",explanation:"The processor uses descriptor information to validate and translate segment references.",kind:"Theory",difficulty:"Medium"},
{concept:"paging purpose",correct:"Paging divides linear memory into fixed-size pages and maps them to physical frames.",explanation:"Page tables implement the mapping and can support virtual memory.",kind:"Theory",difficulty:"Medium"},
{concept:"clock rate",correct:"Processor execution time depends on both clock period and the number of cycles required.",explanation:"A higher frequency alone does not determine performance if CPI also changes.",kind:"Formula",difficulty:"Medium"},
{concept:"backward compatibility",correct:"Later x86 processors retained substantial compatibility with earlier x86 instruction sets.",explanation:"Compatibility allowed older software to continue running on newer processors.",kind:"Theory",difficulty:"Easy"},
{concept:"memory protection",correct:"Segment limits and access rights help prevent invalid or unauthorized memory references.",explanation:"The processor checks descriptor permissions during protected-mode access.",kind:"Theory",difficulty:"Hard"}
],
[
{concept:"DMA purpose",correct:"DMA transfers data between an I/O device and memory with less CPU intervention.",explanation:"The DMA controller performs the transfer after the CPU configures and grants access.",kind:"Theory",difficulty:"Easy"},
{concept:"8237 channels",correct:"The Intel 8237A provides four independent DMA channels.",explanation:"Each channel can be programmed with transfer information and priority behaviour.",kind:"Formula",difficulty:"Easy"},
{concept:"DMA address register",correct:"The DMA current address register identifies the memory location used in a transfer.",explanation:"The address is updated as data moves between the device and memory.",kind:"Theory",difficulty:"Easy"},
{concept:"DMA count register",correct:"The DMA count register tracks the number of transfers remaining.",explanation:"The terminal-count condition indicates completion of the programmed block.",kind:"Theory",difficulty:"Easy"},
{concept:"8237 terminal count",correct:"Terminal count is reached when the programmed DMA transfer count expires.",explanation:"The controller signals completion of the programmed transfer block.",kind:"Theory",difficulty:"Medium"},
{concept:"DMA bus request",correct:"A DMA controller requests control of the system bus before transferring data.",explanation:"Bus arbitration prevents the CPU and DMA controller from driving the bus simultaneously.",kind:"Theory",difficulty:"Easy"},
{concept:"DMA bus grant",correct:"The processor grants the bus so the DMA controller can become bus master.",explanation:"The CPU releases the bus in response to the bus-hold protocol.",kind:"Theory",difficulty:"Medium"},
{concept:"8237 transfer direction",correct:"The DMA transfer mode specifies whether data moves from I/O to memory or memory to I/O.",explanation:"The controller coordinates address, data and control signals for the selected direction.",kind:"Theory",difficulty:"Medium"},
{concept:"DMA single mode",correct:"In single-transfer mode, the DMA controller releases the bus after each transfer.",explanation:"The bus can be returned to the CPU between individual DMA transfers.",kind:"Theory",difficulty:"Medium"},
{concept:"DMA block mode",correct:"In block mode, the DMA controller retains the bus while the programmed block is transferred.",explanation:"This improves block-transfer efficiency but can delay CPU bus access.",kind:"Theory",difficulty:"Medium"},
{concept:"DMA demand mode",correct:"Demand mode continues transfers while the peripheral's DMA request remains active.",explanation:"The device controls the duration of the transfer burst through its request signal.",kind:"Theory",difficulty:"Hard"},
{concept:"DMA address increment",correct:"In a normal incrementing DMA transfer, the memory address advances after each byte transfer.",explanation:"Sequential addresses allow a block to be transferred through memory.",kind:"Theory",difficulty:"Easy"},
{concept:"DMA decrement mode",correct:"A DMA controller can be programmed to decrement the address for reverse-order transfers.",explanation:"Address decrement supports transfers that proceed from higher to lower locations.",kind:"Theory",difficulty:"Medium"},
{concept:"DMA auto-initialize",correct:"Auto-initialize reloads the base address and count after terminal count.",explanation:"The channel can repeat the same programmed transfer without full reprogramming.",kind:"Theory",difficulty:"Hard"},
{concept:"DMA priority",correct:"Fixed priority gives the lowest-numbered DMA channel the highest priority in the usual 8237 arrangement.",explanation:"Priority logic decides which simultaneous channel request is serviced first.",kind:"Theory",difficulty:"Medium"},
{concept:"DMA transfer rate",correct:"For one byte transferred per bus cycle, transfer rate equals bus cycles per second in bytes per second.",explanation:"The rate depends on bus frequency and the number of cycles per transfer.",kind:"Formula",difficulty:"Medium"},
{concept:"DMA versus programmed I/O",correct:"DMA is more efficient than programmed I/O for large blocks because the CPU need not move every data item.",explanation:"The CPU initializes the transfer and can perform other work while DMA proceeds.",kind:"Theory",difficulty:"Easy"},
{concept:"8237 page register",correct:"Page registers provide upper address bits so DMA can address memory beyond the low-order address register range.",explanation:"The page value combines with the channel address to form a wider memory address.",kind:"Theory",difficulty:"Hard"}
]
];

const expandedBank: RevisionQuestion[] = revisionFacts.flatMap((facts, topicIndex) =>
  facts.map((fact, index) => {
    const distractors = [facts[(index + 5) % facts.length].correct, facts[(index + 9) % facts.length].correct, facts[(index + 13) % facts.length].correct];
    const options = shuffle([fact.correct, ...distractors]);
    return {
      id: `r${topicIndex + 1}-${index + 1}`,
      topicId: topicIndex + 1,
      topic: topics[topicIndex],
      kind: fact.kind,
      difficulty: fact.difficulty,
      prompt: [
        `Which statement correctly describes ${fact.concept}?`,
        `Select the accurate rule or fact about ${fact.concept}.`,
        `In the context of ${topics[topicIndex]}, which statement is correct about ${fact.concept}?`,
        `Choose the correct interpretation of ${fact.concept}.`
      ][index % 4],
      options,
      answer: options.indexOf(fact.correct),
      explanation: fact.explanation
    };
  })
);

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function MpiRevisionGenerator({ model }: { model: string }) {
  const [selectedTopics, setSelectedTopics] = useState<number[]>(topics.map((_, i) => i + 1));
  const [kind, setKind] = useState("Mixed");
  const [difficulty, setDifficulty] = useState("Mixed");
  const [count, setCount] = useState("10");
  const [questions, setQuestions] = useState<RevisionQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [startedAt, setStartedAt] = useState(0);

  const fullBank = useMemo(() => [...bank, ...expandedBank], []);
  const available = useMemo(() => fullBank.filter(q => selectedTopics.includes(q.topicId)
    && (kind === "Mixed" || q.kind === kind)
    && (difficulty === "Mixed" || q.difficulty === difficulty)), [fullBank, selectedTopics, kind, difficulty]);

  function generate() {
    const selected = shuffle(available).slice(0, Math.min(Number(count), available.length));
    setQuestions(selected);
    setAnswers({});
    setSubmitted(false);
    setStartedAt(Date.now());
  }

  const score = questions.filter(q => answers[q.id] === q.answer).length;
  const attempted = Object.keys(answers).length;

  function submitRevision() {
    const elapsed = startedAt ? Math.max(0, Math.round((Date.now() - startedAt) / 1000)) : 0;
    questions.forEach(q => {
      const selectedIndex = answers[q.id];
      if (selectedIndex === undefined) return;
      recordMpiAttempt({ id: q.id, topicId: q.topicId, topic: q.topic, concept: q.prompt, prompt: q.prompt, options: q.options, correctIndex: q.answer, selectedIndex, attemptedAt: Date.now(), durationSeconds: Math.round(elapsed / Math.max(1, attempted)), source: "revision" }, selectedIndex === q.answer);
    });
    setSubmitted(true);
  }

  return <div className="simple-section mpi-quiz-page mpi-revision-page">
    <div className="section-heading"><div><p className="simple-kicker">CS F241 · ACTIVE RECALL</p><h2>Revision Generator</h2><p>Quick MCQ practice for formulas, numerical relationships and core theory across the 12 syllabus topics.</p></div><span>{fullBank.length} revision MCQs</span></div>
    {!questions.length && <section className="mpi-quiz-setup">
      <h3>Build a revision set</h3>
      <p>Choose one or more topics. Formula and theory questions can be practised separately or mixed.</p>
      <div className="mpi-quiz-topic-grid">{topics.map((topic, i) => <label className="mpi-quiz-topic" key={topic}>
        <input type="checkbox" checked={selectedTopics.includes(i + 1)} onChange={e => setSelectedTopics(current => e.target.checked ? [...current, i + 1] : current.filter(id => id !== i + 1))}/>
        <span><strong>{topic}</strong><small>{fullBank.filter(q => q.topicId === i + 1).length} questions</small></span>
      </label>)}</div>
      <div className="mpi-revision-controls">
        <label>Question type<select value={kind} onChange={e => setKind(e.target.value)}><option>Mixed</option><option>Formula</option><option>Theory</option></select></label>
        <label>Difficulty<select value={difficulty} onChange={e => setDifficulty(e.target.value)}><option>Mixed</option><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
        <label>Questions<select value={count} onChange={e => setCount(e.target.value)}>{["5","10","15","20"].map(n => <option key={n}>{n}</option>)}</select></label>
      </div>
      <div className="mpi-quiz-format"><strong>Available: {available.length}</strong><span>Instant MCQ feedback after submission</span><span>Score and explanations included</span></div>
      <button className="primary-action" disabled={!selectedTopics.length || !available.length} onClick={generate}>Generate revision set</button>
    </section>}
    {!!questions.length && <section className="mpi-quiz-paper">
      <div className="mpi-quiz-paper-head"><div><p className="simple-kicker">CS F241 · REVISION SET</p><h3>Formula & Theory Check</h3><p>{questions.length} questions · {questions.map(q => q.topic).filter((v,i,a) => a.indexOf(v) === i).join(" · ")}</p></div><div className="mpi-quiz-timer"><small>QUESTIONS ANSWERED</small><strong>{attempted}/{questions.length}</strong></div></div>
      {questions.map((q,i) => <article className="mpi-revision-question" key={q.id}>
        <div className="mpi-quiz-question-head"><strong>Q{i+1}.</strong><span>{q.kind}</span><small>{q.difficulty}</small></div>
        <p>{q.prompt}</p>
        <div className="mpi-revision-options">{q.options.map((option,index) => <label key={option} className={submitted ? index === q.answer ? "correct" : answers[q.id] === index ? "incorrect" : "" : answers[q.id] === index ? "selected" : ""}>
          <input type="radio" name={q.id} value={index} checked={answers[q.id] === index} disabled={submitted} onChange={() => setAnswers(current => ({...current,[q.id]:index}))}/>
          <span>{String.fromCharCode(65+index)}.</span>{option}
        </label>)}</div>
        {submitted && <div className="mpi-revision-explanation"><strong>{answers[q.id] === q.answer ? "Correct" : "Review this one"}</strong><p>{q.explanation}</p><QuestionSolution question={q.prompt + "\nOptions: " + q.options.map((option, index) => String.fromCharCode(65 + index) + ". " + option).join("\n")} expectedAnswer={q.options[q.answer]} explanation={q.explanation} studentAnswer={answers[q.id] === undefined ? "Not answered" : q.options[answers[q.id]]} subject="Microprocessing & Interfacing" model={model} compact /></div>}
      </article>)}
      {!submitted ? <div className="mpi-revision-actions"><button className="primary-action" onClick={submitRevision}>Submit revision</button><button className="secondary-action" onClick={() => {setQuestions([]);setAnswers({});}}>Back to setup</button></div> : <div className="mpi-quiz-submitted"><strong>Score: {score}/{questions.length} ({Math.round(score/questions.length*100)}%)</strong><p>You answered {attempted} of {questions.length} questions. Review the explanations above, then generate another set.</p><button className="primary-action" onClick={() => {setQuestions([]);setAnswers({});setSubmitted(false);}}>Generate another set</button></div>}
    </section>}
  </div>;
}
