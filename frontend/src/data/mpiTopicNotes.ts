export type MpiNoteSection = { heading: string; body: string; keyPoints?: string[]; example?: string; table?: string[][]; flow?: { title: string; caption: string; steps: string[] }; diagram?: { title: string; caption: string; rows: string[][] } }; body: string; keyPoints?: string[]; example?: string; table?: string[][] };
export type MpiTopicNotes = { id: number; title: string; status: "ready" | "planned"; sections: MpiNoteSection[]; sources?: {label:string;url:string;note:string}[] };
export const mpiSyllabusTopics = [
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
  "DMA Controller: Intel 8237"
] as const;
export const mpiTopicNotes: MpiTopicNotes[] = [
  {
    "id": 1,
    "title": "Introduction to Microprocessors and Microcomputers",
    "status": "ready",
    "sections": [
      {
        "heading": "1. What is a microprocessor?",
        "body": "A microprocessor is a programmable, clock-driven digital device that fetches instructions from memory, decodes them and performs arithmetic, logical, data-transfer and control operations. It is the CPU implemented on a single integrated circuit. It does not normally contain the complete memory and peripheral system: those are connected externally to build a microcomputer.",
        "keyPoints": [
          "A microprocessor is the processing unit; a microcomputer is the complete system built around it.",
          "The instruction set defines the operations the processor understands. A program is a sequence of these machine instructions.",
          "The processor interacts with memory and I/O through address, data and control signals."
        ]
      },
      {
        "heading": "2. Microprocessor, microcomputer and microcontroller",
        "body": "A microprocessor is primarily a CPU and relies on external memory and peripherals. A microcomputer combines a microprocessor with memory, input/output interfaces, clock and supporting circuitry. A microcontroller integrates a CPU, memory and peripheral interfaces on one chip for embedded control. The distinction is about system integration, not simply processing speed.",
        "keyPoints": [
          "Microprocessor: CPU-centric component; external system components are usually required.",
          "Microcomputer: complete computer system containing CPU, memory and I/O.",
          "Microcontroller: highly integrated control-oriented device with CPU, memory and peripherals on-chip."
        ],
        "example": "An 8086-based trainer kit is a microprocessor-based system: the 8086 CPU works with external memory and interface devices. A small appliance controller is more commonly built around a microcontroller."
      },
      {
        "heading": "3. Functional blocks of a microcomputer",
        "body": "A useful system-level model contains the processor, memory, input devices, output devices and the buses that connect them. The processor places an address on the address bus, uses control signals to specify an operation, and transfers data on the data bus. Memory stores both instructions and data; I/O interfaces connect external devices to the processor's bus protocol.",
        "keyPoints": [
          "CPU: controls instruction execution and data processing.",
          "Memory: stores program instructions and data; RAM is volatile, ROM/flash is non-volatile.",
          "I/O interface: adapts peripheral signals and timing to the processor bus.",
          "System clock: provides timing reference for synchronous operations."
        ]
      },
      {
        "heading": "4. The three system buses",
        "body": "The address bus identifies the memory location or I/O port involved in an operation. The data bus carries the actual instruction or data value. The control bus carries signals that define and coordinate the operation, such as memory read, memory write, I/O read, I/O write, interrupt and bus-control signals. These are functional groups; on real processors some physical pins are multiplexed.",
        "keyPoints": [
          "Address bus: usually unidirectional from the bus master; n address bits can identify 2ⁿ distinct byte addresses.",
          "Data bus: bidirectional for ordinary reads and writes; its width influences how much data can move per transfer.",
          "Control bus: indicates what kind of transfer is occurring and coordinates timing."
        ],
        "example": "For a processor with a 20-bit byte address, the address space is 2²⁰ bytes = 1,048,576 bytes = 1 MiB. A 16-bit data bus can transfer one 16-bit word in a suitable aligned bus operation."
      },
      {
        "heading": "5. Memory and I/O organisation",
        "body": "Memory is commonly organised as addressable locations. In a byte-addressable system, each address selects one byte; a word occupies consecutive byte addresses. The processor can communicate with peripherals using memory-mapped I/O, where device registers occupy memory addresses, or isolated I/O, where a separate I/O address space and dedicated I/O instructions are used. The 8086 supports both memory and isolated I/O addressing.",
        "keyPoints": [
          "RAM permits read and write operations while powered; ROM/flash retains contents without power.",
          "Byte-addressable memory assigns one unique address to each byte.",
          "Memory-mapped I/O uses normal memory instructions and address space.",
          "Isolated I/O uses a separate port space and instructions such as IN and OUT."
        ]
      },
      {
        "heading": "6. Number systems used in microprocessor work",
        "body": "Binary is the natural representation for digital hardware. Hexadecimal is a compact notation for binary because one hexadecimal digit represents exactly four bits. Decimal is convenient for human quantities, while octal may appear in older material. Always distinguish a number's value from its written representation and state the radix when ambiguity is possible.",
        "keyPoints": [
          "Binary place values are powers of 2; hexadecimal place values are powers of 16.",
          "One hex digit corresponds to a 4-bit nibble; two hex digits correspond to one byte.",
          "For binary-to-hex conversion, group bits from the radix point outward in groups of four and pad with zeros if needed."
        ],
        "example": "(1011 0110)₂ = (B6)₁₆ because 1011₂ = B₁₆ and 0110₂ = 6₁₆. In decimal, B6₁₆ = 11×16 + 6 = 182."
      },
      {
        "heading": "7. Data formats: unsigned, signed and BCD",
        "body": "A bit pattern has no inherent signedness; its interpretation depends on the instruction and data format. For an n-bit unsigned value, the range is 0 through 2ⁿ−1. In two's-complement signed representation, the range is −2ⁿ⁻¹ through 2ⁿ⁻¹−1. Packed BCD stores two decimal digits per byte, with each nibble representing one decimal digit; unpacked BCD stores one decimal digit per byte.",
        "keyPoints": [
          "8-bit unsigned range: 0 to 255; 8-bit signed two's-complement range: −128 to +127.",
          "16-bit unsigned range: 0 to 65,535; 16-bit signed range: −32,768 to +32,767.",
          "BCD digits must be in the range 0000 through 1001; A–F are not valid decimal digits in a BCD nibble.",
          "ASCII represents characters, not numeric values ready for arithmetic without conversion."
        ],
        "example": "The bit pattern FFH is 255 when interpreted as unsigned 8-bit data, but −1 when interpreted as signed 8-bit two's complement."
      },
      {
        "heading": "8. Byte, word, little-endian storage and alignment",
        "body": "The 8086 has a 16-bit data path and uses little-endian byte ordering: the least significant byte of a word is stored at the lower memory address, and the most significant byte at the next address. A word beginning at an even address is aligned to the 8086's even/odd memory-bank organisation; a word beginning at an odd address may require two bus cycles.",
        "keyPoints": [
          "Byte = 8 bits; word = 16 bits on the 8086; doubleword = 32 bits.",
          "Little-endian describes byte order in memory, not the order in which bits are written inside a byte.",
          "Even-addressed word transfers can use both byte banks together; odd-addressed word transfers cross the bank boundary."
        ],
        "example": "If AX = 4A2FH and it is stored at DS:1000H, memory[1000H] = 2FH and memory[1001H] = 4AH."
      },
      {
        "heading": "9. Clock, machine cycle and instruction cycle",
        "body": "The clock provides the timing reference for processor operations. An instruction cycle is the total time needed to fetch and execute an instruction; it may involve multiple bus cycles. A bus cycle is a transaction such as a memory read or write. In the 8086, a basic bus cycle is described using T-states (T1–T4); wait states may be inserted when a device is not ready.",
        "keyPoints": [
          "Clock frequency f gives clock period T = 1/f.",
          "A T-state is one clock period; a bus cycle consists of several T-states and may include wait states.",
          "Instruction execution time depends on instruction, addressing mode, effective-address calculation, bus transfers and wait states.",
          "Do not equate one instruction with one machine cycle."
        ],
        "example": "At 5 MHz, one clock period is 1/5,000,000 s = 0.2 μs = 200 ns. A 4-T-state bus cycle with no wait states takes 0.8 μs."
      },
      {
        "heading": "10. How to approach system-level questions",
        "body": "For a numerical or design question, identify the processor's address width, data width, memory organisation, device address space and timing assumptions before calculating. Keep units explicit. For assembly questions, distinguish the numeric value, register width and memory byte order. For interfacing questions, identify whether the target is memory or an I/O port before selecting the bus control signals.",
        "keyPoints": [
          "Address capacity: 2ⁿ locations for n address bits; convert bytes to KiB/MiB carefully.",
          "Transfer capacity depends on data width, bus-cycle timing, alignment and wait states.",
          "For every hex value, record whether it is an address, data value, port number or control word."
        ]
      },
      {
        "heading": "11. Quick revision table",
        "body": "Use this table as a last-minute distinction check.",
        "table": [
          [
            "Term",
            "Meaning"
          ],
          [
            "Microprocessor",
            "CPU implemented as an integrated circuit"
          ],
          [
            "Microcomputer",
            "Processor plus memory, I/O and supporting system"
          ],
          [
            "Microcontroller",
            "CPU, memory and peripherals integrated for control"
          ],
          [
            "Address bus",
            "Selects a location or port"
          ],
          [
            "Data bus",
            "Carries the transferred value"
          ],
          [
            "Control bus",
            "Specifies and coordinates the operation"
          ],
          [
            "Little endian",
            "Least significant byte at the lowest address"
          ],
          [
            "T-state",
            "One clock period"
          ],
          [
            "Bus cycle",
            "One bus transaction, typically several T-states"
          ]
        ]
      },
      {
        "heading": "12. Exam checklist",
        "body": "Before moving on, make sure you can explain the system blocks without memorising a paragraph, calculate address capacity from bus width, convert between binary/decimal/hexadecimal, distinguish unsigned and two's-complement ranges, decode little-endian memory, and solve clock-period/bus-cycle questions with units.",
        "keyPoints": [
          "Draw and label a basic microcomputer block diagram.",
          "Explain the role and direction of address, data and control buses.",
          "Convert binary ↔ hexadecimal ↔ decimal accurately.",
          "Interpret the same bit pattern as unsigned and signed data.",
          "Explain little-endian word storage with a memory example.",
          "Calculate clock period and elapsed time from T-states and wait states."
        ]
      }
    ],
    "sources": [
      {
        "label": "Barry B. Brey — Pearson, The Intel Microprocessors (8th ed.)",
        "url": "https://www.pearsoned.co.in/prc/book/barry-b-brey-the-intel-microprocessors-80868088-8018680188-80286-80386-80486-pentium-pentium-pro-processor-pentium-ii-pentium-iii-pentium-4-core2-with-64-bit-extensions-8e-8/9788131726228",
        "note": "Primary textbook mapping: Chapter 1; supporting foundations in Chapters 2 and 9. Use the corresponding chapter in your 8th edition."
      },
      {
        "label": "Brey — official table of contents (PDF)",
        "url": "https://www.pearson.de/media/muster/toc/toc_9781292052120.pdf#page=3",
        "note": "Use this to locate the corresponding chapter sections in your edition."
      },
      {
        "label": "Neso Academy — Introduction to Microprocessors",
        "url": "https://www.youtube.com/watch?v=jte2S2iWRMI",
        "note": "Supplementary conceptual introduction. Neso's main microprocessor course is predominantly 8085, so do not transfer 8085-specific registers or instructions into 8086 answers."
      },
      {
        "label": "Neso Academy — Microprocessors & Microcontrollers course",
        "url": "https://www.nesoacademy.org/ec/07-microprocessors-and-microcontrollersDownload",
        "note": "Use selectively for general foundations and related concepts; check processor-specific details against Brey and the CS F241 syllabus."
      }
    ]
  },
  {
    "id": 2,
    "title": "Architecture of 8086",
    "status": "ready",
    "sections": [
      {
        "heading": "1. Internal organisation: BIU and EU",
        "body": "The 8086 is internally divided into the Bus Interface Unit (BIU) and Execution Unit (EU). The BIU performs bus operations: instruction fetching, memory and I/O reads/writes, segment:offset address formation, and instruction-queue management. The EU takes instruction bytes from the queue, decodes them, executes operations, and updates flags. This separation allows fetch and execution to overlap when the queue can be kept supplied.",
        "keyPoints": [
          "BIU: segment registers CS, DS, SS, ES; IP; 6-byte FIFO queue; address-generation circuitry and bus control.",
          "EU: general-purpose registers, pointer/index registers, ALU, instruction decoder/control and FLAGS.",
          "The queue is six bytes on the 8086; do not confuse it with the 8088's four-byte queue."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "BIU fetches instruction bytes",
            "FIFO queue",
            "EU decodes",
            "ALU/register operation",
            "result/flags updated."
          ]
        },
        "diagram": {
          "title": "8086 internal organisation",
          "caption": "Instruction fetch and execution overlap through the six-byte queue.",
          "rows": [
            [
              "BUS INTERFACE UNIT (BIU)",
              "Segment registers · CS / DS / SS / ES",
              "IP + 20-bit address generation",
              "6-byte instruction FIFO"
            ],
            [
              "EXECUTION UNIT (EU)",
              "Instruction decoder + control",
              "ALU + general registers",
              "FLAGS + execution"
            ],
            [
              "SYSTEM BUS",
              "Memory and I/O transfers",
              "Address · data · control"
            ]
          ]
        }
      },
      {
        "heading": "2. Register organisation",
        "body": "The 8086 has four general-purpose 16-bit registers AX, BX, CX and DX. Each can be accessed as two 8-bit halves: AH/AL, BH/BL, CH/CL and DH/DL. Pointer/index registers SP, BP, SI and DI support stack, based and indexed operations. Segment registers identify logical memory regions; CS works with IP for instruction fetch, SS with SP/BP for stack operations, and DS is the usual data segment. ES is an additional segment often used as the destination segment for string operations.",
        "keyPoints": [
          "AX: accumulator; commonly used by arithmetic, I/O and multiply/divide instructions.",
          "BX: base register; can participate in effective-address calculations.",
          "CX: count register; used by LOOP, REP and shift/rotate counts.",
          "DX: data register; paired with AX in some multiply/divide and I/O operations.",
          "SP points to the top of the stack; BP commonly accesses stack-frame data; SI/DI are source/destination indexes."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Register groups: AX/BX/CX/DX (general purpose) | SP/BP/SI/DI (pointer and index) | CS/DS/SS/ES (segments) | IP + FLAGS."
          ]
        }
      },
      {
        "heading": "3. FLAGS register and condition interpretation",
        "body": "The FLAGS register records status and controls selected processor behaviour. The six commonly examined status flags are CF, PF, AF, ZF, SF and OF. CF indicates carry out/borrow for unsigned arithmetic; OF indicates signed overflow. ZF is set when a result is zero, SF copies the sign bit, PF reflects even parity of the low byte, and AF records carry between bit 3 and bit 4 for BCD-related adjustment. TF, IF and DF are control flags for trap, maskable interrupts and string direction.",
        "keyPoints": [
          "Unsigned comparisons commonly use CF and ZF; signed comparisons use SF and OF together with ZF.",
          "A result can set CF without OF, or OF without CF; they answer different questions.",
          "CLD clears DF so string instructions advance; STD sets DF so they move backward."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "CMP performs a subtraction for flags only",
            "conditional jump tests the relevant flag combination",
            "control transfers or falls through."
          ]
        }
      },
      {
        "heading": "4. Segmented memory and physical address calculation",
        "body": "The 8086 exposes a 20-bit physical address space (1 MiB) while segment registers and offsets are 16 bits. A logical address is written segment:offset. The physical address is computed as segment × 10H + offset (equivalently, segment shifted left four bits plus offset). Segment bases therefore begin on 16-byte boundaries, and different segment:offset pairs can refer to the same physical byte. A segment can address a 64 KiB offset range; the physical address calculation wraps according to the 20-bit bus address space on the original 8086.",
        "keyPoints": [
          "Physical address = (segment × 16) + offset.",
          "Example: 1234H:0020H → 12340H + 0020H = 12360H.",
          "CS:IP identifies the next instruction; DS:effective offset commonly identifies data; SS:SP identifies the stack top.",
          "Segment overlap is possible: 1000H:0010H and 1001H:0000H both produce 10010H."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Take segment",
            "append one hexadecimal zero",
            "add offset",
            "check the result fits the 20-bit physical address."
          ]
        }
      },
      {
        "heading": "5. Instruction queue, pipelining and bus operation",
        "body": "While the EU executes an instruction, the BIU can fetch subsequent instruction bytes into a six-byte first-in, first-out queue. This fetch/execute overlap is a simple form of pipelining. A control-transfer instruction such as JMP, CALL, RET or an interrupt changes the next instruction address; queued sequential bytes are discarded and fetching resumes from the new CS:IP. Queue availability does not mean every instruction executes in one cycle: memory operands, effective-address calculations and bus wait states affect timing.",
        "keyPoints": [
          "The queue improves throughput by overlapping instruction fetch with execution; it does not make the ALU execute two instructions simultaneously.",
          "A branch can empty the queue because sequentially prefetched bytes are no longer the correct path.",
          "8086 uses a 6-byte queue; 8088 uses a 4-byte queue and an 8-bit external data bus."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "BIU fetches ahead while EU executes",
            "queue supplies next opcode bytes",
            "branch changes IP",
            "flush stale queue",
            "refill from target."
          ]
        }
      }
    ],
    "sources": [
      {
        "label": "Barry B. Brey — The Intel Microprocessors, 8th ed. (Pearson)",
        "url": "https://www.pearsoned.co.in/prc/book/barry-b-brey-the-intel-microprocessors-80868088-8018680188-80286-80386-80486-pentium-pentium-pro-processor-pentium-ii-pentium-iii-pentium-4-core2-with-64-bit-extensions-8e--8/9788131726228",
        "note": "Primary textbook mapping: Chapter 2 (architecture and addressing); Chapter 9 (8086/8088 hardware); Chapter 15 (bus interface). Use the corresponding chapter in your 8th edition."
      },
      {
        "label": "Brey — official table of contents",
        "url": "https://www.pearson.de/media/muster/toc/toc_9781292052120.pdf#page=3",
        "note": "Chapter map for the 8th edition."
      },
      {
        "label": "Intel 8086 Family User's Manual",
        "url": "https://bitsavers.org/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf",
        "note": "Primary technical reference for 8086 bus, instruction and hardware behaviour."
      },
      {
        "label": "Neso Academy — Microprocessors & Microcontrollers",
        "url": "https://www.nesoacademy.org/ec/07-microprocessors-and-microcontrollersDownload",
        "note": "Supplementary explanations for shared microprocessor concepts. The course is predominantly 8085-focused; use Brey/Intel for 8086-specific registers, instructions and timing."
      }
    ]
  },
  {
    "id": 3,
    "title": "Assembly Language Programming: Part I",
    "status": "ready",
    "sections": [
      {
        "heading": "1. Machine language, assembly language and assembler workflow",
        "body": "Machine language is the binary encoding executed by the processor. Assembly language gives symbolic names to operations, registers, constants and labels. An assembler translates source statements into machine-code bytes and resolves symbols/addresses. A typical workflow is edit source, assemble, inspect diagnostics/listing, link if required by the environment, load, execute, and debug. In an 8086 trainer/EMU8086 context, the exact directives and run procedure depend on the assembler/simulator.",
        "keyPoints": [
          "Mnemonic names an operation; operands identify registers, memory locations or constants.",
          "A label names an instruction or data location; a comment documents intent but generates no instruction.",
          "Assembler directives guide translation/layout and are not themselves CPU instructions."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Write source",
            "assemble",
            "inspect errors/listing",
            "load program",
            "execute/trace",
            "verify registers, flags and memory."
          ]
        }
      },
      {
        "heading": "2. Instruction format and operand sizes",
        "body": "An instruction contains an operation code and may contain operand/addressing information. The assembler determines instruction encoding from mnemonic, operand types, size and addressing mode. The 8086 is a 16-bit processor but supports byte and word operations. Many instructions infer size from registers; a memory operand may require an explicit BYTE PTR or WORD PTR when size cannot otherwise be determined. Immediate data is encoded in the instruction and is not a memory address.",
        "keyPoints": [
          "Do not mix byte and word operands in one operation unless the instruction explicitly supports the combination.",
          "MOV destination, source does not permit memory-to-memory transfer in a single ordinary MOV.",
          "An immediate constant cannot be used as a destination.",
          "The 8086 has no general-purpose 32-bit register; 32-bit values require register pairs or memory handling."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Read operands",
            "identify byte/word size",
            "check legal source/destination combination",
            "determine addressing mode",
            "assemble."
          ]
        }
      },
      {
        "heading": "3. Addressing modes and effective address",
        "body": "An addressing mode specifies how an instruction obtains an operand. Immediate mode embeds a constant; register mode names a register; direct memory mode gives a displacement; register-indirect uses BX, BP, SI or DI; based/indexed combinations add a displacement and/or base/index register. The effective address is the offset within a segment. By default, BP-based memory operands use SS; most other common data addressing forms use DS unless a segment override applies.",
        "keyPoints": [
          "Direct: MOV AL,[1234H] reads the byte at DS:1234H.",
          "Register indirect: MOV AX,[BX] uses DS:BX; MOV AX,[BP] defaults to SS:BP.",
          "Based/indexed: [BX+SI], [BP+DI], [SI+disp], etc. Only legal 8086 combinations should be used.",
          "Immediate: MOV AX,1234H loads the literal value 1234H, not memory at address 1234H."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Effective address = base register + index register + displacement (only a legal 8086 combination); then segment base + effective address gives physical address."
          ]
        }
      },
      {
        "heading": "4. MOV and data-transfer rules",
        "body": "MOV copies a byte or word from source to destination without changing arithmetic flags. The source and destination sizes must match. Register-to-register, immediate-to-register, register-to-memory, memory-to-register and segment-register transfers have specific restrictions. A direct memory-to-memory MOV is not supported; use a register as an intermediate. MOV does not perform arithmetic and does not change the source.",
        "keyPoints": [
          "MOV CS,reg/mem is not a valid way to change code segment; control transfers change CS:IP together.",
          "MOV immediate to segment register is not directly supported on 8086; load through a general register.",
          "A memory operand's size may need an explicit qualifier.",
          "LEA loads an effective offset, not the contents stored at that address."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Memory-to-memory copy: source memory",
            "general register",
            "destination memory."
          ]
        }
      },
      {
        "heading": "5. Arithmetic foundations and flag-aware coding",
        "body": "ADD and SUB perform binary addition/subtraction. INC and DEC change an operand by one but preserve CF on 8086. CMP computes destination minus source only for flags and does not store the result. AND, OR, XOR and NOT perform bitwise logic; TEST computes an AND for flags without storing the result. Choose CF for unsigned carry/borrow and OF for signed overflow reasoning.",
        "keyPoints": [
          "ADD/SUB update arithmetic status flags; MOV does not.",
          "CMP is the normal basis for relational decisions; follow it with a condition appropriate to signed or unsigned values.",
          "XOR reg,reg is a common way to clear a register, but it changes flags; MOV reg,0 has different flag effects.",
          "Check operand width before interpreting carry or sign."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Load operands",
            "perform arithmetic/logical operation",
            "inspect flags",
            "branch/store result",
            "test boundary cases."
          ]
        }
      }
    ],
    "sources": [
      {
        "label": "Barry B. Brey — The Intel Microprocessors, 8th ed. (Pearson)",
        "url": "https://www.pearsoned.co.in/prc/book/barry-b-brey-the-intel-microprocessors-80868088-8018680188-80286-80386-80486-pentium-pentium-pro-processor-pentium-ii-pentium-iii-pentium-4-core2-with-64-bit-extensions-8e--8/9788131726228",
        "note": "Primary textbook mapping: Chapters 3–5 (addressing modes, data movement, arithmetic and logic). Use the corresponding chapter in your 8th edition."
      },
      {
        "label": "Brey — official table of contents",
        "url": "https://www.pearson.de/media/muster/toc/toc_9781292052120.pdf#page=3",
        "note": "Chapter map for the 8th edition."
      },
      {
        "label": "Intel 8086 Family User's Manual",
        "url": "https://bitsavers.org/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf",
        "note": "Primary technical reference for 8086 bus, instruction and hardware behaviour."
      },
      {
        "label": "Neso Academy — Microprocessors & Microcontrollers",
        "url": "https://www.nesoacademy.org/ec/07-microprocessors-and-microcontrollersDownload",
        "note": "Supplementary explanations for shared microprocessor concepts. The course is predominantly 8085-focused; use Brey/Intel for 8086-specific registers, instructions and timing."
      }
    ]
  },
  {
    "id": 4,
    "title": "Assembly Language Programming: Part II",
    "status": "ready",
    "sections": [
      {
        "heading": "1. Multiplication and division",
        "body": "On 8086, MUL performs unsigned multiplication and IMUL performs signed multiplication. For an 8-bit operand, AL is multiplied by the source and the 16-bit result is returned in AX. For a 16-bit operand, AX is multiplied by the source and the 32-bit result is returned in DX:AX. DIV and IDIV use implicit dividend registers and return quotient/remainder in AL/AH or AX/DX for byte/word divisors. The quotient must fit the destination; division by zero or quotient overflow causes a divide error.",
        "keyPoints": [
          "MUL r/m8: AX ← AL × operand; MUL r/m16: DX:AX ← AX × operand.",
          "DIV r/m8: AL = quotient, AH = remainder; DIV r/m16: AX = quotient, DX = remainder.",
          "Prepare the full dividend before DIV; for unsigned word division, DX:AX is the dividend.",
          "CBW sign-extends AL into AX; CWD sign-extends AX into DX:AX for signed division."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Prepare dividend",
            "execute DIV/IDIV",
            "read quotient and remainder from implicit registers",
            "check divisor and quotient range."
          ]
        }
      },
      {
        "heading": "2. Shifts and rotates",
        "body": "SHL/SAL shift bits left and insert zero at the right; SHR shifts right and inserts zero at the left; SAR shifts right while replicating the sign bit. ROL/ROR rotate bits within the operand; RCL/RCR rotate through CF. For unsigned values, a one-bit logical left shift corresponds to multiplication by two when no significant bit is lost; right shift corresponds to division by two rounded down. Signed arithmetic needs care and overflow/range must be checked.",
        "keyPoints": [
          "SHL and SAL are synonyms on 8086.",
          "The last bit shifted out is copied to CF; OF has defined behaviour for a one-bit shift and should not be assumed meaningful for every count.",
          "8086 count forms are 1 or CL; immediate multi-bit counts are not an original 8086 encoding.",
          "SAR preserves the sign bit; SHR does not."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Choose operation",
            "set count (1 or CL)",
            "shift/rotate",
            "inspect CF/result",
            "repeat or branch."
          ]
        }
      },
      {
        "heading": "3. Conditional branching and loops",
        "body": "A conditional jump tests status flags set by a preceding operation, often CMP or TEST. JE/JZ tests ZF; JNE/JNZ tests not-ZF; JC/JNC test CF. Signed comparisons use conditions such as JL/JG and their inclusive forms; unsigned comparisons use JB/JA and their inclusive forms. LOOP decrements CX and branches while CX is nonzero. The branch condition must match whether the values are signed or unsigned.",
        "keyPoints": [
          "CMP A,B behaves like A−B for flags only.",
          "Unsigned: below/above conditions use CF and ZF; signed: less/greater conditions combine SF and OF, with ZF for equality.",
          "LOOP uses CX implicitly and decrements it before testing.",
          "Avoid relying on flags after an instruction that overwrites them."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Initialise CX",
            "execute loop body",
            "LOOP decrements CX",
            "if CX ≠ 0 branch to label",
            "otherwise continue."
          ]
        }
      },
      {
        "heading": "4. Procedures, CALL/RET and stack",
        "body": "CALL transfers control to a procedure and saves the return address on the stack. NEAR CALL saves IP; FAR CALL saves CS and IP. RET restores the saved return address; RET n additionally adjusts SP to discard stack-passed parameters. PUSH decrements SP by two and stores a word; POP reads a word then increments SP by two. The stack grows toward lower addresses. BP is commonly used to access parameters and local data at stable offsets.",
        "keyPoints": [
          "SS:SP identifies the current top of stack; a PUSH of a word decrements SP by 2 first.",
          "A near procedure returns within the current code segment; a far procedure returns to a saved CS:IP.",
          "PUSH/POP operate on words on the original 8086.",
          "Document who cleans parameters: caller (ADD SP,n) or callee (RET n)."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "CALL",
            "push return address",
            "procedure executes",
            "RET pops return address",
            "execution resumes after CALL."
          ]
        }
      },
      {
        "heading": "5. String instructions and repeat prefixes",
        "body": "String instructions operate on memory locations implicitly addressed by SI and/or DI. MOVSB/MOVSW copy from DS:SI to ES:DI; CMPS compares DS:SI with ES:DI; LODS loads into AL/AX; STOS stores AL/AX at ES:DI; SCAS compares AL/AX with ES:DI. After each operation, SI and/or DI advance or retreat according to DF. CLD selects forward movement; STD selects backward movement. REP repeats CX times; REPE/REPZ and REPNE/REPNZ add ZF-based stopping conditions for compare/scan operations.",
        "keyPoints": [
          "Set DS:SI and ES:DI before MOVS/CMPS; destination is ES:DI.",
          "For a forward byte copy, CLD and MOVSB advance indexes by one; MOVSW advances by two.",
          "For backward copy, point indexes at the last element and use STD; restore DF with CLD when finished if required by surrounding code.",
          "REP uses CX; a zero count performs no iterations."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Initialise SI/DI/CX",
            "set DF direction",
            "execute REP string instruction",
            "hardware updates indexes/count",
            "finish when count/condition ends."
          ]
        }
      }
    ],
    "sources": [
      {
        "label": "Barry B. Brey — The Intel Microprocessors, 8th ed. (Pearson)",
        "url": "https://www.pearsoned.co.in/prc/book/barry-b-brey-the-intel-microprocessors-80868088-8018680188-80286-80386-80486-pentium-pentium-pro-processor-pentium-ii-pentium-iii-pentium-4-core2-with-64-bit-extensions-8e--8/9788131726228",
        "note": "Primary textbook mapping: Chapters 5–6 and 8 (arithmetic/logic, program control and programming). Use the corresponding chapter in your 8th edition."
      },
      {
        "label": "Brey — official table of contents",
        "url": "https://www.pearson.de/media/muster/toc/toc_9781292052120.pdf#page=3",
        "note": "Chapter map for the 8th edition."
      },
      {
        "label": "Intel 8086 Family User's Manual",
        "url": "https://bitsavers.org/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf",
        "note": "Primary technical reference for 8086 bus, instruction and hardware behaviour."
      },
      {
        "label": "Neso Academy — Microprocessors & Microcontrollers",
        "url": "https://www.nesoacademy.org/ec/07-microprocessors-and-microcontrollersDownload",
        "note": "Supplementary explanations for shared microprocessor concepts. The course is predominantly 8085-focused; use Brey/Intel for 8086-specific registers, instructions and timing."
      }
    ]
  },
  {
    "id": 5,
    "title": "Assembly Language Programming: Part III — Examples and Practical Usage",
    "status": "ready",
    "sections": [
      {
        "heading": "1. Program design before coding",
        "body": "Translate a problem statement into inputs, outputs, constraints and a sequence of operations before writing assembly. Decide data width, signedness, memory layout, register allocation, loop bounds and how results will be verified. On a small processor, register planning matters because registers are limited and some instructions use implicit operands. Keep the algorithm separate from the instruction syntax so the logic can be checked independently.",
        "keyPoints": [
          "Write a short pseudocode plan first.",
          "Identify boundary cases: zero length, one element, maximum values, negative values if signed.",
          "Reserve registers for counters, pointers, accumulators and temporary values.",
          "State whether a result is returned in a register or stored in memory."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Problem statement",
            "input/output contract",
            "pseudocode",
            "register/memory plan",
            "assembly",
            "trace",
            "test."
          ]
        }
      },
      {
        "heading": "2. Array traversal, sum, minimum and maximum",
        "body": "An array is a contiguous sequence of elements. A pointer/index register identifies the current element; the loop counter tracks the number of elements. For byte arrays, advance the pointer by one; for word arrays, advance by two. The accumulator must be wide enough for the largest possible sum. For unsigned maximum/minimum, use unsigned conditional jumps; for signed arrays, use signed conditions.",
        "keyPoints": [
          "If n byte values are summed, maximum unsigned sum is 255n; choose enough bits to hold it.",
          "Use SI or DI as a pointer and CX as a count when convenient.",
          "For a zero-length array, avoid reading the first element as an initial maximum/minimum.",
          "Update pointer and count exactly once per iteration."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Initialise pointer/count/accumulator",
            "load current element",
            "update sum or candidate min/max",
            "advance pointer",
            "decrement count",
            "repeat."
          ]
        }
      },
      {
        "heading": "3. Searching and sorting",
        "body": "Linear search examines elements sequentially and stops when the key is found or the array ends. Bubble sort repeatedly compares adjacent elements and swaps out-of-order pairs; after each pass, one extreme element reaches its final position. In-place sorting requires careful register/memory handling because the 8086 cannot compare two memory operands directly with CMP. Use a register temporary for swaps. The number of passes and inner-loop limit should shrink to avoid unnecessary comparisons.",
        "keyPoints": [
          "Linear search worst-case comparisons: n; best case: 1.",
          "Bubble sort worst-case comparisons are Θ(n²); early-exit optimisation can stop when a pass makes no swaps.",
          "For unsigned ascending order, use unsigned branch conditions after CMP.",
          "Trace a small array manually before coding; this catches swapped operands and off-by-one errors."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Search: compare key",
            "found? return index : advance and continue. Bubble: pass through adjacent pairs",
            "swap if out of order",
            "shrink unsorted range",
            "repeat."
          ]
        }
      },
      {
        "heading": "4. Number conversion and BCD-oriented tasks",
        "body": "Binary-to-hex conversion is mainly a representation change; decimal conversion requires repeated division by ten or place-value accumulation. In repeated-division conversion, each remainder is one decimal digit and digits are produced least-significant first, so reverse their order for display. BCD represents decimal digits in nibbles; arithmetic on BCD values may need decimal-adjust instructions such as DAA after addition or DAS after subtraction when used under their documented conditions.",
        "keyPoints": [
          "DAA adjusts AL after addition of packed BCD operands; DAS adjusts AL after subtraction.",
          "Do not treat an arbitrary binary integer as already-encoded BCD.",
          "For repeated division by 10, save each remainder and reverse the digit sequence.",
          "ASCII digit conversion adds 30H to a numeric digit 0–9; it is not the same as BCD encoding."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Integer",
            "divide by 10",
            "save remainder digit",
            "continue with quotient until zero",
            "reverse digits",
            "convert digits to display codes."
          ]
        }
      },
      {
        "heading": "5. Debugging and verification",
        "body": "A correct-looking source program can still fail because of wrong segment setup, operand size, implicit register assumptions, loop bounds, or incorrect signed/unsigned branches. Use single-step execution and inspect registers, flags, memory and stack after key instructions. Test the smallest and largest allowed inputs, zero, equal values, already sorted and reverse-sorted arrays, and arithmetic values near overflow boundaries.",
        "keyPoints": [
          "Check initial DS/ES/SS setup required by the execution environment.",
          "After arithmetic, inspect both result and flags; do not infer flags from the displayed decimal value alone.",
          "For stack bugs, track SP before and after every PUSH, CALL, POP and RET.",
          "For memory bugs, write down physical address and byte order."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Set a breakpoint",
            "execute one instruction at a time",
            "compare actual state with expected state",
            "isolate first divergence",
            "correct and retest."
          ]
        }
      }
    ],
    "sources": [
      {
        "label": "Barry B. Brey — The Intel Microprocessors, 8th ed. (Pearson)",
        "url": "https://www.pearsoned.co.in/prc/book/barry-b-brey-the-intel-microprocessors-80868088-8018680188-80286-80386-80486-pentium-pentium-pro-processor-pentium-ii-pentium-iii-pentium-4-core2-with-64-bit-extensions-8e--8/9788131726228",
        "note": "Primary textbook mapping: Chapter 8 (programming examples), supported by Chapters 3–6. Use the corresponding chapter in your 8th edition."
      },
      {
        "label": "Brey — official table of contents",
        "url": "https://www.pearson.de/media/muster/toc/toc_9781292052120.pdf#page=3",
        "note": "Chapter map for the 8th edition."
      },
      {
        "label": "Intel 8086 Family User's Manual",
        "url": "https://bitsavers.org/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf",
        "note": "Primary technical reference for 8086 bus, instruction and hardware behaviour."
      },
      {
        "label": "Neso Academy — Microprocessors & Microcontrollers",
        "url": "https://www.nesoacademy.org/ec/07-microprocessors-and-microcontrollersDownload",
        "note": "Supplementary explanations for shared microprocessor concepts. The course is predominantly 8085-focused; use Brey/Intel for 8086-specific registers, instructions and timing."
      }
    ]
  },
  {
    "id": 6,
    "title": "Memory Interface",
    "status": "ready",
    "sections": [
      {
        "heading": "1. Address-space and memory-device requirements",
        "body": "The 8086 has a 20-bit address bus and can address 1 MiB of byte-addressable physical memory. A memory subsystem combines RAM and ROM/EPROM devices, address decoding, data buffering and control logic. Device selection must be mutually exclusive for each address range; otherwise two devices may drive the data bus simultaneously. Memory design questions begin by converting capacity into address lines and mapping each device into a non-overlapping range.",
        "keyPoints": [
          "2^20 byte addresses = 1 MiB physical address space.",
          "A 64 KiB device needs 16 address inputs; a 16 KiB device needs 14.",
          "Address lines select locations within a chip; higher-order lines commonly participate in chip-select decoding.",
          "Memory read/write control must match the processor's bus timing and active signal polarity."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Specify total address range",
            "choose chip capacities",
            "allocate non-overlapping blocks",
            "derive chip-select equations",
            "connect data/control lines."
          ]
        },
        "diagram": {
          "title": "8086 even/odd memory banks",
          "caption": "A0 and BHE̅ select byte lanes on the 16-bit data bus.",
          "rows": [
            [
              "EVEN / LOW BANK",
              "D7–D0",
              "Even byte addresses"
            ],
            [
              "ODD / HIGH BANK",
              "D15–D8",
              "Odd byte addresses"
            ],
            [
              "SELECTION",
              "A0 = 0 enables low lane",
              "BHE̅ active enables high lane",
              "Aligned even word: both lanes"
            ]
          ]
        }
      },
      {
        "heading": "2. Even and odd memory banks",
        "body": "The 8086 has a 16-bit data bus but memory is byte-addressable. The memory system is organised as an even (low) bank connected to D7–D0 and an odd (high) bank connected to D15–D8. A0 and BHE̅ select which byte lane(s) participate. An even-addressed byte uses the low bank; an odd-addressed byte uses the high bank. An aligned word at an even address can use both banks in one bus cycle; a word at an odd address spans two banks/cycles.",
        "keyPoints": [
          "A0=0 selects the low/even byte lane; BHE̅ active selects the high/odd lane.",
          "Even byte: low bank only. Odd byte: high bank only.",
          "Even-addressed word: both banks in one bus cycle.",
          "Odd-addressed word: two bus cycles because its bytes occupy different bank positions."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Decode address parity and requested size",
            "generate A0/BHE̅ lane enables",
            "select low/high/both banks",
            "transfer byte(s)."
          ]
        }
      },
      {
        "heading": "3. Address decoding and memory mapping",
        "body": "Address decoding converts high-order address bits into chip-select signals. A full decoder distinguishes every required address combination; partial decoding uses fewer bits and can create address aliases (mirrored locations). To design a map, identify the start/end address for each device, determine the block size and ensure alignment. For a power-of-two block, the low address bits select within the device while the higher bits identify the block.",
        "keyPoints": [
          "Block size = 2^k bytes → k address bits address locations inside the device.",
          "For a 16 KiB block, A0–A13 select internal bytes; higher bits help select the block.",
          "Use a range table before drawing decoder logic.",
          "Check boundary addresses and unused address combinations."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Address lines",
            "decoder",
            "one chip-select active",
            "selected memory device responds to RD̅/WR̅."
          ]
        }
      },
      {
        "heading": "4. 8086 bus signals and read/write cycles",
        "body": "In minimum mode, the 8086 itself generates bus control signals; in maximum mode, external bus-control logic derives commands from status outputs. AD0–AD15 are multiplexed address/data lines: address is present during T1 and data during later states. ALE allows an external latch to capture the address. Memory read/write commands, data direction and transceiver enables must be coordinated. A basic bus cycle is described as T1–T4, with optional wait states when READY indicates the device needs more time.",
        "keyPoints": [
          "Multiplexing saves pins but requires external latches to hold the address after T1.",
          "ALE is the address-latch enable pulse.",
          "READY can insert wait states; do not assume every device responds in the minimum cycle.",
          "Use active-low notation carefully: RD̅ and WR̅ are asserted low."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "T1: address + ALE latch",
            "T2: bus direction/control setup",
            "T3: data transfer",
            "T4: end cycle; wait states may extend transfer."
          ]
        }
      },
      {
        "heading": "5. Memory interface design checklist",
        "body": "A complete memory interface answer should show the address map, chip capacities, address-line connections, decoder/chip-select logic, data-bus connections, bank selection, and read/write control. Explain how byte and word accesses select banks. If a timing diagram is requested, label T-states and indicate when address, data and control signals are valid. State any assumptions about memory speed and wait states.",
        "keyPoints": [
          "Check that total mapped memory does not exceed the processor address space.",
          "Do not connect two memory outputs to the same bus at the same time.",
          "Show A0 and BHE̅ bank logic for 8086 byte/word selection.",
          "Include latches for multiplexed address lines."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Memory map",
            "decoder",
            "bank select",
            "latch address",
            "enable read/write",
            "verify bus timing."
          ]
        }
      }
    ],
    "sources": [
      {
        "label": "Barry B. Brey — The Intel Microprocessors, 8th ed. (Pearson)",
        "url": "https://www.pearsoned.co.in/prc/book/barry-b-brey-the-intel-microprocessors-80868088-8018680188-80286-80386-80486-pentium-pentium-pro-processor-pentium-ii-pentium-iii-pentium-4-core2-with-64-bit-extensions-8e--8/9788131726228",
        "note": "Primary textbook mapping: Chapters 9–10 and 15 (8086 hardware, memory interface and bus interface). Use the corresponding chapter in your 8th edition."
      },
      {
        "label": "Brey — official table of contents",
        "url": "https://www.pearson.de/media/muster/toc/toc_9781292052120.pdf#page=3",
        "note": "Chapter map for the 8th edition."
      },
      {
        "label": "Intel 8086 Family User's Manual",
        "url": "https://bitsavers.org/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf",
        "note": "Primary technical reference for 8086 bus, instruction and hardware behaviour."
      },
      {
        "label": "Neso Academy — Microprocessors & Microcontrollers",
        "url": "https://www.nesoacademy.org/ec/07-microprocessors-and-microcontrollersDownload",
        "note": "Supplementary explanations for shared microprocessor concepts. The course is predominantly 8085-focused; use Brey/Intel for 8086-specific registers, instructions and timing."
      }
    ]
  },
  {
    "id": 7,
    "title": "I/O Interface",
    "status": "ready",
    "sections": [
      {
        "heading": "1. Why an I/O interface is needed",
        "body": "Peripheral devices differ in voltage levels, timing, data width and operating speed. An I/O interface provides data, status and control registers and adapts the processor bus to the peripheral. It may buffer data, synchronise handshakes, decode addresses and generate device-control signals. The processor communicates with the interface rather than directly assuming every peripheral behaves like memory.",
        "keyPoints": [
          "Data register holds data exchanged with the peripheral.",
          "Status register reports ready, busy, error or completion conditions.",
          "Control register configures operation or starts a transfer.",
          "Handshaking coordinates devices that operate at different speeds."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "CPU issues I/O command",
            "interface checks/sets status",
            "data transferred",
            "peripheral operation completes",
            "status updated."
          ]
        }
      },
      {
        "heading": "2. Isolated I/O and memory-mapped I/O",
        "body": "In isolated (I/O-mapped) I/O, devices occupy a separate port address space and are accessed using IN and OUT. In memory-mapped I/O, device registers are assigned memory addresses and are accessed using ordinary memory instructions. The 8086 supports a 64 KiB I/O port address space, although many common interfaces decode fewer address bits. The choice affects address decoding, instruction set usage and memory address allocation.",
        "keyPoints": [
          "IN transfers from an I/O port to AL/AX; OUT transfers AL/AX to a port.",
          "Immediate port addressing encodes an 8-bit port number; DX addressing supports a 16-bit port number.",
          "Memory-mapped I/O uses memory address space and ordinary memory access instructions.",
          "Do not use MOV as though an isolated I/O port were a memory operand."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Identify device addressing model",
            "decode port or memory address",
            "issue IN/OUT or memory read/write",
            "process data/status."
          ]
        }
      },
      {
        "heading": "3. 8086 I/O bus signals and port decoding",
        "body": "I/O transfers use the processor's bus interface with I/O-specific command signals. Address decoding selects the intended interface register; read/write strobes determine transfer direction. Because AD lines are multiplexed, address latches preserve the port address after T1. Design must ensure that only the selected device drives the data bus during an input operation and that output data is captured at the correct time.",
        "keyPoints": [
          "Differentiate I/O read/write from memory read/write control signals.",
          "Use a latch for multiplexed address bits if the decode needs them after T1.",
          "Check whether the interface decodes all port address bits or only a subset; partial decoding can create aliases.",
          "Status/data/control registers may occupy separate port addresses."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Port address on bus",
            "latch/decode",
            "I/O read or write strobe",
            "selected register transfers data."
          ]
        }
      },
      {
        "heading": "4. Handshaking and asynchronous peripherals",
        "body": "A handshake uses request/acknowledge or strobe/ready signals so a fast processor and slower peripheral do not assume identical timing. In a simple input handshake, the peripheral indicates data-ready; the CPU reads the data and acknowledges or clears the condition. In output, the CPU presents data and waits for the peripheral to accept it. Polling repeatedly checks status; interrupt-driven I/O lets the device request service; DMA moves blocks with less CPU involvement.",
        "keyPoints": [
          "Polling is simple but can waste CPU time while waiting.",
          "Interrupt-driven I/O is event-oriented but needs an ISR and interrupt management.",
          "Handshaking prevents lost or prematurely sampled data when timing is variable.",
          "The exact signal names and polarity depend on the interface device."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Peripheral asserts READY",
            "CPU/interface detects it",
            "data read/written",
            "acknowledge",
            "peripheral prepares next transfer."
          ]
        }
      },
      {
        "heading": "5. Programmed I/O workflow",
        "body": "A programmed I/O routine typically selects a port, checks status, transfers data when ready and repeats for the required count. The routine must know whether status bits are active-high or active-low and which bits are meaningful. A timeout may be needed so a missing peripheral does not cause an infinite wait. For 8255-based lab tasks, identify the configured port and control word before interpreting IN/OUT operations.",
        "keyPoints": [
          "Separate status polling from data transfer in the algorithm.",
          "Mask unrelated status bits before testing a particular bit.",
          "Use a bounded wait or documented assumption about device readiness.",
          "Keep the device's electrical/timing requirements separate from the CPU instruction sequence."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Configure interface",
            "poll ready bit",
            "ready? transfer : continue waiting/timeout",
            "update count",
            "finish."
          ]
        }
      }
    ],
    "sources": [
      {
        "label": "Barry B. Brey — The Intel Microprocessors, 8th ed. (Pearson)",
        "url": "https://www.pearsoned.co.in/prc/book/barry-b-brey-the-intel-microprocessors-80868088-8018680188-80286-80386-80486-pentium-pentium-pro-processor-pentium-ii-pentium-iii-pentium-4-core2-with-64-bit-extensions-8e--8/9788131726228",
        "note": "Primary textbook mapping: Chapter 11 (basic I/O interface), with supporting bus material in Chapter 15. Use the corresponding chapter in your 8th edition."
      },
      {
        "label": "Brey — official table of contents",
        "url": "https://www.pearson.de/media/muster/toc/toc_9781292052120.pdf#page=3",
        "note": "Chapter map for the 8th edition."
      },
      {
        "label": "Intel 8086 Family User's Manual",
        "url": "https://bitsavers.org/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf",
        "note": "Primary technical reference for 8086 bus, instruction and hardware behaviour."
      },
      {
        "label": "Neso Academy — Microprocessors & Microcontrollers",
        "url": "https://www.nesoacademy.org/ec/07-microprocessors-and-microcontrollersDownload",
        "note": "Supplementary explanations for shared microprocessor concepts. The course is predominantly 8085-focused; use Brey/Intel for 8086-specific registers, instructions and timing."
      }
    ]
  },
  {
    "id": 8,
    "title": "Interrupts",
    "status": "ready",
    "sections": [
      {
        "heading": "1. Interrupt concept and classification",
        "body": "An interrupt temporarily suspends the current program so the processor can service an event, then resumes the interrupted program. The 8086 supports hardware interrupts (INTR and NMI) and software interrupts generated by INT instructions; internal exceptions such as divide error also invoke interrupt handling. Interrupts are identified by an 8-bit type number and use a vector table to locate the service routine.",
        "keyPoints": [
          "INTR is maskable through IF; NMI is non-maskable and uses type 2.",
          "INT n invokes software interrupt type n; INT 3 is the breakpoint interrupt form.",
          "Divide error is type 0; single-step trap uses type 1.",
          "Interrupt handling must preserve any registers the ISR modifies and the program expects to retain."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Event/request",
            "processor recognises interrupt at a permitted boundary",
            "saves return state",
            "obtains vector",
            "executes ISR",
            "IRET."
          ]
        }
      },
      {
        "heading": "2. Interrupt Vector Table (IVT)",
        "body": "The 8086 IVT occupies the first 1 KiB of memory, from physical address 00000H through 003FFH. It contains 256 four-byte entries. Each entry stores the offset (IP) followed by the segment (CS) of the corresponding interrupt service routine. For type n, the vector entry begins at physical address 4n. Correct vector installation requires writing both offset and segment in the correct order and ensuring the handler resides at a valid address.",
        "keyPoints": [
          "Vector address = 4 × interrupt type.",
          "Each vector contains 16-bit IP followed by 16-bit CS.",
          "Type 0 entry begins at 0000:0000; type 2 entry begins at 0000:0008.",
          "Do not confuse interrupt type number with the handler's physical address."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Type n",
            "calculate 4n",
            "read IP at vector base and CS at base+2",
            "transfer control to CS:IP."
          ]
        }
      },
      {
        "heading": "3. Interrupt response and saved state",
        "body": "When an interrupt is accepted, the 8086 saves FLAGS, CS and IP on the stack as part of the interrupt sequence, clears the interrupt-enable and trap flags as appropriate, and loads the new CS:IP from the vector table. The exact bus sequence is hardware-specific, but the essential software model is a saved return context followed by an ISR. IRET restores IP, CS and FLAGS so execution can continue with the prior context.",
        "keyPoints": [
          "The stack must be valid before interrupts are enabled.",
          "IRET is not interchangeable with RET: it restores FLAGS as well as CS:IP.",
          "An ISR should preserve registers it changes unless the calling convention explicitly permits clobbering.",
          "Keep the ISR short; defer lengthy work to the main program when possible."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Push FLAGS",
            "push CS",
            "push IP",
            "load vector CS:IP",
            "execute handler",
            "IRET restores IP, CS, FLAGS."
          ]
        }
      },
      {
        "heading": "4. Masking, priority and interrupt control",
        "body": "IF controls acceptance of maskable INTR requests; CLI clears IF and STI sets IF. NMI is not disabled by IF. Hardware priority and interrupt-controller behaviour depend on the system design. A peripheral interrupt controller such as the 8259A can collect multiple requests, prioritise them and provide an interrupt vector/type during acknowledge. Nested interrupts require deliberate saving, priority and re-entrancy design.",
        "keyPoints": [
          "CLI/STI affect maskable interrupts, not NMI.",
          "NMI is intended for events that must not be masked by IF.",
          "Do not enable nested interrupts casually inside an ISR; shared state and stack use must be safe.",
          "8259A PIC is covered with programmable peripheral devices; distinguish CPU interrupt logic from PIC functions."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Request lines",
            "priority/mask logic",
            "CPU INTR",
            "interrupt acknowledge",
            "vector/type",
            "ISR."
          ]
        }
      },
      {
        "heading": "5. Writing and debugging an ISR",
        "body": "An ISR should save registers it uses, perform the minimum required service, clear or acknowledge the device request as required, restore registers and return with IRET. If the interrupt source remains asserted, the CPU may immediately re-enter the handler. Shared variables need careful coordination between foreground code and ISR. Install vectors only after the handler is ready, and restore original vectors when the program exits if the environment requires it.",
        "keyPoints": [
          "Acknowledge/clear the source at the correct point to avoid repeated requests.",
          "Use IRET for interrupt return.",
          "Preserve modified registers and maintain stack balance.",
          "Test normal execution, repeated interrupts and interrupt arrival during foreground work."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Save context",
            "service device/event",
            "acknowledge source",
            "restore context",
            "IRET."
          ]
        }
      }
    ],
    "sources": [
      {
        "label": "Barry B. Brey — The Intel Microprocessors, 8th ed. (Pearson)",
        "url": "https://www.pearsoned.co.in/prc/book/barry-b-brey-the-intel-microprocessors-80868088-8018680188-80286-80386-80486-pentium-pentium-pro-processor-pentium-ii-pentium-iii-pentium-4-core2-with-64-bit-extensions-8e--8/9788131726228",
        "note": "Primary textbook mapping: Chapter 12 (interrupts), with CPU architecture context from Chapter 2. Use the corresponding chapter in your 8th edition."
      },
      {
        "label": "Brey — official table of contents",
        "url": "https://www.pearson.de/media/muster/toc/toc_9781292052120.pdf#page=3",
        "note": "Chapter map for the 8th edition."
      },
      {
        "label": "Intel 8086 Family User's Manual",
        "url": "https://bitsavers.org/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf",
        "note": "Primary technical reference for 8086 bus, instruction and hardware behaviour."
      },
      {
        "label": "Neso Academy — Microprocessors & Microcontrollers",
        "url": "https://www.nesoacademy.org/ec/07-microprocessors-and-microcontrollersDownload",
        "note": "Supplementary explanations for shared microprocessor concepts. The course is predominantly 8085-focused; use Brey/Intel for 8086-specific registers, instructions and timing."
      }
    ]
  },
  {
    "id": 9,
    "title": "Programmable Peripheral Devices: 8255, 8254, 8259, ADCs and DACs",
    "status": "ready",
    "sections": [
      {
        "heading": "1. 8255 Programmable Peripheral Interface overview",
        "body": "The Intel 8255 provides 24 programmable I/O lines arranged as Port A, Port B and Port C. Port C is split into upper and lower four-bit groups. Group A controls Port A and upper Port C; Group B controls Port B and lower Port C. It supports Mode 0 simple I/O, Mode 1 strobed/handshake I/O, and Mode 2 bidirectional bus operation for Port A. The control word selects mode and input/output direction.",
        "keyPoints": [
          "Mode 0: basic input/output without handshaking.",
          "Mode 1: strobed I/O with handshake/status signals using Port C lines.",
          "Mode 2: bidirectional bus mode for Port A; uses handshake lines.",
          "BSR mode sets or resets an individual Port C bit."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "CPU data bus ↔ 8255 data bus buffer; control logic selects Port A/B/C or control register; ports connect to peripherals."
          ]
        },
        "diagram": {
          "title": "8255 programmable I/O structure",
          "caption": "Port C is split between the two control groups; modes determine handshake use.",
          "rows": [
            [
              "GROUP A",
              "Port A (8 bits)",
              "Port C upper (4 bits)",
              "Mode 0 / 1 / 2"
            ],
            [
              "GROUP B",
              "Port B (8 bits)",
              "Port C lower (4 bits)",
              "Mode 0 / 1"
            ],
            [
              "CPU INTERFACE",
              "Data bus buffer",
              "Read/write control",
              "Control-word register"
            ]
          ]
        }
      },
      {
        "heading": "2. 8255 control-word programming",
        "body": "In I/O mode, the control word's D7 is 1. D6–D5 select Group A mode; D4 selects Port A direction; D3 selects upper Port C direction; D2 selects Group B mode; D1 selects Port B direction; D0 selects lower Port C direction. A direction bit of 1 means input and 0 means output. In BSR mode, D7 is 0 and the selected Port C bit is set/reset. Decode every bit before converting a binary control word to hexadecimal.",
        "keyPoints": [
          "Common all-output Mode 0 control word: 10000000₂ = 80H.",
          "A control word is configuration, not an output pattern.",
          "For a stepper motor or seven-segment task, verify the port wiring and active-high/active-low driver before choosing output patterns.",
          "BSR affects one Port C bit and is distinct from I/O mode configuration."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Choose mode",
            "choose input/output directions",
            "write D7=1 control word",
            "write data to selected port",
            "observe peripheral."
          ]
        }
      },
      {
        "heading": "3. 8254 programmable interval timer",
        "body": "The 8254 contains three independent 16-bit counters, each with a clock input, gate input and output. Software programs a counter using a control word that selects counter, read/write format, operating mode and binary/BCD counting. Common modes include interrupt on terminal count, hardware retriggerable one-shot, rate generator, square-wave generator, software-triggered strobe and hardware-triggered strobe. Counter loading and latching rules matter when reading or changing a live count.",
        "keyPoints": [
          "Counter channels are numbered 0, 1 and 2.",
          "A mode is selected by the control word; do not confuse mode number with count value.",
          "The input clock determines timing; the count determines the interval according to the selected mode.",
          "For a simple rate generator, output frequency is related to input clock divided by count, subject to the device's mode/timing details."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Select counter",
            "write control word",
            "load count bytes",
            "apply clock/gate",
            "output waveform or terminal-count event."
          ]
        }
      },
      {
        "heading": "4. 8259A programmable interrupt controller",
        "body": "The 8259A manages multiple interrupt request inputs, resolves priority, masks requests and communicates an interrupt type/vector to the CPU during interrupt acknowledge. Its major registers include the Interrupt Request Register (IRR), In-Service Register (ISR) and Interrupt Mask Register (IMR). Initialisation Command Words configure the controller; Operation Command Words control runtime behaviour. Cascading allows additional request inputs through master/slave arrangements.",
        "keyPoints": [
          "IRR records pending requests; ISR records the request currently being serviced; IMR masks selected inputs.",
          "Priority resolution determines which unmasked request is presented.",
          "End-of-interrupt (EOI) signalling tells the PIC that service is complete when required by the selected mode.",
          "The PIC manages external requests; the 8086 still performs the interrupt response and executes the ISR."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Peripheral IRQ",
            "IRR",
            "mask/priority resolver",
            "INTR to CPU",
            "acknowledge/vector",
            "ISR",
            "EOI."
          ]
        }
      },
      {
        "heading": "5. ADC and DAC interfacing",
        "body": "An ADC converts an analogue input voltage into a digital code; a DAC converts a digital code into an analogue output. Resolution is determined by the number of bits: an ideal n-bit converter has 2^n quantisation levels. For an input span Vref, one LSB is approximately Vref/2^n under the common unipolar convention. ADC interfaces may require start-conversion, end-of-conversion and data-ready handshaking; DAC interfaces require stable digital input and suitable output settling time.",
        "keyPoints": [
          "More bits provide finer quantisation, not automatically better accuracy; reference, noise and linearity also matter.",
          "ADC sequence: select channel → start conversion → wait for EOC → read digital result.",
          "DAC sequence: write digital code → allow settling → use analogue output.",
          "Check whether the lab uses unipolar/bipolar range and the exact converter's coding convention."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "ADC: analogue signal",
            "sample/hold",
            "quantiser/encoder",
            "digital data to CPU. DAC: CPU code",
            "latch",
            "converter",
            "analogue output."
          ]
        }
      }
    ],
    "sources": [
      {
        "label": "Barry B. Brey — The Intel Microprocessors, 8th ed. (Pearson)",
        "url": "https://www.pearsoned.co.in/prc/book/barry-b-brey-the-intel-microprocessors-80868088-8018680188-80286-80386-80486-pentium-pentium-pro-processor-pentium-ii-pentium-iii-pentium-4-core2-with-64-bit-extensions-8e--8/9788131726228",
        "note": "Primary textbook mapping: Chapters 11–13 (I/O, interrupts and DMA); 825x peripheral coverage is syllabus-specific. Use the corresponding chapter in your 8th edition."
      },
      {
        "label": "Brey — official table of contents",
        "url": "https://www.pearson.de/media/muster/toc/toc_9781292052120.pdf#page=3",
        "note": "Chapter map for the 8th edition."
      },
      {
        "label": "Intel 8086 Family User's Manual",
        "url": "https://bitsavers.org/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf",
        "note": "Primary technical reference for 8086 bus, instruction and hardware behaviour."
      },
      {
        "label": "Neso Academy — Microprocessors & Microcontrollers",
        "url": "https://www.nesoacademy.org/ec/07-microprocessors-and-microcontrollersDownload",
        "note": "Supplementary explanations for shared microprocessor concepts. The course is predominantly 8085-focused; use Brey/Intel for 8086-specific registers, instructions and timing."
      }
    ]
  },
  {
    "id": 10,
    "title": "8086-Based System Design",
    "status": "ready",
    "sections": [
      {
        "heading": "1. Minimum-mode and maximum-mode systems",
        "body": "The 8086 operates in minimum or maximum mode selected by the MN/MX̅ pin. Minimum mode is intended for a single-processor system; the 8086 generates the main bus command/control signals directly. Maximum mode supports multiprocessor/coprocessor systems and outputs status signals that an external 8288 bus controller converts into bus commands. The system design must match the chosen mode and the corresponding pin functions.",
        "keyPoints": [
          "Minimum mode: MN/MX̅ = 1; direct control signals are available from the CPU.",
          "Maximum mode: MN/MX̅ = 0; S2–S0 status outputs feed the 8288 bus controller.",
          "Do not mix minimum-mode control names with maximum-mode status/bus-controller operation.",
          "The 8284 clock generator is commonly part of a complete 8086 system."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Choose system mode",
            "configure MN/MX̅",
            "connect clock/reset",
            "latch address",
            "provide bus transceivers/control",
            "map memory and I/O."
          ]
        },
        "diagram": {
          "title": "8086 system bus path",
          "caption": "The address is latched in T1 before multiplexed pins carry data.",
          "rows": [
            [
              "8086 CPU",
              "AD0–AD15 + upper address/status",
              "ALE + bus control"
            ],
            [
              "ADDRESS LATCHES",
              "Capture address during T1",
              "Hold stable address"
            ],
            [
              "DATA TRANSCEIVERS",
              "Bidirectional data path",
              "Direction + enable control"
            ],
            [
              "MEMORY / I/O",
              "Decode chip select",
              "Read or write selected register"
            ]
          ]
        }
      },
      {
        "heading": "2. Clock, reset, latches and bus transceivers",
        "body": "The 8086 multiplexes address and data on AD0–AD15 and multiplexes status with higher address pins. External latches capture address information during T1 using ALE. Bidirectional bus transceivers buffer and control data flow between the CPU and system bus. Clock/reset circuitry provides correctly timed CLK, RESET and READY inputs. A system diagram should show the purpose and direction of each block, not merely list chip names.",
        "keyPoints": [
          "ALE captures address before AD pins become data lines.",
          "Transceiver direction and enable depend on read/write and bus ownership.",
          "READY can extend bus cycles for slower memory/peripherals.",
          "RESET must satisfy processor timing requirements; use the clock/reset support circuitry specified for the system."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "AD lines + ALE",
            "address latches; data lines ↔ transceivers; control/status",
            "bus command logic; clock/reset",
            "CPU timing."
          ]
        }
      },
      {
        "heading": "3. Address and data bus demultiplexing",
        "body": "Because the same pins carry address during T1 and data later, the address must be stored externally. Latches hold A0–A15 and relevant upper address/status signals. The data bus remains bidirectional and is connected through transceivers when buffering or isolation is needed. Explain the demultiplexing stage in order: ALE pulse enables latches, address is captured, then the processor pins are reused for data/status.",
        "keyPoints": [
          "AD0–AD15 carry A0–A15 during T1 and D0–D15 later.",
          "ALE is the latch-enable timing signal.",
          "A16/S3 through A19/S6 multiplex upper address and status.",
          "Address must remain stable externally for the remainder of the bus cycle."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "T1 address appears",
            "ALE pulse",
            "latch captures address",
            "AD pins switch to data",
            "read/write transfer."
          ]
        }
      },
      {
        "heading": "4. System integration and address map",
        "body": "A complete 8086-based design combines CPU, clock/reset, address latches, data transceivers, memory devices, I/O interfaces and interrupt/DMA support as required. Create a memory and I/O map before wiring decoders. Check that each device has a unique select condition, that bus widths align, and that byte-bank selection is handled. If 8255/8254/8259 or 8237 devices are included, allocate their register/port addresses and describe how they request or receive service.",
        "keyPoints": [
          "Draw a block diagram first, then expand the bus connections.",
          "Separate memory space from isolated I/O port space when using IN/OUT.",
          "Include interrupt and DMA request/acknowledge paths only when the design uses them.",
          "Check reset state and initialisation sequence for programmable peripherals."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "CPU + clock/reset + latches/transceivers + memory + I/O + interrupt/DMA blocks",
            "address/control integration",
            "test bus operation."
          ]
        }
      },
      {
        "heading": "5. Design verification and timing checks",
        "body": "Verify a system design by checking address decoding, bus contention, read/write direction, timing margins, reset behaviour and peripheral initialisation. Trace one memory read, one memory write, one I/O read and one I/O write through the diagram. For each, identify address validity, latch timing, command assertion, data direction and completion. A design is not complete merely because all chips appear on the block diagram.",
        "keyPoints": [
          "Test lowest/highest address in each mapped block and adjacent unmapped addresses.",
          "Check active-low control signals and avoid overlapping chip-selects.",
          "Confirm data transceiver direction for both read and write.",
          "Add wait states if device access time exceeds the available bus timing."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Pick transaction",
            "follow address",
            "decode target",
            "follow control signals",
            "verify data path and timing",
            "check no bus conflict."
          ]
        }
      }
    ],
    "sources": [
      {
        "label": "Barry B. Brey — The Intel Microprocessors, 8th ed. (Pearson)",
        "url": "https://www.pearsoned.co.in/prc/book/barry-b-brey-the-intel-microprocessors-80868088-8018680188-80286-80386-80486-pentium-pentium-pro-processor-pentium-ii-pentium-iii-pentium-4-core2-with-64-bit-extensions-8e--8/9788131726228",
        "note": "Primary textbook mapping: Chapters 9–15 (hardware specifications, memory, I/O, interrupts, DMA and bus interface). Use the corresponding chapter in your 8th edition."
      },
      {
        "label": "Brey — official table of contents",
        "url": "https://www.pearson.de/media/muster/toc/toc_9781292052120.pdf#page=3",
        "note": "Chapter map for the 8th edition."
      },
      {
        "label": "Intel 8086 Family User's Manual",
        "url": "https://bitsavers.org/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf",
        "note": "Primary technical reference for 8086 bus, instruction and hardware behaviour."
      },
      {
        "label": "Neso Academy — Microprocessors & Microcontrollers",
        "url": "https://www.nesoacademy.org/ec/07-microprocessors-and-microcontrollersDownload",
        "note": "Supplementary explanations for shared microprocessor concepts. The course is predominantly 8085-focused; use Brey/Intel for 8086-specific registers, instructions and timing."
      }
    ]
  },
  {
    "id": 11,
    "title": "Advanced Processors: 80286 to 80486",
    "status": "ready",
    "sections": [
      {
        "heading": "1. Why the family evolved beyond 8086",
        "body": "The 80286, 80386 and 80486 extend the original 8086 family with larger address spaces, protected execution facilities and progressively improved performance. The 80286 introduced protected mode and privilege-based protection while retaining a real-address mode for compatibility. The 80386 expanded general registers and addressing to 32 bits and added paging. The 80486 integrated further performance features, including an on-chip cache and (in standard 486DX variants) a floating-point unit.",
        "keyPoints": [
          "8086: 16-bit architecture, 20-bit physical address, 1 MiB real-mode address space.",
          "80286: 16-bit architecture with protected mode and 24-bit physical addressing capability.",
          "80386: 32-bit registers/addressing and paging support.",
          "80486: 32-bit family with on-chip cache and integrated FPU in DX models."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "8086 baseline",
            "80286 protection",
            "80386 32-bit + paging",
            "80486 cache/integration."
          ]
        }
      },
      {
        "heading": "2. 80286: protected mode foundations",
        "body": "The 80286 retains 16-bit registers but adds protected mode, descriptor-based memory management and privilege levels. Segment selectors refer to descriptors that define segment base, limit and access rights. Protection checks help isolate tasks and prevent invalid access. Real-address mode preserves a programming model closer to the 8086 for compatibility. The 80286 does not provide the 80386-style paging mechanism.",
        "keyPoints": [
          "Protected mode uses descriptor tables and selectors rather than treating every segment register as a simple real-mode base value.",
          "Privilege and access checks are part of protected-mode memory protection.",
          "The 80286 has a 24-bit physical address bus, allowing up to 16 MiB physical address space.",
          "Do not attribute 80386 paging to the 80286."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Selector",
            "descriptor lookup",
            "validate privilege/type/limit",
            "form linear address",
            "access memory."
          ]
        }
      },
      {
        "heading": "3. 80386: 32-bit architecture and paging",
        "body": "The 80386 extends general-purpose registers to 32 bits (EAX, EBX, etc.) and supports 32-bit offsets and address calculations. Protected mode supports segmentation and paging; paging translates linear addresses to physical addresses through page tables. It supports virtual 8086 mode to run 8086-style programs in a protected environment. These features introduce a distinction between logical, linear and physical addresses.",
        "keyPoints": [
          "Logical address = selector:offset; segmentation produces a linear address.",
          "Paging translates linear address to physical address when paging is enabled.",
          "The 80386 supports 4 KiB pages in its basic paging mechanism.",
          "Virtual 8086 mode is a protected-mode submode for 8086-compatible execution."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Selector:offset",
            "segmentation checks/base",
            "linear address",
            "page-table translation",
            "physical memory."
          ]
        }
      },
      {
        "heading": "4. 80486: integration and performance",
        "body": "The 80486 retains the 32-bit programming model and adds an on-chip cache and a more integrated execution pipeline. 486DX variants include an integrated floating-point unit; 486SX variants disable or omit the FPU depending on the model. Cache improves average memory access performance by keeping recently used instructions/data close to the processor. Performance comparisons should distinguish architectural capability from clock frequency and specific model variants.",
        "keyPoints": [
          "On-chip cache exploits temporal and spatial locality.",
          "The FPU distinction between DX and SX is model-specific; do not generalise every 486 variant.",
          "The 80486 integrates more functions than the 80386-era external arrangements.",
          "Cache does not change the programmer-visible meaning of an instruction."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "CPU request",
            "cache lookup",
            "hit: serve locally; miss: fetch from memory",
            "fill cache",
            "continue."
          ]
        }
      },
      {
        "heading": "5. Comparison and exam framing",
        "body": "A useful comparison table should track data/register width, physical address width, memory-management features and notable integration. Keep real mode, protected mode, segmentation and paging distinct. If the syllabus labels this unit RA*, focus on architectural progression and differences rather than deep operating-system implementation unless specifically taught.",
        "keyPoints": [
          "80286: protected mode, descriptor-based protection, no paging.",
          "80386: 32-bit registers and paging.",
          "80486: 32-bit, on-chip cache, integrated FPU in DX variants.",
          "Compatibility does not mean all later processors have identical timing or pin-level interfaces."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Compare each generation by: register width",
            "physical address width",
            "memory management",
            "performance/integration feature."
          ]
        }
      }
    ],
    "sources": [
      {
        "label": "Barry B. Brey — The Intel Microprocessors, 8th ed. (Pearson)",
        "url": "https://www.pearsoned.co.in/prc/book/barry-b-brey-the-intel-microprocessors-80868088-8018680188-80286-80386-80486-pentium-pentium-pro-processor-pentium-ii-pentium-iii-pentium-4-core2-with-64-bit-extensions-8e--8/9788131726228",
        "note": "Primary textbook mapping: Chapters 16–17 (80186/80188/80286 and 80386/80486 processors). Use the corresponding chapter in your 8th edition."
      },
      {
        "label": "Brey — official table of contents",
        "url": "https://www.pearson.de/media/muster/toc/toc_9781292052120.pdf#page=3",
        "note": "Chapter map for the 8th edition."
      },
      {
        "label": "Intel 8086 Family User's Manual",
        "url": "https://bitsavers.org/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf",
        "note": "Primary technical reference for 8086 bus, instruction and hardware behaviour."
      },
      {
        "label": "Neso Academy — Microprocessors & Microcontrollers",
        "url": "https://www.nesoacademy.org/ec/07-microprocessors-and-microcontrollersDownload",
        "note": "Supplementary explanations for shared microprocessor concepts. The course is predominantly 8085-focused; use Brey/Intel for 8086-specific registers, instructions and timing."
      }
    ]
  },
  {
    "id": 12,
    "title": "DMA Controller: Intel 8237",
    "status": "ready",
    "sections": [
      {
        "heading": "1. Direct Memory Access concept",
        "body": "DMA transfers data between an I/O device and memory without requiring the CPU to execute a separate IN/OUT or MOV instruction for every byte/word. The CPU initialises the DMA controller with source/destination direction, starting address, transfer count and mode. When the peripheral is ready, the DMA controller requests control of the system bus; after the CPU grants it, DMA performs the transfer and later releases the bus. The CPU is free to perform other work between bus ownership intervals.",
        "keyPoints": [
          "DMA reduces CPU involvement in bulk data movement; it does not eliminate CPU setup or completion handling.",
          "The DMA controller becomes bus master during its transfer.",
          "The peripheral and memory must still meet bus timing and handshake requirements.",
          "The 8237 is a programmable DMA controller family used in Intel-compatible systems."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "CPU programs DMA",
            "device requests transfer",
            "DMA requests bus",
            "CPU grants bus",
            "DMA transfers",
            "terminal count/completion."
          ]
        },
        "diagram": {
          "title": "DMA bus ownership sequence",
          "caption": "The CPU configures the controller, then temporarily grants the system bus.",
          "rows": [
            [
              "CPU",
              "Program channel, address, count and mode"
            ],
            [
              "PERIPHERAL",
              "Assert DREQ"
            ],
            [
              "8237 DMA",
              "Request bus with HRQ"
            ],
            [
              "8086 CPU",
              "Grant bus with HLDA"
            ],
            [
              "DMA TRANSFER",
              "Move data; update address/count"
            ],
            [
              "COMPLETION",
              "Terminal count; release bus"
            ]
          ]
        }
      },
      {
        "heading": "2. 8237 architecture and channels",
        "body": "The Intel 8237 provides four independent DMA channels, each with address and count state. Channel priority and request handling determine which transfer is serviced. The controller contains current/base address and count registers, command/mode/mask/status logic and temporary data storage. In an 8086-based system, external bus-control and address-page arrangements are needed to integrate the 8237's DMA bus cycles with the wider system.",
        "keyPoints": [
          "Four channels are independently programmable; channel 0 is often given special system use in PC-compatible designs, but that is platform-specific.",
          "Address register tracks the transfer address; count register tracks remaining transfers.",
          "Mode controls transfer direction/type and address increment/decrement behaviour.",
          "Do not assume the 8237 alone supplies every address bit needed for a 20-bit 8086 physical address."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Select channel",
            "load address/count",
            "program mode",
            "unmask channel",
            "request accepted",
            "transfer until terminal count."
          ]
        }
      },
      {
        "heading": "3. DMA transfer modes and addressing",
        "body": "Common 8237 transfer types include DMA read (I/O to memory), DMA write (memory to I/O) and verify (no actual data transfer, used for address/count progression checks). Single, block and demand modes differ in how long the controller retains the bus and how requests control the transfer. Address may increment or decrement after each transfer. Auto-initialisation reloads base address/count after terminal count where configured.",
        "keyPoints": [
          "DMA read/write names are from the controller's perspective and can be counterintuitive; state the actual data direction explicitly.",
          "Single mode releases the bus between transfers; block mode retains it for the block; demand mode follows the request level.",
          "Terminal count indicates the programmed transfer count has completed.",
          "Verify mode does not perform a normal memory/peripheral data movement."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Request",
            "arbitrate",
            "transfer one unit",
            "update address/count",
            "continue according to mode/request",
            "terminal count."
          ]
        }
      },
      {
        "heading": "4. Bus request/grant and 8086 integration",
        "body": "The DMA controller must gain control of the address, data and control buses before transferring. In an 8086 system, the processor responds to a bus-hold request by completing its current bus activity and granting the bus through its hold-acknowledge mechanism. External bus arbitration and 8237 control signals coordinate DMA cycles. The exact connection depends on the system design and whether the processor is configured in minimum or maximum mode.",
        "keyPoints": [
          "HOLD requests the 8086 to release the bus; HLDA acknowledges that the bus is granted.",
          "The DMA controller must drive valid address and read/write control signals while it owns the bus.",
          "Bus request/grant is distinct from the peripheral's DREQ/DACK handshake.",
          "Ensure the CPU does not drive the bus while DMA is the active bus master."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Peripheral DREQ",
            "8237 HRQ",
            "8086 HOLD",
            "8086 HLDA",
            "DMA bus cycle",
            "release request/bus."
          ]
        }
      },
      {
        "heading": "5. DMA programming and transfer checklist",
        "body": "To solve an 8237 programming problem, identify the channel, transfer direction, start address, transfer length, mode, address progression and completion condition. Load the address and count registers in the required byte order and account for the controller's terminal-count convention. Then explain how the peripheral request is acknowledged and how the bus is acquired/released. Verify whether the surrounding platform supplies page registers or other address-extension logic.",
        "keyPoints": [
          "Transfer count conventions can be count-minus-one in the controller; verify the specified 8237 programming model before calculating the loaded count.",
          "Program address and count for the correct channel and observe low/high byte sequencing.",
          "Unmask only after all channel registers and mode are configured.",
          "Handle terminal count and release/disable the channel as required."
        ],
        "flow": {
          "title": "Concept flow",
          "caption": "Follow the sequence to connect the hardware or program behaviour.",
          "steps": [
            "Mask channel",
            "clear byte pointer flip-flop if required",
            "load address/count",
            "set mode",
            "unmask",
            "service DREQ",
            "terminal count/interrupt."
          ]
        }
      }
    ],
    "sources": [
      {
        "label": "Barry B. Brey — The Intel Microprocessors, 8th ed. (Pearson)",
        "url": "https://www.pearsoned.co.in/prc/book/barry-b-brey-the-intel-microprocessors-80868088-8018680188-80286-80386-80486-pentium-pentium-pro-processor-pentium-ii-pentium-iii-pentium-4-core2-with-64-bit-extensions-8e--8/9788131726228",
        "note": "Primary textbook mapping: Chapter 13 (direct memory access and DMA-controlled I/O), with bus context from Chapters 9 and 15. Use the corresponding chapter in your 8th edition."
      },
      {
        "label": "Brey — official table of contents",
        "url": "https://www.pearson.de/media/muster/toc/toc_9781292052120.pdf#page=3",
        "note": "Chapter map for the 8th edition."
      },
      {
        "label": "Intel 8086 Family User's Manual",
        "url": "https://bitsavers.org/components/intel/8086/9800722-03_The_8086_Family_Users_Manual_Oct79.pdf",
        "note": "Primary technical reference for 8086 bus, instruction and hardware behaviour."
      },
      {
        "label": "Neso Academy — Microprocessors & Microcontrollers",
        "url": "https://www.nesoacademy.org/ec/07-microprocessors-and-microcontrollersDownload",
        "note": "Supplementary explanations for shared microprocessor concepts. The course is predominantly 8085-focused; use Brey/Intel for 8086-specific registers, instructions and timing."
      }
    ]
  }
];
export const mpiNotesMeta = {
  "title": "Microprocessors and Interfacing",
  "textbook": "Barry B. Brey, The Intel Microprocessors, 8th edition — Chapters 1, 2 and selected foundations from Chapters 9–11.",
  "scope": "Topic-wise notes · syllabus-aligned · 8086 focus"
};
