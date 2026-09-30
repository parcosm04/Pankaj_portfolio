<div align="center">

# ⚡ Pankaj Portfolio

### An Interactive PCB-Based Portfolio System

**React · Vite · JavaScript · System Simulation · Interactive UI**

<br>

<a href="https://github.com/parcosm04/Pankaj_portfolio">
<img src="https://img.shields.io/badge/GITHUB-111827?style=for-the-badge&logo=github&logoColor=white"/>
</a>

<a href="https://pankaj-pandit.vercel.app">
<img src="https://img.shields.io/badge/LIVE%20DEMO-00E5FF?style=for-the-badge&logo=vercel&logoColor=black"/>
</a>

</div>

---

## 🧠 Project Concept

This is not a conventional portfolio website.

The entire interface is designed as a **simulated electronic PCB system**, where portfolio sections behave like hardware modules connected through signal traces.

The system models:

- ⚡ Power distribution
- 🔌 Electron routing
- 📡 Signal propagation
- 🧠 Processing frequency
- 🔄 State-driven rendering
- 📊 Dynamic system behaviour

The goal is to represent **electronics and embedded-system thinking through a web interface**.

---

## 🏗️ System Architecture

<div align="center">

```text
                         ┌──────────────┐
                         │     ABOUT    │
                         │ Identity     │
                         └──────┬───────┘
                                │
                                │
┌──────────────┐        ┌──────▼───────┐        ┌──────────────┐
│   CONTACT    │◄──────►│ CORE PROCESSOR│◄──────►│    SKILLS    │
│ Communication│        │ React State  │        │ Capabilities │
└──────────────┘        └──────┬───────┘        └──────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   PROJECT BUS   │
                       │   PCB Modules   │
                       └─────────────────┘
````

</div>

The **Core Processor** acts as the central system node while the surrounding sections behave like interconnected modules.

---

# ⚙️ Core Simulation

## 🔌 Electron Routing Engine

The interface contains an interactive electron-routing system that simulates signal movement across PCB traces.

**Behaviour**

* Arrow-key controlled movement
* Constrained routing paths
* Distance-aware interaction
* Power-dependent operation
* Smooth camera tracking
* Dynamic module activation

Electron movement is therefore connected to the actual state of the simulated system rather than being purely decorative animation.

---

## ⚡ Power Management Unit

The system maintains a virtual **VCC state** that controls overall behaviour.

|    VCC    | System Behaviour         |
| :-------: | :----------------------- |
| `100–60%` | Full system performance  |
|  `60–30%` | Reduced visual intensity |
|  `30–10%` | Low-power operation      |
|    `0%`   | System shutdown          |

At `0% VCC`:

```text
Electron Movement   → Disabled
Signal Transmission → Halted
Brain Frequency     → 0.00 GHz
System State        → Shutdown
```

A recharge sequence gradually restores the system state.

---

## 📡 Signal Propagation

Signal strength is dynamically modelled using:

```text
Distance from Core
        +
Routing Load
        +
Power State
        ↓
Signal Strength (dBm)
```

### Signal States

| Signal   |       Range      |
| :------- | :--------------: |
| Strong   | `-20 to -35 dBm` |
| Medium   | `-40 to -60 dBm` |
| Weak     | `-65 to -85 dBm` |
| Shutdown |     `-∞ dBm`     |

Signal updates are throttled to prevent unnecessary rendering overhead.

---

## 🧠 Processing Frequency

A simulated **Brain Frequency** represents the processing load of the system.

```text
Idle             → 2.8 – 3.0 GHz
Active Routing   → 3.1 – 3.8 GHz
Shutdown         → 0.00 GHz
```

The frequency responds to:

* Electron routing activity
* Active module load
* System power state

This creates a visual abstraction of **dynamic computational load**.

---

# 🧩 Project Modules

Each project is represented as an **IC module** on the PCB.

<div align="center">

| Module                     | Engineering Domain                     |
| :------------------------- | :------------------------------------- |
| 🚗 **RC Car**              | Embedded Systems · Motor Control       |
| 🍽️ **MediMeal**           | Data Processing · Web Systems          |
| 📊 **Spectrum Analyzer**   | DSP · Signal Processing                |
| 🔧 **MOSFET Tester**       | Digital Electronics · Hardware Testing |
| 💡 **Li-Fi Communication** | Optical Communication                  |
| 🤖 **Desktop Assistant**   | Python · Automation                    |

</div>

Routing an electron to a module activates its corresponding information interface.

---

# 🎨 Rendering Architecture

The visual system follows a **hardware-inspired design language**:

```text
Central IC
   │
   ├── Signal Traces
   ├── Particle Energy
   ├── Module Nodes
   ├── Glow Diffusion
   └── State Indicators
```

The interface uses:

* Component-based React architecture
* State-driven rendering
* Particle-based visual effects
* GPU-friendly transforms
* Controlled animation updates
* Responsive layout behaviour

The visual elements are designed around the system metaphor rather than being purely decorative.

---

# 🚀 Performance Layer

The portfolio includes an automatic visual degradation strategy for lower-end hardware.

### When FPS drops:

```text
FPS ↓
 │
 ├── Reduce particle count
 ├── Reduce glow effects
 ├── Throttle state updates
 ├── Simplify animations
 └── Suspend unnecessary idle effects
```

### Optimization Techniques

`requestAnimationFrame` · GPU transforms · throttled updates · reduced layout recalculation · idle animation suspension

---

# 🛠️ Technology Stack

<div align="center">

### Frontend

<img src="https://skillicons.dev/icons?i=react,vite,js,html,css"/>

<br><br>

<img src="https://img.shields.io/badge/REACT-61DAFB?style=for-the-badge&logo=react&logoColor=black"/>
<img src="https://img.shields.io/badge/VITE-646CFF?style=for-the-badge&logo=vite&logoColor=white"/>
<img src="https://img.shields.io/badge/JAVASCRIPT-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black"/>
<img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white"/>

<br><br>

### Architecture

`Component-Based UI` · `React State` · `Interactive Rendering` · `Animation Systems`

<br><br>

### Deployment

<img src="https://img.shields.io/badge/VERCEL-000000?style=for-the-badge&logo=vercel&logoColor=white"/>

</div>

---

# 📂 Project Structure

```text
Pankaj_portfolio/
│
├── src/
│   ├── components/
│   ├── modules/
│   ├── styles/
│   └── ...
│
├── public/
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

# 🚀 Getting Started

### 1. Clone

```bash
git clone https://github.com/parcosm04/Pankaj_portfolio.git
cd Pankaj_portfolio
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Development Server

```bash
npm run dev
```

Open the local development URL shown by Vite.

---

# 🔬 Engineering Focus

<div align="center">

`System Architecture` · `React State Management` · `Interactive Simulation`
`Performance Optimization` · `Hardware-Inspired UI` · `Real-Time Visual Behaviour`

</div>

---

# 💡 Design Philosophy

This project explores how **engineering concepts can become part of the interface itself**.

Instead of presenting projects as static cards, the portfolio models them as components inside a larger system:

```text
Electronics Concepts
        ↓
System Architecture
        ↓
Interactive Simulation
        ↓
Web Implementation
```

The result is a portfolio that combines **electronics engineering, control-oriented thinking, and frontend system design**.

---

<div align="center">

### ⚡ ENGINEERED AS A SYSTEM. BUILT AS A PORTFOLIO.

`React` · `Interactive Systems` · `Electronics` · `Simulation`

<br>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:00E5FF,50:7C3AED,100:FF4D6D&height=100&section=footer"/>

</div>
```
