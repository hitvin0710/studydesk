export type MpiNoteSection = { heading: string; body: string; keyPoints?: string[]; example?: string; table?: string[][] };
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
        "note": "Primary reference: Chapter 1; supporting architecture and hardware concepts in Chapters 2 and 9."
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
  }
];
export const mpiNotesMeta = {
  "title": "Microprocessors and Interfacing",
  "textbook": "Barry B. Brey, The Intel Microprocessors, 8th edition — Chapters 1, 2 and selected foundations from Chapters 9–11.",
  "scope": "Topic-wise notes · syllabus-aligned · 8086 focus"
};
