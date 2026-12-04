/**
 * Single Source of Truth for Aryan Saxena's Engineering Portfolio.
 * Every project URL, metric, skill, and credential here is grounded in
 * verified repositories and factual personal information.
 */

(function (global) {
  'use strict';

  const portfolioData = {
    personal: {
      name: 'Aryan Saxena',
      title: 'Computer Science Undergraduate',
      headline: 'AI/ML | Data Science | Computer Vision | Autonomous Systems | Open Source',
      subtitle:
        'Building testable machine learning pipelines, reinforcement learning simulations, computer vision trackers, and scientific computing tools.',
      bio:
        'Computer Science undergraduate (B.Tech CSE, 2023–2027) focused on AI/ML, data science, computer vision, autonomous systems, and scientific computing. I build reproducible Python and web software with explicit validation, automated tests, and honest engineering documentation.',
      status: 'Open to Software Engineering & AI/ML Internships',
      location: 'Rudrapur (U.S. Nagar), Uttarakhand, India',
      phone: '+91 9219191966',
      email: 'aryansaxena407@gmail.com',
      github: 'https://github.com/AryanXCode646',
      githubUsername: 'AryanXCode646',
      linkedin: 'https://www.linkedin.com/in/aryan-saxena-0213363ab',
      degree: 'B.Tech in Computer Science & Engineering (2023 - 2027)',
      college: 'Dr. A.P.J. Abdul Kalam Institute of Technology, Veer Madho Singh Bhandari UTU, Uttarakhand',
      stats: [
        { label: 'Academic Track', value: 'B.Tech CSE', detail: '2023–2027 @ UTU' },
        { label: 'Featured Case Studies', value: '6', detail: 'Verified GitHub Repos' },
        { label: 'Primary Focus', value: 'AI & Systems', detail: 'ML, CV, RL & Scientific' },
        { label: 'Engineering Standard', value: 'Test-Backed', detail: 'Pytest, CI & Validation' }
      ]
    },

    skillCategories: [
      { id: 'all', name: 'All Domains' },
      { id: 'ai-ml', name: 'AI, ML & Vision' },
      { id: 'scientific', name: 'Scientific & Autonomous' },
      { id: 'web-dev', name: 'Web & UI Engineering' },
      { id: 'languages-core', name: 'Languages & Tooling' }
    ],

    skills: [
      {
        name: 'Python (Scientific & ML Engineering)',
        category: 'ai-ml',
        proficiency: 'Primary',
        icon: 'PY',
        description:
          'Typed Python 3.10–3.12 with NumPy, SciPy, Pytest, Ruff, and Mypy for reproducible ML pipelines, CLI tools, and simulation engines.',
        highlight: true,
        tags: ['Python 3.12', 'NumPy', 'Pytest', 'Mypy', 'Ruff']
      },
      {
        name: 'PyTorch & Deep Learning',
        category: 'ai-ml',
        proficiency: 'Primary',
        icon: 'PT',
        description:
          'CNN and MLP architectures, reproducible train/val/test splits, overfitting controls, and Torch/ONNX inference workflows.',
        highlight: true,
        tags: ['PyTorch', 'CNN', 'Torchvision', 'ONNX Runtime']
      },
      {
        name: 'Computer Vision & Tracking',
        category: 'ai-ml',
        proficiency: 'Primary',
        icon: 'CV',
        description:
          'ONNX YOLO object detection, letterbox preprocessing, class-aware NMS, SORT Kalman tracking, and Kornia/OpenCV image registration.',
        highlight: true,
        tags: ['OpenCV', 'YOLO ONNX', 'SORT', 'Kornia']
      },
      {
        name: 'Machine Learning & Calibration',
        category: 'ai-ml',
        proficiency: 'Primary',
        icon: 'ML',
        description:
          'Scikit-Learn classification, out-of-fold threshold optimization (F2), Brier calibration analysis, and held-out evaluation.',
        highlight: true,
        tags: ['Scikit-Learn', 'Cross-Validation', 'Calibration', 'Pandas']
      },
      {
        name: 'Reinforcement Learning & 3D Simulation',
        category: 'scientific',
        proficiency: 'Working',
        icon: 'RL',
        description:
          'PPO/SAC policy training and evaluation for 3D obstacle-avoidance drone navigation, LiDAR perception checks, and deterministic seed splits.',
        highlight: true,
        tags: ['PPO', 'SAC', '3D Navigation', 'Simulation']
      },
      {
        name: 'Quantum & Neuromorphic Simulation',
        category: 'scientific',
        proficiency: 'Working',
        icon: 'QS',
        description:
          'Virtual quantum processor simulation with Qiskit Aer (statevector/density_matrix) and spiking neural networks (LIF + pair-based STDP).',
        highlight: true,
        tags: ['Qiskit Aer', 'Density Matrix', 'LIF Neurons', 'STDP']
      },
      {
        name: 'Planetary & Geospatial Imaging',
        category: 'scientific',
        proficiency: 'Working',
        icon: 'GI',
        description:
          'PDS4 lunar payload ingestion (Chandrayaan-2 OHRC/TMC-2), GDAL/Rasterio lazy access, and multi-scale correspondence pipelines.',
        highlight: false,
        tags: ['GDAL', 'Rasterio', 'PDS4', 'Photogrammetry']
      },
      {
        name: 'JavaScript (ES6+), TypeScript & React',
        category: 'web-dev',
        proficiency: 'Working',
        icon: 'JS',
        description:
          'Modular vanilla JavaScript, TypeScript/React interfaces, accessible DOM manipulation, Canvas 2D rendering, and browser testing.',
        highlight: true,
        tags: ['JavaScript ES6+', 'TypeScript', 'React', 'Canvas 2D']
      },
      {
        name: 'HTML5, CSS3 & Accessibility (WCAG)',
        category: 'web-dev',
        proficiency: 'Working',
        icon: 'UI',
        description:
          'Semantic HTML landmarks, responsive CSS Grid/Flexbox layouts, keyboard navigation, ARIA live regions, and reduced-motion support.',
        highlight: false,
        tags: ['HTML5', 'CSS3', 'WCAG 2.2 AA', 'Responsive']
      },
      {
        name: 'Interactive Data Apps (Streamlit & CLI)',
        category: 'web-dev',
        proficiency: 'Working',
        icon: 'ST',
        description:
          'Interactive Streamlit evaluation UIs for CV/ML demos and Typer CLI tooling with reproducible JSON artifact persistence.',
        highlight: false,
        tags: ['Streamlit', 'Typer CLI', 'JSON Artifacts']
      },
      {
        name: 'C++, C & Core CS Fundamentals',
        category: 'languages-core',
        proficiency: 'Working',
        icon: 'CS',
        description:
          'Data structures, algorithms, complexity analysis, object-oriented design, and relational database fundamentals (SQL/DBMS).',
        highlight: false,
        tags: ['C++', 'C', 'DSA', 'SQL / DBMS']
      },
      {
        name: 'Git, CI/CD & Linux Tooling',
        category: 'languages-core',
        proficiency: 'Primary',
        icon: 'CI',
        description:
          'Git branching workflows, GitHub Actions CI pipelines, uv/pip dependency locking, Playwright testing, and Linux shell environments.',
        highlight: true,
        tags: ['Git', 'GitHub Actions', 'uv', 'Linux']
      }
    ],

    projects: [
      {
        id: 'q-plastic',
        num: '01',
        title: 'Q-Plastic VQP 0.2.2 — Virtual Quantum Processor',
        tagline: 'Configurable local CPU quantum processor simulator with ideal & noisy density-matrix backends',
        category: 'scientific',
        featured: true,
        year: '2026',
        role: 'Creator & Lead Author',
        badge: 'Quantum Simulation',
        github: 'https://github.com/AryanXCode646/Q-Plastic',
        problem:
          'Quantum circuit experiments often conflate ideal statevector execution with hardware noise models or lack resource guards against exponential memory growth.',
        approach:
          'Built a dual-backend virtual quantum processor using Qiskit Aer (statevector and density_matrix) cross-checked against an independent NumPy local-gate reference backend.',
        decisions: [
          'Frozen NoiseConfig immutability with canonical channel composition_order and T2 <= 2*T1 thermal relaxation validation.',
          'Unified circuit-level noise provenance shared across ProcessorService and runner.',
          'Linux cgroup v2/v1-aware memory preflight checks before tensor_product and density-matrix allocation.'
        ],
        contribution:
          'Authored the VQP 0.1 and VQP 0.2.x architecture, noise engine, memory safety guards, Typer CLI, and 12 pytest test modules.',
        challenges:
          'Maintaining complex128 numerical precision and Hermiticity/trace/PSD invariants across composed noise channels.',
        testing:
          '12 pytest test modules covering gates, states, circuits vs NumPy reference, Aer stats, resource limits, noise provenance, and CLI replay.',
        measuredResults:
          'Exact agreement verified in automated tests between Qiskit Aer statevector/density_matrix outputs and the independent NumPy reference backend.',
        limitations:
          'CPU-bound simulation; qubit count is bounded by available host/cgroup RAM due to exponential 2^n state scaling.',
        tech: ['Python 3.12', 'Qiskit Aer', 'NumPy', 'Typer', 'Pytest', 'uv'],
        highlights: [
          'Dual ideal (statevector) and noisy (density_matrix) simulation with NumPy reference verification',
          'Depolarizing, amplitude/phase damping, readout error, and thermal relaxation channels',
          'Atomic JSON experiment persistence and deterministic CLI replay'
        ],
        architecture: `[ Circuit Spec + Frozen NoiseConfig ]
               │
               ▼
[ Preflight RAM & Cgroup Guard ]
               │
       ┌───────┴───────┐
       ▼               ▼
[ Qiskit Aer ]   [ NumPy Reference ]
(statevector /   (Independent Gate
 density_matrix)  Verification)
       └───────┬───────┘
               ▼
[ Density Matrix Validation + JSON Replay ]`,
        codeSnippet: `# Circuit-level noise provenance & physical validation
# Enforces complex128 precision, trace=1, Hermiticity, and PSD checks
# across depolarizing, damping, readout, and thermal channels.
qplastic experiment run --processor configs/processor.json --circuit bell`
      },
      {
        id: 'arl',
        num: '02',
        title: 'ARL (AdaptiveRL) — 3D Drone Navigation Platform',
        tagline: 'PPO & SAC reinforcement learning platform for 3D obstacle-avoidance flight simulation',
        category: 'scientific',
        featured: true,
        year: '2026',
        role: 'Core Contributor',
        badge: 'Reinforcement Learning',
        github: 'https://github.com/AryanXCode646/ARL',
        problem:
          'Evaluating RL navigation policies on fixed obstacle layouts hides overfitting; agents need disjoint unseen environment splits and strict perception validation.',
        approach:
          'Implemented continuous 3D trained-policy flight simulation and playback with PPO/SAC support, modular PointCloud3D obstacle perception, and disjoint train/test seed splits.',
        decisions: [
          'Partitioned procedural seeds into disjoint training [0, 1000) and held-out test [1000, 1200) environments.',
          'Validated finite coordinates and non-negative ranges on PointCloud3D sensor measurements.',
          'Added closed volumetric propeller mesh geometry and geometric verification tests for 3D GUI playback.'
        ],
        contribution:
          'Implemented continuous 3D flight simulation/playback, PointCloud3D validation, obstacle detection module, volumetric propeller geometry, and CI/mypy alignment.',
        challenges:
          'Preventing silent NaN/Inf sensor propagation and ensuring realistic terminal collision accounting in dense 3D obstacle fields.',
        testing:
          '49 pytest test files covering drone kinematics, planners, perception, evaluation, generalization benchmarks, and GUI geometry.',
        measuredResults:
          'Seed 42 benchmark (20 test episodes): Trained PPO (25k steps) reduced collision rate from 100.0% (random baseline) to 35.0% (65% survival), improving mean reward from -101.24 to -3.34 (+97.9 delta).',
        limitations:
          '3-DOF point-mass/kinematic drone model rather than full 6-DOF rigid-body aerodynamics; 5.0% full target-reach rate at 25k steps under strict terminal collisions.',
        tech: ['Python', 'PyTorch', 'PPO / SAC', 'NumPy', 'Pytest', 'Mypy'],
        highlights: [
          'Continuous 3D trained-policy flight simulation and trajectory playback',
          'Disjoint procedural seed splits: train [0, 1000) vs unseen test [1000, 1200)',
          'Empirical Seed 42 benchmark: 65% survival rate vs 0% random baseline'
        ],
        architecture: `[ Disjoint Seed Generator (Train/Test) ]
               │
               ▼
[ 3D Obstacle Environment ] ──► [ PointCloud3D Validator ]
               ▲                         │
               │                         ▼
[ 3D Flight Playback ] ◄── [ PPO / SAC Policy Agent ]`,
        codeSnippet: `# Disjoint unseen-environment generalization benchmark
adaptive-rl train --config configs/drone_ppo.yaml --split train
adaptive-rl evaluate --config configs/drone_ppo.yaml \\
  --model artifacts/models/drone_ppo_final.zip --split test`
      },
      {
        id: 'object-detection-tracking',
        num: '03',
        title: 'ObjectDetectionTracking — YOLO ONNX + SORT',
        tagline: 'CPU-friendly object detection and Kalman-filter multi-object tracking pipeline',
        category: 'ai-ml',
        featured: true,
        year: '2026',
        role: 'Creator & Maintainer',
        badge: 'Computer Vision',
        github: 'https://github.com/AryanXCode646/ObjectDetectionTracking',
        problem:
          'Frame-by-frame object detectors assign no temporal identity across video frames and often assume GPU acceleration.',
        approach:
          'Combined ONNX Runtime CPU inference (YOLO26n / YOLOv8n / YOLOv8s) with letterbox preprocessing, class-aware NMS, and a SORT Kalman-filter tracker using Hungarian IoU assignment.',
        decisions: [
          'Used ONNX Runtime CPUExecutionProvider so inference runs without CUDA dependencies.',
          'Implemented class-aware NMS to prevent overlapping objects of different classes from suppressing each other.',
          'Used scipy.optimize.linear_sum_assignment for optimal bipartite IoU matching in SORT.'
        ],
        contribution:
          'Designed and hardened the detection preprocessing, automatic ONNX output layout dispatch, SORT tracking integration, and Streamlit interface.',
        challenges:
          'Handling differing ONNX tensor output layouts ((1, 84, N) vs (1, N, 6)) and preserving accurate coordinate unscaling from letterboxed frames.',
        testing:
          'Automated pytest suite and post-merge reliability hardening covering preprocessing, decoder dispatch, and tracking association.',
        measuredResults:
          'Verified CPU execution with persistent tracking IDs across multi-frame video sequences using checked-in yolo26n.onnx.',
        limitations:
          'SORT relies on motion/IoU association without deep ReID appearance embeddings, so long occlusions can cause ID switches.',
        tech: ['Python', 'ONNX Runtime', 'OpenCV', 'SORT / FilterPy', 'SciPy', 'Streamlit'],
        highlights: [
          'CPU-compatible YOLO26n/YOLOv8 ONNX inference with letterbox coordinate unscaling',
          'Class-aware NMS and automatic ONNX output layout dispatch',
          'SORT Kalman-filter motion prediction with Hungarian IoU assignment'
        ],
        architecture: `[ Video Frame ] ──► [ Letterbox Resize + BGR->RGB ]
                            │
                            ▼
                [ YOLO ONNX (CPUExecutionProvider) ]
                            │
                            ▼
                [ Class-Aware NMS ] ──► [ SORT Kalman + Hungarian IoU ]`,
        codeSnippet: `# Pipeline: Letterbox -> ONNX Runtime CPU -> Class-Aware NMS -> SORT
# Persistent track IDs assigned via scipy.optimize.linear_sum_assignment`
      },
      {
        id: 'neuro-chip-ar',
        num: '04',
        title: 'NeuroChip AR — Spiking Neural Network Prototype',
        tagline: 'Pure-Python neuromorphic computing substrate with LIF neurons and pair-based STDP',
        category: 'ai-ml',
        featured: true,
        year: '2026',
        role: 'Core Contributor',
        badge: 'Neuromorphic AI',
        github: 'https://github.com/AryanXCode646/Neuro_chip_ar',
        problem:
          'Neuromorphic hardware prototypes need a deterministic, analytically verifiable software substrate before targeting embedded deployment.',
        approach:
          'Implemented Leaky Integrate-and-Fire (LIF) neuron dynamics, seeded Poisson rate encoding, feed-forward and delayed recurrent SNNs, and pair-based Spike-Timing-Dependent Plasticity (STDP).',
        decisions: [
          'Kept the core simulation in pure Python for transparent mathematical verification against analytical LIF solutions.',
          'Enforced strict STDP weight bounds and sample isolation between temporal classification runs.',
          'Separated temporal feature extraction and configuration from network state updates.'
        ],
        contribution:
          'Implemented temporal learning foundation, STDP weight-bound hardening, temporal feature extraction utilities, and CI/test suite fixes.',
        challenges:
          'Preventing state leakage across samples and preserving genuine STDP LTP/LTD dynamics under weight clipping.',
        testing:
          '12 pytest test modules covering LIF dynamics, refractory periods, Poisson encoder reproducibility, STDP bounds, recurrent delays, and sample isolation.',
        measuredResults:
          'All analytical LIF and STDP bound invariants verified across deterministic seeded test suites.',
        limitations:
          'Software-only research prototype; does not claim biological brain replication or embedded hardware timing.',
        tech: ['Python', 'Spiking Neural Nets', 'LIF / STDP', 'Pytest', 'Ruff'],
        highlights: [
          'Leaky Integrate-and-Fire (LIF) neuron model with refractory period dynamics',
          'Seeded Poisson rate encoder and pair-based STDP synaptic plasticity',
          'Recurrent SNN with delayed feedback and temporal feature extraction'
        ],
        architecture: `[ Input Signal ] ──► [ Seeded Poisson Rate Encoder ]
                              │
                              ▼
[ Feed-Forward / Recurrent LIF Layers ] ◄──► [ Pair-Based STDP Plasticity ]
                              │
                              ▼
                [ Temporal Feature Extraction ]`,
        codeSnippet: `# Verified components in src/neurochip_ar/:
# neuron.py (LIF) | encoding.py (Poisson) | stdp.py (LTP/LTD)
# network.py | recurrent.py | temporal_features.py`
      },
      {
        id: 'samanvaya',
        num: '05',
        title: 'Samanvaya — Lunar Image Correspondence Framework',
        tagline: 'Multi-modal, illumination- and scale-invariant planetary registration pipeline (SIH PS 26166)',
        category: 'ai-ml',
        featured: false,
        year: '2026',
        role: 'Core Contributor',
        badge: 'Planetary Vision',
        github: 'https://github.com/AryanXCode646/Samanvaya',
        problem:
          'Matching lunar orbital imagery across Chandrayaan-2 payloads (OHRC 0.25 m/px vs TMC-2 5.0 m/px) involves extreme 180-degree shadow reversals and up to 20x–320x scale disparities.',
        approach:
          'Built a PyTorch, Kornia, and GDAL/Rasterio correspondence pipeline with coarse scale-space ROI matching, RIFT fallback, DEM orthorectification hooks, and PDS4 label ingestion.',
        decisions: [
          'Separated synthetic benchmark metrics from real-data validation claims for scientific honesty.',
          'Implemented XXE and decompression-bomb safeguards in PDS4 XML/product ingestion.',
          'Used lazy 2D raster access via Rasterio/GDAL for large orbital products.'
        ],
        contribution:
          'Hardened coarse scale-space ROI, RIFT fallback, homography consistency checks, model weight safety, and validation suite.',
        challenges:
          'Handling extreme shadow-reversal contrast inversion where standard gradient descriptors fail.',
        testing:
          'Pytest suite plus local ingestion checks against Chandrayaan-2 OHRC and Chandrayaan-1 HySI PDS4 labels.',
        measuredResults:
          'OHRC metadata and lazy 2D access verified locally; HySI classified as 64-band partial spectral product. Independent real-image registration accuracy validation remains pending.',
        limitations:
          'IIRS multi-band spectral-cube registration is future work; published correspondence benchmarks are synthetic-only.',
        tech: ['Python', 'PyTorch', 'Kornia', 'GDAL / Rasterio', 'OpenCV', 'Pytest'],
        highlights: [
          'Designed for Chandrayaan-2 (OHRC, TMC-2, IIRS) and LRO/SELENE datasets',
          'Coarse scale-space ROI, RIFT fallback, and homography consistency checks',
          'XXE and decompression-hardened PDS4 mission product ingestion'
        ],
        architecture: `[ PDS4 / GeoTIFF Product ] ──► [ Safe Ingestion + Lazy 2D Access ]
                                        │
                                        ▼
[ Coarse Scale-Space ROI ] ──► [ Feature / RIFT Matcher ] ──► [ Homography Check ]`,
        codeSnippet: `# Ingestion & registration pipeline hardened for PDS4 products
# Explicitly separates synthetic benchmarks from real-mission validation.`
      },
      {
        id: 'disease-prediction',
        num: '06',
        title: 'DiseasePrediction — Calibrated Clinical Classifier',
        tagline: 'Breast Cancer Wisconsin diagnostic pipeline with OOF F2 threshold selection & calibration',
        category: 'ai-ml',
        featured: false,
        year: '2026',
        role: 'Creator & Maintainer',
        badge: 'Data Science / ML',
        github: 'https://github.com/AryanXCode646/DiseasePrediction',
        problem:
          'Default 0.50 probability thresholds under-prioritize false negatives in medical screening, and uncalibrated classifiers mislead risk interpretation.',
        approach:
          'Evaluated Logistic Regression, RBF SVM, and gradient-boosted baselines on a stratified 80/20 split (455 train / 114 held-out test, seed=42), selecting Logistic Regression with out-of-fold F2-optimal thresholding.',
        decisions: [
          'Optimized decision threshold (0.37) using out-of-fold F2 score to weight recall higher than precision.',
          'Evaluated probability calibration using Brier score alongside ROC-AUC and F2.',
          'Hardened input validation and model bundle contracts for the Streamlit demo.'
        ],
        contribution:
          'Built the training/evaluation pipeline, OOF threshold selection, calibration checks, Streamlit demo, unit tests, and GitHub Actions CI.',
        challenges:
          'Preventing data leakage during threshold tuning by computing optimal thresholds strictly out-of-fold.',
        testing:
          'Automated pytest suite covering input validation, bundle contract, and reproducible evaluation.',
        measuredResults:
          'CV results (455 train): Logistic Regression selected (threshold=0.37) with 97.36% CV accuracy, 97.65% recall, 0.995 ROC-AUC, and 0.020 Brier score.',
        limitations:
          'Trained on the 569-sample Breast Cancer Wisconsin benchmark dataset; strictly an educational ML demonstration, not a clinical diagnostic tool.',
        tech: ['Python', 'Scikit-Learn', 'Pandas', 'Streamlit', 'Pytest', 'GitHub Actions'],
        highlights: [
          'Stratified 80/20 train/test split (455/114) with zero leakage',
          'Out-of-fold F2 threshold selection (0.37) and Brier calibration (0.020)',
          'Interactive Streamlit inference UI with strict input validation'
        ],
        architecture: `[ Wisconsin Dataset (n=569) ]
               │
    ┌──────────┴──────────┐
    ▼                     ▼
[ Train (n=455) ]   [ Held-Out Test (n=114) ]
    │
    ▼
[ CV + OOF F2 Threshold (0.37) ] ──► [ Calibrated Bundle + Streamlit UI ]`,
        codeSnippet: `# reports/metrics.json (verified):
# selected_model: "logistic_regression", threshold: 0.37 (f2_oof)
# cv accuracy: 0.9736 | recall: 0.9765 | roc_auc: 0.9950 | brier: 0.0201`
      }
    ],

    education: [
      {
        period: '2023 - 2027',
        degree: 'Bachelor of Technology (B.Tech) in Computer Science & Engineering',
        institution: 'Dr. A.P.J. Abdul Kalam Institute of Technology',
        university: 'Veer Madho Singh Bhandari Uttarakhand Technical University (UTU), Uttarakhand',
        details:
          'Coursework and independent engineering in Artificial Intelligence, Machine Learning, Data Structures & Algorithms, DBMS, Operating Systems, and Software Engineering.',
        status: 'Pursuing'
      },
      {
        period: '2021 - 2023',
        degree: 'Senior Secondary (Class XII) — Science & Mathematics',
        institution: 'Rainbow Public School',
        university: 'U.S. Nagar, Uttarakhand',
        details: 'Mathematics, Physics, Chemistry, and Computer Science.',
        status: 'Completed'
      },
      {
        period: '2019 - 2021',
        degree: 'Secondary Education (Class X)',
        institution: 'Rainbow Public School',
        university: 'U.S. Nagar, Uttarakhand',
        details: 'General Sciences, Mathematics, and foundational programming.',
        status: 'Completed'
      }
    ],

    experience: [
      {
        period: '2024 - Present',
        role: 'Open-Source & Independent AI/ML Developer',
        organization: 'GitHub (@AryanXCode646)',
        description:
          'Designing, testing, and documenting machine learning, reinforcement learning, computer vision, and scientific simulation repositories.',
        points: [
          'Built Q-Plastic (VQP 0.2.2), a configurable virtual quantum processor with Qiskit Aer and NumPy reference verification.',
          'Contributed 3D continuous policy playback, PointCloud3D validation, and obstacle detection to AdaptiveRL (ARL).',
          'Developed CPU-friendly YOLO ONNX + SORT object tracking and calibrated clinical ML pipelines with automated pytest suites.'
        ]
      },
      {
        period: '2023 - 2024',
        role: 'Computer Science Undergraduate & Software Builder',
        organization: 'Academic & Collaborative Projects',
        description:
          'Built foundational software engineering fluency across Python, C/C++, JavaScript, web interfaces, and Linux environments.',
        points: [
          'Implemented SNN components (LIF neurons, STDP plasticity) and temporal feature extraction in NeuroChip AR.',
          'Contributed to SIH PS 26166 lunar image correspondence pipeline (Samanvaya) using PyTorch, Kornia, and Rasterio.',
          'Built responsive, accessible frontend applications using semantic HTML5, CSS3, and modern JavaScript.'
        ]
      }
    ],

    terminalHelp: [
      { cmd: 'help', desc: 'List available terminal commands' },
      { cmd: 'whoami', desc: 'Display Aryan Saxena profile summary' },
      { cmd: 'education', desc: 'Show B.Tech CSE and school credentials' },
      { cmd: 'skills', desc: 'List technical domains and proficiencies' },
      { cmd: 'skills --ai', desc: 'Filter AI, ML & Computer Vision skills' },
      { cmd: 'skills --sci', desc: 'Filter Scientific & Autonomous Systems skills' },
      { cmd: 'projects', desc: 'List verified GitHub case studies' },
      { cmd: 'project q-plastic', desc: 'Inspect Q-Plastic VQP 0.2.2 case study' },
      { cmd: 'project arl', desc: 'Inspect AdaptiveRL (ARL) case study' },
      { cmd: 'contact', desc: 'Show verified contact channels' },
      { cmd: 'github', desc: 'Open github.com/AryanXCode646' },
      { cmd: 'clear', desc: 'Clear terminal output' }
    ]
  };

  if (typeof global.SecurityUtils !== 'undefined' && global.SecurityUtils.deepFreeze) {
    global.SecurityUtils.deepFreeze(portfolioData);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { portfolioData };
  } else {
    global.portfolioData = portfolioData;
  }
})(typeof window !== 'undefined' ? window : globalThis);
