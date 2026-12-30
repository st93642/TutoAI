# Master Blueprint: Interactive AI Fundamentals Tutorial (*Mākslīgā intelekta pamati*)

A complete, beginner-friendly implementation plan engineered for **Google AI Studio’s Coding Agent (Build Mode)**. It translates the official 80-hour thematic plan (*Mākslīgā intelekta pamati*) into a visually rich interactive web tutorial featuring synchronized 2D/3D visualizations, calm Light/Dark themes, and crisp readability.

---

## 1. Course Scope & Curriculum Mapping

The tutorial faithfully mirrors the official 80-hour syllabus (ESF Plus project *"Atbalsts pieaugušo izglītībai"*, Nr. 4.3.3.1/1/26/1/001; Educator: Aigars Vintišs), structured into **20h Theory (T)**, **38h Practical Work (P)**, **20h Independent Study (PD)**, and a **2h Final Assessment**:

| # | Latvian Topic Title (English Equivalent) | Subtopics Covered | T / P / PD | Hours | Assessment |
| :-: | :--- | :--- | :-: | :-: | :--- |
| **1** | **Ievads mākslīgajā intelektā**<br>*(Introduction to AI)* | AI definitions, history (Turing to today), Weak vs. Strong AI, everyday applications, ethics & limits | 3 / 3 / 0 | 1–6 | — |
| **2** | **Problēmu risināšana ar meklēšanas algoritmiem**<br>*(Search Algorithms)* | State-space representation, uninformed search (BFS, DFS), informed search ($A^*$, heuristics), game trees | 2 / 4 / 0 | 7–12 | — |
| **3** | **Zinību reprezentācija un loģiskā spriešana**<br>*(Knowledge Representation & Logic)* | Predicate logic, semantic networks, frames, production rules, ontologies | 2 / 4 / 2 | 13–20 | — |
| **4** | **Nenoteiktība un varbūtības AI**<br>*(Uncertainty & Probability in AI)* | Probability basics, Bayes’ theorem, sources of uncertainty, Bayesian networks, certainty factors | 3 / 4 / 2 | 21–29 | — |
| **5** | **Neskaidra loģika un lēmumu pieņemšana**<br>*(Fuzzy Logic & Decision Making)* | Fuzzy sets, linguistic variables, fuzzy rules & systems, Decision Trees (ID3, C4.5) | 2 / 4 / 3 | 30–38 | — |
| **6** | **Mašīnmācīšanās pamati**<br>*(Machine Learning Fundamentals)* | Supervised, Unsupervised & Reinforcement Learning; Linear & Logistic Regression; SVM, k-NN; Clustering; Data Preprocessing (NumPy, Pandas) | 2 / 6 / 4 | 39–50 | **Ieskaite** *(Midterm)* |
| **7** | **Neironu tīkli un dziļā mācīšanās**<br>*(Neural Networks & Deep Learning)* | Perceptron, Multi-layer networks, Backpropagation, CNN, RNN (LSTM, GRU), tools (TensorFlow, Keras) | 2 / 6 / 4 | 51–62 | — |
| **8** | **Dabiskās valodas apstrāde (NLP)**<br>*(Natural Language Processing)* | Tokenization, POS tagging, Word Embeddings (Word2Vec), sentence parsing, sentiment analysis, machine translation | 2 / 5 / 4 | 63–73 | — |
| **9** | **AI ētika, sabiedrība un pielietojumi**<br>*(AI Ethics, Society & Applications)* | Bias, privacy, social impact, real-world domains (medicine, transport, robotics), future trends | 2 / 2 / 1 | 74–78 | — |
| **—** | **Noslēguma pārbaudījums**<br>*(Final Learning Outcomes Assessment)* | Comprehensive mastery evaluation across all 9 modules | — | 79–80 | **Final Exam** |

**Language Strategy:** Primary UI and lesson prose in **Latvian** (matching the official curriculum), paired with an optional **LV / EN Bilingual Term Tooltip** (e.g., hovering over *atpakaļizplatīšanās* shows *"Backpropagation — error signal flowing backward to update weights"*) so beginners learn standard international terminology effortlessly.

---

## 2. Visual Design System: Calm Light & Dark Modes + Crisp Readability

Pure black (`#000000`) and harsh pure white (`#FFFFFF`) cause text halation and eye fatigue during long study sessions. Use a **warm paper Light Mode** and a **layered deep-slate Dark Mode** with desaturated, WCAG 2.2 AA/AAA-compliant accents.

### Color Tokens (CSS Variables synced with Tailwind & Three.js Canvas)

| Role | Light Mode (*Warm Paper & Sage*) | Dark Mode (*Calm Slate & Mist*) | Purpose |
| :--- | :--- | :--- | :--- |
| **Page Background** | `#F7F8F5` | `#0F141B` | Low-glare canvas backdrop |
| **Elevated Surface / Card** | `#FFFFFF` (border `#E3E7E2`) | `#171E28` (border `#283342`) | Lesson cards, interactive labs |
| **Secondary Panel / Code** | `#EFF2EE` | `#1E2734` | Code blocks, callouts, sidebars |
| **Primary Text** | `#1C242B` (~14:1 contrast) | `#E6ECF2` (~13:1 contrast) | Body text & headings |
| **Muted / Caption Text** | `#52606D` | `#94A3B8` | Labels, hour badges, hints |
| **Primary Calm Accent** | `#2B6CB0` *(Calm Steel Blue)* | `#63B3ED` *(Soft Sky)* | Primary buttons, active nav |
| **Secondary Accent** | `#2F7D6D` *(Muted Sage Teal)* | `#5EEAD4` *(Soft Mint)* | Interactive handles, highlights |
| **Warm Highlight / Warning** | `#B7791F` *(Warm Ochre)* | `#F6AD55` *(Soft Amber)* | Key intuitions, tips, active nodes |
| **Error / Penalty State** | `#C53030` *(Muted Crimson)* | `#FC8181` *(Soft Coral)* | Wrong answers, high loss values |

### Typography & Reading Ergonomics
* **UI & Headings:** `Inter` (variable font, crisp x-height, full Latvian diacritics `ā č ē ģ ī ķ ļ ņ š ū ž`).
* **Long-Form Body:** `Inter` or `Source Sans 3` at `17px` desktop / `16px` mobile, `line-height: 1.65`, strict `max-width: 68ch` reading column so eyes never lose track across wide monitors.
* **Code, Formulas & Tabular Numbers:** `JetBrains Mono` (clear `0/O`, `1/l/I` distinction and tabular figures for live math counters).
* **Reading Comfort Controls:** Top-bar toggle for **Light / Dark / System**, a **Font Size switcher** (`A- / A / A+`), and a **Reduced Motion toggle** (respecting `prefers-reduced-motion`) to pause continuous 3D/2D animations when desired.
* **Theme-Synced 2D & 3D Scenes:** Pass the active theme palette directly into Three.js `<color attach="background" />`, fog, grid lines, and SVG/Canvas strokes with smooth `250ms` transitions.

---

## 3. Beginner-Friendly Pedagogy & Interactive Architecture

Inspired by *Explorable Explanations*, *Seeing Theory*, *R2D3*, *TensorFlow Playground*, *CNN Explainer*, and *Embedding Projector*, every lesson module follows a consistent **5-Step Learning Loop**:

1. **Everyday Analogy First (*"Kā tas strādā dzīvē?"*):** Explain the concept in 3–4 jargon-free sentences using familiar real-world metaphors before introducing technical terms.
2. **Interactive 2D Lab (Direct Manipulation):** Hands-on SVG/Canvas sandbox where learners click, drag sliders, draw walls, or add data points and watch the algorithm respond step-by-step (*Play / Pause / Step Forward / Reset*).
3. **Interactive 3D Intuition Scene (Three.js):** A purposeful 3D model (orbitable, zoomable, labeled) where the 3rd dimension unlocks genuine intuition—such as elevation = cost/error, depth = neural layers, or 3D space = word similarity.
4. **Progressive Disclosure (*"Parādīt matemātiku un Python kodu"*):** Math formulas and annotated `NumPy` / `Pandas` / `TensorFlow` / `Keras` code snippets sit inside clean collapsible tabs so absolute beginners aren't intimidated, while curious learners can inspect real code.
5. **Micro-Practice (P) & Self-Study Prompt (PD):** A 2–3 question visual mini-check + a guided independent task matching the syllabus's `P` and `PD` hours.

---

## 4. Module-by-Module Visual & Animation Specification (2D + 3D)

### Module 1: *Ievads mākslīgajā intelektā* (Introduction to AI — 6h)
* **Beginner Analogy:** Comparing a pocket calculator (narrow rule-following), a modern AI assistant (pattern learner), and sci-fi human-like robots (Strong AI).
* **2D Animation:** Interactive **AI Timeline (1950–2026)** from Alan Turing’s Imitation Game to LLMs, featuring smooth Framer Motion milestone cards + an interactive **"Weak AI vs. Strong AI" Sorting Game** where learners sort everyday apps (Spotify, Spam Filter, Chess Engine, Self-Driving Car, Sci-Fi Android) into buckets with instant feedback.
* **3D Scene:** **The AI Concentric Spheres** — translucent, gently rotating nested 3D glass spheres (*Artificial Intelligence → Machine Learning → Deep Learning → Generative AI*). Clicking any layer smoothly zooms the camera in and highlights real-world examples floating inside that layer.

### Module 2: *Problēmu risināšana ar meklēšanas algoritmiem* (Search Algorithms — 6h)
* **Beginner Analogy:** Finding the fastest exit out of a city maze—blindly checking every street vs. using a compass pointing toward the exit (heuristics).
* **2D Interactive Lab:** **Maze & Grid Pathfinding Visualizer** — learners draw obstacles, move Start/Goal pins, and run **BFS**, **DFS**, and **$A^*$** side-by-side or step-by-step. Displays live counters for *Visited Nodes*, *Path Length*, and *Heuristic Score ($f = g + h$)*. Includes a mini **Tic-Tac-Toe Game Tree (Minimax)** where hovering over a move lights up the branching tree below.
* **3D Scene:** **3D State-Space Terrain & Heuristic Landscape** — an undulating 3D elevation grid where height represents traversal cost (hills/valleys). An animated glowing orb explores paths across the 3D terrain showing how $A^*$ glides smoothly around mountains while BFS ripples outward like water.

### Module 3: *Zinību reprezentācija un loģiskā spriešana* (Knowledge Representation — 8h)
* **Beginner Analogy:** Organizing a library using index cards (Frames), mind maps (Semantic Networks), and *"If-Then"* doctor checklists (Production Rules).
* **2D Interactive Lab:** **Rule-Based Inference Sandbox** — learners toggle facts (*"Has feathers"*, *"Can fly"*, *"Lays eggs"*) and watch **Production Rules** (`IF ... THEN ...`) fire in an animated chain to deduce conclusions, alongside an interactive **Frame Card Inspector** and simplified Predicate Logic translator (Latvian sentence $\leftrightarrow \forall x\, \text{Putns}(x) \rightarrow \text{Spārni}(x)$).
* **3D Scene:** **Interactive 3D Semantic Network & Ontology Graph** — floating 3D concept nodes connected by labeled directional edges (`is-a`, `has-a`, `part-of`). Clicking a node highlights its inherited properties up and down the ontology hierarchy.

### Module 4: *Nenoteiktība un varbūtības AI* (Uncertainty & Probability — 9h)
* **Beginner Analogy:** Deciding whether to bring an umbrella based on dark clouds—updating your belief as new clues arrive.
* **2D Interactive Lab:** **Visual Bayes’ Theorem Explorer** — an interactive 100-dot medical/spam test grid. Dragging sliders for *Base Rate*, *Test Sensitivity*, and *False Positive Rate* immediately recolors the dots and animates the posterior probability bar—making the base-rate fallacy instantly obvious.
* **3D Scene:** **3D Bayesian Belief Network** — a multi-tier 3D node graph (*Weather → Wet Grass ← Sprinkler → Slippery Sidewalk*) where each node is a translucent 3D cylinder filling up like liquid (`0%–100%`). Clicking a node to set evidence (`Observed = True`) triggers animated glowing pulses traveling along edges to recalculate connected probabilities in real time.

### Module 5: *Neskaidra loģika un lēmumu pieņemšana* (Fuzzy Logic & Decision Trees — 9h)
* **Beginner Analogy:** Water isn't strictly "Cold" or "Hot"—at $28^\circ\text{C}$ it's *"a little warm"*; similarly, smart AC adjusts fan speed smoothly instead of snapping ON/OFF.
* **2D Interactive Lab:**
  1. **Fuzzy Thermostat Simulator:** Drag sliders for *Temperature* and *Humidity*; watch live animated **Membership Functions** (trapezoid/triangle curves for *Cold / Warm / Hot*) calculate partial degrees (e.g., `0.6 Warm + 0.4 Hot`) and smoothly animate a spinning 2D fan speed gauge.
  2. **Decision Tree Builder (ID3 / C4.5):** Step through splitting a tiny weather/loan dataset by **Entropy / Information Gain**, watching data points cascade down branches into pure leaf nodes.
* **3D Scene:** **3D Fuzzy Control Surface** — a smooth, color-mapped 3D surface plotting `X = Temperature`, `Y = Humidity`, `Z = Fan Speed`. Moving the 2D sliders glides a marker smoothly across the 3D surface so beginners see how fuzzy rules create continuous, non-jerky control.

### Module 6: *Mašīnmācīšanās pamati* (ML Fundamentals — 12h + *Ieskaite*)
* **Beginner Analogy:** Teaching a child to recognize fruit with flashcards (Supervised), sorting mixed LEGO bricks by shape without labels (Unsupervised), and training a puppy with treats (Reinforcement).
* **2D Interactive Labs:**
  1. **Click-to-Place ML Sandbox:** Users click to add colored points on a 2D canvas and switch modes: **Linear Regression** (drag slope/intercept or click *Auto-Fit* to shrink squared-error boxes), **Logistic Regression**, **k-NN** (adjust `k` slider and see the radius circle expand), **SVM** (visualize maximum-margin street), and **k-Means Clustering** (step-by-step centroid movement).
  2. **Data Preprocessing Mini-Lab:** Interactive table preview showing raw messy data (missing values, text labels, unscaled numbers) with toggle buttons (*Drop/Impute NaNs*, *Normalize 0–1*, *One-Hot Encode*) synced with real **NumPy / Pandas** snippet previews.
* **3D Scene:** **3D Gradient Descent Loss Landscape** — a sculpted 3D valley surface where a glowing sphere rolls downhill to find the lowest error. Learners adjust the **Learning Rate** slider to see slow crawling, smooth convergence, or dramatic overshooting out of the valley.
* **Midterm Checkpoint (*Ieskaite*):** Dedicated interactive assessment screen covering Modules 1–6 (12 mixed visual + scenario questions, progress score, and personalized topic review links).

### Module 7: *Neironu tīkli un dziļā mācīšanās* (Neural Networks & Deep Learning — 12h)
* **Beginner Analogy:** A team of specialists passing notes forward—each layer recognizes slightly bigger patterns (pixels → edges → shapes → cat face), and when they guess wrong, feedback travels backward (*Backpropagation*).
* **2D Interactive Labs:**
  1. **Mini Neural Network Playground:** Single Perceptron toggleable into a 2-hidden-layer MLP; drag weights, watch forward activations pulse, trigger a **Backpropagation animation** (amber error waves flowing right-to-left adjusting line thicknesses).
  2. **CNN Filter & RNN Memory Explorer:** Interactive $5 \times 5$ pixel grid where a $3 \times 3$ filter slides across step-by-step to detect edges (CNN), plus a visual **"Memory Conveyor Belt"** showing how LSTM/GRU gates keep or forget words in a sequence. Includes collapsible **TensorFlow / Keras** code examples.
* **3D Scene:** **3D Deep Neural Architecture Walkthrough** — an interactive 3D stack of neural layers (Input pixel grid → Convolutional feature maps → Pooling → Dense layers → Output bars). Learners click an input digit (e.g., `3` or `7`) and watch light pulses cascade through 3D space to illuminate the predicted digit.

### Module 8: *Dabiskās valodas apstrāde (NLP)* (Natural Language Processing — 11h)
* **Beginner Analogy:** Turning human sentences into Lego bricks (Tokens), tagging each brick's job (POS Tagging), and placing words with similar meanings into the same neighborhood on a map (Word Embeddings).
* **2D Interactive Lab:** **Live Sentence Pipeline Inspector** — learners type or pick sample Latvian/English sentences and step through an animated horizontal pipeline:
  `Raw Text` → `Tokenization (colored chips)` → `POS Tags (Noun/Verb/Adj badges)` → `Sentiment Meter (Positive/Neutral/Negative word highlights)` → `Attention-style Word Alignment for Machine Translation`.
* **3D Scene:** **3D Word2Vec Semantic Space** — a rotatable 3D starfield of ~40 beginner-friendly words grouped into calm color-coded clusters (Royalty, Animals, Cities, Food, Tech). Includes an interactive **Vector Math Demo** (`Karalis - Vīrietis + Sieviete ≈ Karaliene`) rendered with animated 3D arrows.

### Module 9: *AI ētika, sabiedrība un pielietojumi* (AI Ethics & Society — 5h)
* **Beginner Analogy:** AI as a mirror—if the historical data we feed it is tilted, its decisions amplify that tilt.
* **2D Interactive Lab:** **AI Bias & Fairness Simulator** — learners inspect a simplified hiring or loan-approval dataset, adjust training data balance sliders, and immediately see how **False Rejection Rates** shift across groups, paired with interactive real-world domain cards (*Medicine, Autonomous Transport, Robotics, Future Trends*).
* **3D Scene:** **3D Connected Impact Ecosystem Diorama** — a calm, stylized low-poly 3D miniature diorama with clickable stations (*Hospital, Autonomous Transit, Robotics Lab, Privacy Shield*) that smoothly rotate into focus with balanced Pros / Risks / Ethics cards.

### Final Assessment: *Sasniedzamo mācīšanās rezultātu apguves novērtēšana* (Hours 79–80)
* **Comprehensive Interactive Exam:** 18–20 beginner-friendly questions combining conceptual scenarios, visual graph reading, and mini-lab predictions across all 9 topics.
* **Instant Mastery Report:** Radar chart showing strengths across the 9 syllabus domains, review recommendations for missed questions, and a printable/exportable completion summary card.

---

## 5. Technical Stack & Architecture (Optimized for Google AI Studio)

### Recommended Packages
* **Core:** React 18+, TypeScript, Tailwind CSS, `lucide-react`
* **2D Animations & Charts:** `framer-motion`, native HTML5 `<canvas>` and interactive `<svg>`
* **3D Scenes:** `three`, `@react-three/fiber`, `@react-three/drei` (`OrbitControls`, `Html` floating labels)
* **Optional AI Tutor:** Native Gemini API integration so students can ask *"Explain this simply"* inside any module.

### Modular Folder Structure
```text
src/
├── context/
│   ├── ThemeContext.tsx        # Light/Dark/System + color tokens for UI & 3D
│   └── ProgressContext.tsx     # LocalStorage tracking (completed modules, quiz scores)
├── data/
│   ├── curriculum.ts           # All 9 modules, hours (T/P/PD), subtopics, analogies
│   ├── glossary.ts             # LV ↔ EN beginner dictionary
│   └── assessments.ts          # Midterm (Ieskaite) & Final Exam questions
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx        # Calm collapsible sidebar + top bar + reading controls
│   │   ├── LessonTemplate.tsx  # Standardized 5-step lesson wrapper
│   │   └── CodeMathDrawer.tsx  # Progressive-disclosure collapsible Math/Python tab
│   ├── common/
│   │   ├── Canvas3DWrapper.tsx # Lazy-mounted WebGL canvas + WebGL fallback + theme sync
│   │   └── GlossaryTerm.tsx    # Inline dotted-underline hover tooltip
│   ├── labs2d/                 # One isolated file per module's 2D sandbox (M1..M9)
│   └── scenes3d/               # One isolated file per module's 3D scene (M1..M9)
└── pages/
    ├── Dashboard.tsx           # Course overview, 80h progress tracker, roadmap
    ├── ModulePage.tsx          # Dynamic loader for Modules 1–9
    ├── AssessmentPage.tsx      # Midterm (Module 6) & Final Exam (Hours 79–80)
    └── GlossaryPage.tsx        # Searchable LV/EN reference
```

### Critical WebGL & Performance Guardrails
* **Single Active WebGL Context:** Never mount multiple `<Canvas>` instances simultaneously. Render only the currently visible module’s 3D scene inside `Canvas3DWrapper.tsx` (unmounting cleanly when switching tabs/modules).
* **Graceful Fallback:** Include an ErrorBoundary and pause rendering when scrolled off-screen via `IntersectionObserver`.

---

## 6. Copy-Paste Execution Playbook for Google AI Studio

Configure **System Instructions** first, then execute the **6 focused prompts** sequentially.

### Step 0: Paste into AI Studio → System Instructions
```text
You are an expert educational frontend architect building an interactive, beginner-friendly web tutorial for the 80-hour Latvian course "Mākslīgā intelekta pamati" (Fundamentals of AI).

STRICT ENGINEERING & DESIGN RULES:
1. Modularity: Put every module's 2D sandbox in `src/components/labs2d/` and every 3D scene in `src/components/scenes3d/`. Never bundle multiple modules into one monolithic file.
2. Calm Light & Dark Themes:
   - Light Mode: background #F7F8F5, cards #FFFFFF, border #E3E7E2, text #1C242B, muted #52606D, accents #2B6CB0 & #2F7D6D.
   - Dark Mode: background #0F141B, cards #171E28, border #283342, text #E6ECF2, muted #94A3B8, accents #63B3ED & #5EEAD4.
   - Never use pure #000000 or pure #FFFFFF text on pure black. Sync Three.js backgrounds, grids, and materials with the active theme.
3. Crisp Readability: Use Inter for UI/body (16–17px, line-height 1.65, max reading width 68ch) and JetBrains Mono for code/math. Ensure full Latvian UTF-8 diacritic support (ā, č, ē, ģ, ī, ķ, ļ, ņ, š, ū, ž).
4. Beginner Pedagogy: Start every concept with a plain-language everyday analogy in Latvian, followed by interactive 2D/3D exploration, and hide formulas/Python code inside optional expandable tabs. Include LV/EN tooltips for technical AI terms.
5. 3D Safety: Wrap every React Three Fiber <Canvas> in a shared `Canvas3DWrapper` with an ErrorBoundary, `OrbitControls` (damping enabled), a "Reset Camera" button, and reduced-motion support. Only mount one 3D canvas at a time.
```

---

### Prompt 1: Foundation, Theme System, Navigation & Course Dashboard
> Build the core application shell for the interactive tutorial **"Mākslīgā intelekta pamati"** (80 academic hours: 20h Theory, 38h Practical, 20h Independent Study, 2h Final Exam; ESF Plus Nr. 4.3.3.1/1/26/1/001).
> Include:
> 1. `ThemeContext` supporting Light Mode, Dark Mode, and System preference with smooth transitions and exact calm color tokens from System Instructions.
> 2. `AppShell` with a collapsible left curriculum sidebar listing all 9 modules (with exact T/P/PD hour badges), Module 6 *Ieskaite* checkpoint, Final Exam (79–80h), and Glossary page. Top header with Theme Toggle, Font Size controls (`A- / A / A+`), and Reduced Motion toggle.
> 3. `Dashboard` page with an inviting hero overview, 80-hour progress bar persisted in `localStorage`, and clean visual cards for all 9 modules.
> 4. Reusable `LessonTemplate` (5-step layout: Analogy → 2D Lab → 3D Intuition → Collapsible Math/Python → Mini-Quiz & Independent Task), `Canvas3DWrapper` (React Three Fiber + OrbitControls + Reset View + ErrorBoundary), and `GlossaryTerm` hover tooltip.
> 5. Populate `src/data/curriculum.ts` with all 9 modules, subtopics, and hours.

### Prompt 2: Modules 1, 2 & 3 (Intro, Search Algorithms, Knowledge Representation)
> Implement full beginner-friendly Latvian content, 2D interactive sandboxes, and 3D Three.js scenes for Modules 1, 2, and 3 in separate files under `labs2d/` and `scenes3d/`:
> - **Module 1 (Ievads MI):** 2D animated AI History Timeline (Turing to today) + Weak vs. Strong AI sorting game; 3D nested translucent spheres (`AI → ML → Deep Learning → GenAI`) with clickable zoom layers.
> - **Module 2 (Meklēšanas algoritmi):** 2D interactive Maze Pathfinding Visualizer (draw walls, run BFS, DFS, and A* step-by-step with visited/cost counters + mini Minimax game tree); 3D undulating cost-landscape terrain where an animated glowing agent compares pathfinding traversal.
> - **Module 3 (Zinību reprezentācija):** 2D Production Rules (`IF → THEN`) inference simulator + Frame card viewer; 3D interactive Semantic Network & Ontology node graph where clicking a node highlights inherited traits.

### Prompt 3: Modules 4 & 5 (Probability & Fuzzy Logic / Decision Trees)
> Implement full beginner-friendly Latvian content, 2D interactive labs, and 3D scenes for Modules 4 and 5:
> - **Module 4 (Nenoteiktība un varbūtības):** 2D 100-dot Visual Bayes’ Theorem explorer with sliders for Base Rate, Sensitivity, and False Positives; 3D Bayesian Network of translucent liquid-filled probability cylinders (*Weather → Wet Grass ← Sprinkler*) that animate belief updates when users toggle observed evidence.
> - **Module 5 (Neskaidra loģika un lēmumu koki):** 2D Fuzzy Thermostat lab showing live overlapping membership curves (*Cold/Warm/Hot*) driving an animated fan speed gauge + step-by-step ID3/C4.5 Decision Tree split visualizer showing entropy reduction; 3D smooth color-mapped Fuzzy Control Surface (`Temperature × Humidity → Fan Speed`) synchronized with the sliders.

### Prompt 4: Modules 6 & 7 (Machine Learning, Neural Networks & Midterm *Ieskaite*)
> Implement full beginner-friendly Latvian content, 2D labs, 3D scenes, and collapsible NumPy/Pandas/TensorFlow/Keras code examples for Modules 6 and 7, plus the Module 6 Midterm (*Ieskaite*):
> - **Module 6 (Mašīnmācīšanās pamati):** 2D Click-to-Place ML Sandbox switching between Linear Regression, Logistic Regression, k-NN (`k` slider), SVM margin, and step-by-step k-Means clustering + interactive Data Preprocessing table (impute missing values, normalize, one-hot encode with NumPy/Pandas code view); 3D Gradient Descent Loss Valley where a sphere rolls downhill as users adjust the Learning Rate slider.
> - **Module 7 (Neironu tīkli un dziļā mācīšanās):** 2D interactive Mini Neural Network with forward pulses and animated Backpropagation error waves + 5×5 CNN sliding filter visualizer + LSTM memory-gate diagram (with TensorFlow/Keras snippets); 3D Layered Neural Architecture showing light signals propagating from an input grid through hidden layers to output prediction bars.
> - **Midterm (*Ieskaite*):** Build the 12-question interactive checkpoint for Modules 1–6 inside `AssessmentPage.tsx` with visual questions and instant beginner-friendly explanations.

### Prompt 5: Modules 8 & 9 (NLP, Ethics & Final Assessment)
> Implement Modules 8 and 9, the searchable LV/EN Glossary, and the Final Assessment (Hours 79–80):
> - **Module 8 (NLP):** 2D interactive Sentence Pipeline where learners enter or select Latvian/English sentences and inspect Tokenization chips, POS tags, Sentiment highlights, and Translation word alignment; 3D Word2Vec Semantic Space with color-coded word clusters and an animated 3D vector arithmetic demo (`Karalis - Vīrietis + Sieviete ≈ Karaliene`).
> - **Module 9 (AI ētika un pielietojumi):** 2D Fairness & Bias Simulator showing how unbalanced training data shifts approval/error rates across groups + domain cards (Medicine, Transport, Robotics); 3D low-poly Smart Ecosystem diorama with clickable stations.
> - **Final Assessment (79–80h):** 18-question mastery exam covering all 9 modules with a 9-axis Radar Mastery Chart and printable completion summary.

### Prompt 6: Visual QA, Polish & Optional AI Tutor
> Audit the entire application for:
> 1. Zero console/TypeScript errors and clean WebGL disposal when navigating rapidly across all 9 modules.
> 2. Perfect contrast and legibility in both Light and Dark modes—especially SVG labels, axis ticks, and Three.js `<Html>` tags.
> 3. Responsive tablet/mobile layout (collapsible sidebar drawer, touch-friendly sliders and 3D orbit controls).
> 4. *(Optional)* Add a calm slide-over **"MI Skolotājs" (AI Study Helper)** button using the Gemini API that knows which module the student is currently viewing and answers questions in simple, encouraging Latvian.