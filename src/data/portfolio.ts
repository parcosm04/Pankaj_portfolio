export type FormationId =
  | 'processor'
  | 'neural'
  | 'riscv'
  | 'pwm-asic'
  | 'cpu-4bit'
  | 'airvana'
  | 'mosfet'
  | 'skills'
  | 'experience'
  | 'monogram';

export interface ProjectItem {
  id: string;
  slug: string;
  index: string;
  title: string;
  shortTitle: string;
  domain: 'Digital Design & VLSI' | 'Embedded Systems & IoT' | 'Electronics & Hardware' | 'Software & Tools';
  summary: string;
  description: string;
  technologies: string[];
  featured: boolean;
  formation: FormationId;
  github?: string;
  linkedin?: string;
  demo?: string;
  year: string;
  highlights: string[];
  architecture: {
    label: string;
    detail: string;
  }[];
  status: string;
}

export interface SkillGroup {
  id: string;
  index: string;
  title: string;
  clusterIndex: number;
  accent: 'blue' | 'gold' | 'white' | 'cyan';
  items: string[];
  description: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  category: 'Leadership' | 'Recognition' | 'Training' | 'Experience';
  summary: string;
  details: string[];
}

export interface InsightItem {
  id: string;
  title: string;
  date: string;
  topic: string;
  summary: string;
  url: string;
  visual: 'riscv' | 'asic' | 'iot';
}

export const SITE_PROFILE = {
  name: 'Pankaj Pandit',
  monogram: 'PP',
  location: 'Pune, India',
  institution: 'PCCOE, Pune',
  degree: 'Electronics & Telecommunication Engineering',
  roleHighlight: 'Secretary & IoT Head, GDGC PCCOE',
  // Set your verified email and resume PDF path here when ready.
  // Example: email: 'your.name@domain.com' and resumeUrl: '/Pankaj_Pandit_Resume.pdf'
  email: '',
  resumeUrl: '',
  github: 'https://github.com/parcosm04',
  linkedin: 'https://www.linkedin.com/in/pankaj-pandit-96b952318/',
  linkedinActivity: 'https://www.linkedin.com/in/pankaj-pandit-96b952318/recent-activity/all/',
  existingPortfolio: 'https://pankaj-portfolio-ccxc.vercel.app/',
  heroTagline:
    'I design digital circuits, build embedded systems and explore the architecture behind modern hardware.',
  aboutBio:
    "I'm Pankaj, an Electronics and Telecommunication Engineering student at PCCOE, Pune. My work combines digital design, processor architecture and embedded systems. I enjoy understanding how things work and building them from the ground up.",
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'riscv',
    slug: 'five-stage-risc-v-processor',
    index: '01',
    title: 'Five-Stage RISC-V Processor',
    shortTitle: 'RISC-V Processor',
    domain: 'Digital Design & VLSI',
    summary:
      'A pipelined RV32I processor architecture implementing Instruction Fetch, Decode, Execute, Memory, and Writeback stages with hazard handling.',
    description:
      'Designed from scratch in Verilog HDL to explore modern CPU microarchitecture. Separates execution into five synchronized pipeline stages connected by inter-stage registers, supporting arithmetic, logic, memory load/store, and branch instructions with forwarding and stall control.',
    technologies: ['Verilog', 'RISC-V', 'RTL', 'Vivado', 'Computer Architecture'],
    featured: true,
    formation: 'riscv',
    github: 'https://github.com/parcosm04/RISC-V-5Stage-Processor',
    linkedin: SITE_PROFILE.linkedinActivity,
    year: '2025',
    status: 'Verified RTL',
    highlights: [
      'Modular 5-stage pipeline separating IF, ID, EX, MEM, and WB datapaths.',
      'Dedicated hazard detection and data forwarding unit to resolve RAW dependencies.',
      'Structured register file, ALU, immediate generator, and branch control logic.',
      'Simulated with assembly test programs verifying instruction-level execution trace.',
    ],
    architecture: [
      { label: 'IF / ID', detail: 'Program counter, instruction memory interface, register read & decode unit.' },
      { label: 'EX', detail: '32-bit ALU, forwarding multiplexers, and branch target computation.' },
      { label: 'MEM / WB', detail: 'Data memory read/write alignment and writeback selection register.' },
    ],
  },
  {
    id: 'pwm-asic',
    slug: 'multichannel-pwm-asic',
    index: '02',
    title: 'Multichannel PWM ASIC',
    shortTitle: 'PWM ASIC',
    domain: 'Digital Design & VLSI',
    summary:
      'An RTL-to-GDSII digital ASIC flow for a configurable multichannel Pulse Width Modulation controller synthesized and placed with open-source EDA tools.',
    description:
      'Explores the complete semiconductor backend journey from hardware description to physical layout. Implements programmable duty-cycle and prescaler registers driving independent PWM outputs, taken through synthesis, floorplanning, placement, clock tree synthesis, and routing.',
    technologies: ['Verilog', 'OpenROAD', 'Yosys', 'KLayout', 'STA', 'Physical Design'],
    featured: true,
    formation: 'pwm-asic',
    github: SITE_PROFILE.github,
    linkedin: SITE_PROFILE.linkedinActivity,
    year: '2025',
    status: 'RTL to GDSII',
    highlights: [
      'Configurable multichannel PWM core with synchronized period and duty compare logic.',
      'Gate-level synthesis using Yosys with technology mapping and netlist checks.',
      'Floorplanning, power grid, placement, and routing orchestrated via OpenROAD.',
      'Layout inspection and verification using KLayout with timing awareness.',
    ],
    architecture: [
      { label: 'Front-End RTL', detail: 'Parameterized prescaler, counter array, and shadow register interface.' },
      { label: 'Synthesis & STA', detail: 'Logic optimization, netlist generation, and static timing constraints.' },
      { label: 'Physical Layout', detail: 'Die floorplan, I/O pin ring, CTS, detailed routing, and GDSII inspection.' },
    ],
  },
  {
    id: 'cpu-4bit',
    slug: '4-bit-hardwired-cpu',
    index: '03',
    title: '4-Bit Hardwired CPU',
    shortTitle: '4-Bit CPU',
    domain: 'Digital Design & VLSI',
    summary:
      'A ground-up 4-bit processor featuring a shared system bus, hardwired control unit, ALU, accumulator, and sequential instruction execution.',
    description:
      'Built to demystify how digital logic executes software instructions step by step. Combines discrete building blocks — program counter, instruction register, RAM, ALU, and hardwired control sequencer — synchronized over a central data bus.',
    technologies: ['Digital Logic', 'FSM', 'Logisim', 'ALU Design', 'Control Unit'],
    featured: true,
    formation: 'cpu-4bit',
    github: 'https://github.com/parcosm04/4-Bit-CPU',
    linkedin: SITE_PROFILE.linkedinActivity,
    year: '2024',
    status: 'Completed',
    highlights: [
      'Hardwired fetch-decode-execute control signals driven by a ring counter state machine.',
      'Shared 4-bit tri-state bus architecture connecting registers, memory, and ALU.',
      'Custom compact instruction set supporting arithmetic, data movement, and jumps.',
      'Clear visual signal propagation for debugging every clock cycle.',
    ],
    architecture: [
      { label: 'Control Unit', detail: 'State decoder translating opcodes and T-states into control word lines.' },
      { label: 'Datapath', detail: 'Accumulator, B register, 4-bit ripple ALU, and zero/carry flags.' },
      { label: 'Memory & PC', detail: 'Program counter and address register driving synchronous instruction fetch.' },
    ],
  },
  {
    id: 'airvana',
    slug: 'airvana-spatial-sensing',
    index: '04',
    title: 'AIRVANA',
    shortTitle: 'AIRVANA',
    domain: 'Embedded Systems & IoT',
    summary:
      'A spatial environmental monitoring system combining microcontroller sensor nodes with real-time digital telemetry and air-quality visualization.',
    description:
      'Bridges physical environmental sensing and spatial analytics. Distributed ESP32-based hardware collects live atmospheric parameters and streams structured telemetry into a responsive visualization interface designed to make air quality immediately readable.',
    technologies: ['ESP32', 'Embedded C', 'IoT', 'Sensors', 'Telemetry', 'Web UI'],
    featured: true,
    formation: 'airvana',
    github: 'https://github.com/parcosm04/Airvana-Spatial',
    linkedin: SITE_PROFILE.linkedinActivity,
    year: '2025',
    status: 'Active Prototype',
    highlights: [
      'Microcontroller sensor acquisition node calibrated for continuous indoor/outdoor monitoring.',
      'Structured telemetry pipeline transforming raw readings into spatial views.',
      'Designed for low-overhead continuous operation and clear diagnostic feedback.',
      'End-to-end integration spanning embedded firmware, communication, and interface.',
    ],
    architecture: [
      { label: 'Sensing Node', detail: 'ESP32 interfacing environmental sensors over I2C/analog channels.' },
      { label: 'Transport', detail: 'Lightweight packet formatting and resilient telemetry updates.' },
      { label: 'Visualization', detail: 'Spatial heatmap mapping translating readings into actionable zones.' },
    ],
  },
  {
    id: 'mosfet-tester',
    slug: 'digital-mosfet-tester',
    index: '05',
    title: 'Digital MOSFET Tester',
    shortTitle: 'MOSFET Tester',
    domain: 'Electronics & Hardware',
    summary:
      'A compact bench instrument engineered to identify MOSFET polarity, gate behavior, and switching integrity quickly and reliably.',
    description:
      'Solves a practical lab problem when sorting and validating discrete power transistors. Applies controlled bias sequences across the Gate, Drain, and Source terminals, evaluating switching response and reporting clear pass/fail diagnostics.',
    technologies: ['Electronics', 'MOSFET', 'Embedded C', 'Arduino', 'Circuit Design'],
    featured: true,
    formation: 'mosfet',
    github: 'https://github.com/parcosm04/Digital-MOSFET-Tester',
    linkedin: SITE_PROFILE.linkedinActivity,
    year: '2024',
    status: 'Completed',
    highlights: [
      'Controlled bias network safely probing Gate, Drain, and Source terminals.',
      'Automated switching verification checking latch, turn-on, and cutoff behavior.',
      'Clear digital readout eliminating manual multimeter guesswork in the lab.',
      'Compact benchtop footprint designed for repeatable student lab workflows.',
    ],
    architecture: [
      { label: 'Analog Front-End', detail: 'Current-limited biasing resistors and terminal voltage sensing nodes.' },
      { label: 'Control Logic', detail: 'Sequenced pulse excitation to verify gate charge and channel conduction.' },
      { label: 'Diagnostic UI', detail: 'Concise digital state readout reporting device health and orientation.' },
    ],
  },
  {
    id: 'esp32-ambilight',
    slug: 'esp32-ambilight-hyperhdr',
    index: '06',
    title: 'ESP32 Ambilight',
    shortTitle: 'ESP32 Ambilight',
    domain: 'Embedded Systems & IoT',
    summary:
      'Real-time bias lighting controller driving addressable LED strips from screen color streams over high-speed serial communication.',
    description:
      'Pairs an ESP32 microcontroller with HyperHDR to synchronize ambient LED illumination behind a monitor with minimal frame latency.',
    technologies: ['ESP32', 'Embedded C', 'UART', 'WS2812B', 'HyperHDR'],
    featured: false,
    formation: 'airvana',
    github: 'https://github.com/parcosm04/ESP32-Ambilight-HyperHDR',
    year: '2024',
    status: 'Completed',
    highlights: [
      'Low-latency frame streaming between host PC and ESP32 controller.',
      'Clean gamma tuning and stable addressable LED timing.',
    ],
    architecture: [
      { label: 'Host Pipeline', detail: 'HyperHDR color zone capture streamed via serial protocol.' },
      { label: 'Firmware', detail: 'Fast packet parser driving deterministic LED strip refresh.' },
    ],
  },
  {
    id: 'world-explorer',
    slug: 'world-explorer',
    index: '07',
    title: 'World Explorer',
    shortTitle: 'World Explorer',
    domain: 'Software & Tools',
    summary:
      'An interactive web application for discovering countries, geographic details, and comparative metadata through a clean interface.',
    description:
      'Built to sharpen frontend architecture and API-driven UI engineering skills with fast filtering, search, and responsive layouts.',
    technologies: ['JavaScript', 'React', 'REST API', 'CSS'],
    featured: false,
    formation: 'skills',
    github: 'https://github.com/parcosm04/World-Explorer',
    year: '2024',
    status: 'Completed',
    highlights: [
      'Responsive country browsing with real-time search and regional filters.',
      'Clean component architecture focused on fast rendering and clarity.',
    ],
    architecture: [
      { label: 'Client UI', detail: 'Modular React views with state-driven filtering and detail routes.' },
    ],
  },
  {
    id: 'nourishloop',
    slug: 'nourishloop',
    index: '08',
    title: 'NourishLoop',
    shortTitle: 'NourishLoop',
    domain: 'Software & Tools',
    summary:
      'A web platform designed to streamline surplus food coordination and connect contributors with local distribution efforts.',
    description:
      'Focused on practical usability and structured workflow management for reducing food waste through accessible software.',
    technologies: ['React', 'Node.js', 'JavaScript', 'Web Platform'],
    featured: false,
    formation: 'experience',
    github: 'https://github.com/parcosm04/NourishLoop',
    year: '2024',
    status: 'Completed',
    highlights: [
      'Structured listing and coordination workflow between donors and recipients.',
      'Clean, accessible frontend designed for quick mobile interaction.',
    ],
    architecture: [
      { label: 'Application Flow', detail: 'Full-stack coordination interface backed by structured data endpoints.' },
    ],
  },
  {
    id: 'bank-statement-parser',
    slug: 'bank-statement-parser',
    index: '09',
    title: 'Bank Statement Parser',
    shortTitle: 'Statement Parser',
    domain: 'Software & Tools',
    summary:
      'A Python utility automating PDF bank statement extraction into clean, structured spreadsheets for accounting workflows.',
    description:
      'Eliminates repetitive manual data entry for Chartered Accountants by parsing multi-page statement tables and normalizing transaction records.',
    technologies: ['Python', 'PDF Parsing', 'Automation', 'Data Extraction'],
    featured: false,
    formation: 'cpu-4bit',
    github: 'https://github.com/parcosm04/Pdf-Converter-for-CA',
    year: '2024',
    status: 'Utility',
    highlights: [
      'Automates extraction of dates, narrations, debits, credits, and running balances.',
      'Outputs structured tabular data ready for spreadsheet reconciliation.',
    ],
    architecture: [
      { label: 'Parser Engine', detail: 'Line/table extraction pipeline with validation and CSV/Excel export.' },
    ],
  },
];

export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured);

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'vlsi',
    index: '01',
    title: 'Digital Design & VLSI',
    clusterIndex: 0,
    accent: 'gold',
    items: ['Verilog', 'VHDL', 'RTL', 'RISC-V', 'FSM', 'STA', 'Physical Design'],
    description: 'Architecture, register-transfer modeling, timing closure, and silicon implementation.',
  },
  {
    id: 'embedded',
    index: '02',
    title: 'Embedded Systems',
    clusterIndex: 1,
    accent: 'blue',
    items: ['ESP32', 'Arduino', 'ARM', 'Embedded C', 'UART', 'SPI', 'I2C'],
    description: 'Firmware engineering, peripheral bus protocols, and connected sensor hardware.',
  },
  {
    id: 'tools',
    index: '03',
    title: 'Engineering Tools',
    clusterIndex: 2,
    accent: 'white',
    items: ['Vivado', 'MATLAB', 'Simulink', 'Logisim', 'OpenROAD', 'Yosys', 'KLayout'],
    description: 'Simulation, open-source RTL-to-GDSII flows, synthesis, and layout verification.',
  },
  {
    id: 'software',
    index: '04',
    title: 'Programming & Development',
    clusterIndex: 3,
    accent: 'cyan',
    items: ['C++', 'Python', 'JavaScript', 'React', 'Node.js', 'Git'],
    description: 'Algorithmic tooling, automation scripts, and interactive hardware visualization interfaces.',
  },
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'gdgc-secretary',
    role: 'Secretary & IoT Head',
    organization: 'GDGC PCCOE',
    period: 'Present',
    category: 'Leadership',
    summary: 'Leading chapter operations and hands-on embedded/IoT initiatives across student engineering teams.',
    details: [
      'Coordinate technical workshops, hardware sprints, and interdisciplinary student projects.',
      'Mentor peers in microcontroller fundamentals, sensor integration, and collaborative building.',
    ],
  },
  {
    id: 'gdgc-member',
    role: 'Technical Team Member',
    organization: 'GDGC PCCOE',
    period: 'Prior Term',
    category: 'Leadership',
    summary: 'Contributed to event execution, hardware prototyping sessions, and developer community growth.',
    details: [
      'Supported technical demos and hands-on lab sessions for undergraduate engineering students.',
    ],
  },
  {
    id: 'dab-rep',
    role: 'Student Representative',
    organization: 'Department Advisory Board',
    period: 'Academic Role',
    category: 'Leadership',
    summary: 'Representing student perspectives on curriculum relevance, laboratory resources, and technical growth.',
    details: [
      'Bridge communication between faculty leadership and E&TC undergraduates.',
    ],
  },
  {
    id: 'hardware-hackathon',
    role: 'Second Prize — Hardware Hackathon',
    organization: 'PCCOE Hardware Hackathon',
    period: 'Recognition',
    category: 'Recognition',
    summary: 'Recognized for building a working hardware prototype under time-constrained engineering evaluation.',
    details: [
      'Delivered end-to-end circuit integration, embedded logic, and live functional demonstration.',
    ],
  },
  {
    id: 'semiconductor-training',
    role: 'Semiconductor & RTL Design Training',
    organization: 'Open-Source ASIC Flow',
    period: 'Hands-On',
    category: 'Training',
    summary: 'Practical training spanning RTL design, logic synthesis, static timing awareness, and physical layout.',
    details: [
      'Applied Yosys, OpenROAD, and KLayout across end-to-end digital implementation exercises.',
    ],
  },
];

export const INSIGHTS: InsightItem[] = [
  {
    id: 'insight-riscv',
    title: 'Inside a Five-Stage RISC-V Pipeline: Hazards & Forwarding',
    date: 'LinkedIn Note',
    topic: 'Computer Architecture',
    summary: 'Notes from building and debugging an RV32I pipelined processor in Verilog from fetch to writeback.',
    url: SITE_PROFILE.linkedinActivity,
    visual: 'riscv',
  },
  {
    id: 'insight-asic',
    title: 'From Verilog RTL to GDSII Layout with OpenROAD & Yosys',
    date: 'LinkedIn Note',
    topic: 'VLSI Physical Design',
    summary: 'Lessons learned mapping a multichannel PWM controller through open-source synthesis and routing.',
    url: SITE_PROFILE.linkedinActivity,
    visual: 'asic',
  },
  {
    id: 'insight-iot',
    title: 'Designing Practical Embedded Hardware Beyond the Breadboard',
    date: 'LinkedIn Note',
    topic: 'Embedded Systems',
    summary: 'Reflections on sensor reliability, signal probing, and building clean hardware diagnostics.',
    url: SITE_PROFILE.linkedinActivity,
    visual: 'iot',
  },
];
