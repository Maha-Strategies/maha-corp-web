import type { Metadata } from 'next'

/** Public presentation copy only. This is not evidence, a review, or release authority. */
export const SEARCH_CLICK_PILOT: Readonly<Record<string, { title: string; description: string }>> = {
  '/knowledge/mathematics/gamma-function': {
    title: 'Gamma Function: Factorial Extension, Identities and Limits',
    description: 'Understand the gamma function through its recurrence, reflection and duplication formulas, with DLMF references and limits on numerical evaluation.',
  },
  '/knowledge/mathematics/incomplete-gamma-functions': {
    title: 'Incomplete Gamma Functions: Lower, Upper and Normalized Forms',
    description: 'Compare lower and upper incomplete gamma functions, their normalized forms P and Q, and the parameter restrictions in the cited DLMF definitions.',
  },
  '/knowledge/astrology/calculations/placidus-houses': {
    title: 'Placidus Houses: Calculation Inputs and Polar Limitations',
    description: 'How Placidus houses are defined, which time and location inputs they require, and why high latitudes can cause failures. A reference, not a calculator.',
  },
  '/knowledge/astrology/calculations/ascendant': {
    title: 'Ascendant Calculation: Time, Location and the Eastern Horizon',
    description: 'Understand the inputs and eastern-horizon geometry behind ascendant calculation, including time uncertainty and polar limits—not personality predictions.',
  },
  '/knowledge/astrology/calculations/geocentric-vs-topocentric': {
    title: 'Geocentric vs Topocentric: Origins, Parallax and Comparison',
    description: 'Compare Earth-centered and observer-centered positions, the role of parallax, and the shared frames and corrections needed for a meaningful comparison.',
  },
  '/guides/retrieval-augmented-generation-lewis-2020': {
    title: 'RAG Explained: A Developer Guide to Lewis et al. (2020)',
    description: 'Read a developer summary of the original RAG paper: retrieved passages, model memory and implementation boundaries. Includes a link to the original paper.',
  },
  '/knowledge/mechanistic-interpretability/methods/mechanistic-interpretability-causal-scrubbing': {
    title: 'Causal Scrubbing: Testing Interpretability Hypotheses',
    description: 'Explore causal scrubbing, its resampling interventions and the limits of testing an interpretability hypothesis. Passing a test is not proof of completeness.',
  },
  '/knowledge/quantum-systems/comparisons/error-mitigation-versus-correction': {
    title: 'Quantum Error Mitigation vs Correction: Compare the Approaches',
    description: 'Compare quantum error mitigation and error correction through the claims, sources and limitations documented in this technical reference.',
  },
  '/knowledge/religion/mayon': {
    title: 'Who Is Māyōṉ (Mayon)? Tamil Sources, Mullai and Tirumāl',
    description: 'Explore Māyōṉ in early Tamil texts, the mullai landscape and connections to Tirumāl, Vishnu and Krishna, keeping textual evidence and later interpretation separate.',
  },
  '/knowledge/religion/textual-authority': {
    title: 'Textual Authority: Who Treats a Text as Authoritative—and Why?',
    description: 'Distinguish a text’s authority within a community from historical accuracy or theological truth, with questions for examining context and interpretation.',
  },
  '/knowledge/mathematics/error-function-and-related-integrals': {
    title: 'Error Function (erf): Meaning, Values and Real Uses',
    description: 'What erf(x) means, why one standard deviation holds 68% of a bell curve, and where erf works: a cooling lava crust and the GELU activation in AI models.',
  },
  '/knowledge/mathematics/uncertainty-propagation': {
    title: 'Uncertainty Propagation: How Errors Combine, With Examples',
    description: 'Why two ±3 measurements add to about ±4.2, not ±6, when their errors are independent, with the GUM rules for sums, products and correlated inputs.',
  },
  '/knowledge/mathematics/modular-arithmetic': {
    title: 'Modular Arithmetic: Clock Maths, Rules and Real Uses',
    description: 'How mod n works, why 100 hours after 9 a.m. is 1 p.m., and how the same arithmetic runs calendars, hash tables and the digital signatures behind payments.',
  },
  '/knowledge/physical-ai/what-physical-ai-means': {
    title: 'What Is Physical AI? Robots, Control and the Sense–Act Loop',
    description: 'Physical AI means learned models that sense and act in the real world. See how it relates to robotics and control, why delay matters, and what to check.',
  },
  '/knowledge/nanotechnology/what-nanoscale-means': {
    title: 'What Does Nanoscale Mean? The 1–100 nm Range Explained',
    description: 'Nanoscale means about 1 to 100 nanometres, a range agreed by programmes and regulators, not a switch in nature. See the sizes, the maths and what to ask.',
  },
  '/knowledge/computational-architecture/requirements-and-decisions': {
    title: 'Requirements vs Assumptions vs Decisions, With Examples',
    description: 'A requirement says what is wanted, an assumption lets a study run, and a decision records who accepted what. Worked examples and a record you can reuse.',
  },
  '/knowledge/mathematics/bayesian-updating': {
    title: 'Bayesian Updating: Priors, Evidence and Base Rates',
    description: 'How a prior and new evidence combine into an updated belief, why a 90%-accurate test can still be wrong most of the time, and how eruption forecasts use it.',
  },
  '/knowledge/mathematics/calibration-and-reliability': {
    title: 'Forecast Calibration: When 70% Should Mean 70%',
    description: 'What a calibrated forecast is, how to read a reliability table and calibration error, and why modern neural networks tend to be overconfident.',
  },
  '/knowledge/mathematics/change-point-detection': {
    title: 'Change-Point Detection: Spotting Real Shifts With CUSUM',
    description: 'How to tell a real shift from noise: why one high reading proves little, how CUSUM adds up small deviations, and where it is used to monitor drift.',
  },
  '/knowledge/mathematics/angle-normalization': {
    title: 'Angle Normalization: Wrapping Angles and Headings Correctly',
    description: 'Keep angles in one range without errors: why 350° to 10° is a 20° turn, why their average is 0° not 180°, and a wrap formula that handles negatives.',
  },
  '/knowledge/physical-ai/perception-action-loops': {
    title: 'Why Robot Accuracy Tests Mislead: The Perception–Action Loop',
    description: 'Why 99% accuracy on a dataset can mean a 37% chance of a clean run, how a robot’s own actions change what it sees, and how DAgger trains for it.',
  },
  '/knowledge/nanotechnology/surface-area-to-volume': {
    title: 'Surface Area to Volume Ratio: Why Small Behaves Differently',
    description: 'Cut a cube smaller and its surface grows tenfold each step. See the arithmetic, what it does and does not predict, and why it matters for chip cooling.',
  },
  '/knowledge/mathematics/time-series-models': {
    title: 'Time Series Models: Trends, Cycles and Simple Forecasts',
    description: 'How to model readings taken over time: weekly cycles, how fast a deviation fades, and a worked exponential smoothing forecast, with NIST references.',
  },
  '/knowledge/mathematics/periodic-functions-and-phase': {
    title: 'Period, Frequency, Amplitude and Phase, With Examples',
    description: 'What period, frequency, amplitude and phase mean, with worked examples from tides and daily cycles, and why removing a cycle reveals real change.',
  },
  '/knowledge/mathematics/exponential-and-logarithmic-integrals': {
    title: 'Exponential Integral E₁(x): Series and the Well Function',
    description: 'What E₁(x) is, why it grows like −ln x near zero, a worked series for E₁(0.1), and how the same function gives drawdown around a pumped well.',
  },
  '/knowledge/mathematics/confluent-hypergeometric-functions': {
    title: 'Kummer’s Function M(a, b, z), Explained With Examples',
    description: 'One series that becomes e^z, erf and incomplete gamma as its two parameters change. Worked sum of M(1, 2, 1), when it ends, and where it fails.',
  },
  '/knowledge/mathematics/elliptic-integrals': {
    title: 'Elliptic Integrals: Pendulum Period and Ellipse Perimeter',
    description: 'Why a pendulum let go at 90° runs 18% slow, the exact perimeter of an ellipse, and how the arithmetic-geometric mean computes K in three steps.',
  },
  '/knowledge/mathematics/airy-functions': {
    title: 'Airy Function Ai(x): Turning Points, Rainbows and Values',
    description: 'What Ai(x) solves, why it oscillates on one side and fades on the other, Ai(0) from the gamma function, and Airy’s rainbow problem.',
  },
  '/knowledge/mathematics/hypergeometric-function': {
    title: 'Hypergeometric Function ₂F₁: Series, Special Cases, Examples',
    description: 'What ₂F₁(a, b; c; z) is, where its series converges, why ₂F₁(1, 1; 2; z) is a logarithm, and a worked sum that shows why software transforms z first.',
  },
  '/knowledge/mathematics/bessel-functions': {
    title: 'Bessel Functions J₀ and Jₙ: Meaning, Zeros and Uses',
    description: 'Bessel functions are the waves of round things: drums, pipes and optical fibre. Why J₀ shrinks like a fading cosine, its first zero 2.405, and J₀(1) by hand.',
  },
  '/knowledge/mathematics/legendre-functions': {
    title: 'Legendre Polynomials: Recurrence, Quadrature and Uses',
    description: 'What Legendre polynomials are, P₃(0.5) from the three-term rule, why two points at ±0.577 integrate any cubic, and where gravity and neural networks use them.',
  },
  '/knowledge/mathematics/riemann-zeta-function': {
    title: 'Riemann Zeta Function: Why ζ(2) = π²/6, With Examples',
    description: 'What ζ(s) adds up, why 1 + 1/2 + 1/3 + … never settles, and how five terms plus a tail estimate give ζ(2) = π²/6 to five figures.',
  },
  '/knowledge/mathematics/orthogonal-polynomials': {
    title: 'Orthogonal Polynomials: Weights, Recurrence, Examples',
    description: 'What makes two polynomials orthogonal, why the weight decides it, and how the three-term rule builds Legendre P₂ and checks it against the DLMF table.',
  },
  '/knowledge/nanotechnology/quantum-confinement': {
    title: 'Quantum Confinement: Why Smaller Dots Glow Bluer',
    description: 'Why squeezing an electron into a few nanometres widens the band gap, why half the size means four times the energy, and what a colour-based size assumes.',
  },
  '/knowledge/equipment/optical-patterned-wafer-inspection-system': {
    title: 'Optical Wafer Inspection: Resolution, Nuisance, Review',
    description: 'How an optical inspector flags defects smaller than it can resolve, Abbe’s λ/2NA limit worked through, and why the nuisance share decides review time.',
  },
  '/knowledge/equipment/electron-beam-mask-writer': {
    title: 'Electron-Beam Mask Writer: How Photomasks Are Written',
    description: 'How electron beams write the master pattern for chips, why a scanner’s 4× shrink matters, and how one mask error is copied across thousands of fields.',
  },
  '/knowledge/equipment/reticle-and-photomask-inspection-system': {
    title: 'Reticle Inspection: Die-to-Die vs Die-to-Database',
    description: 'How photomask inspection finds defects by comparison, why a flaw shared by every copy passes die-to-die, and what die-to-database checks catch.',
  },
  '/knowledge/suppliers/amkor-technology': {
    title: 'Amkor Technology: Chip Packaging and Test, Explained',
    description: 'What Amkor does for chipmakers, why an 8-die package with 95% dies is only 66% good, and why AI packages are tested between assembly steps.',
  },
  '/knowledge/processes/advanced-packaging-and-heterogeneous-integration': {
    title: 'Advanced Packaging: Why HBM Sits Beside AI Chips',
    description: 'How 1,024 data lines give one HBM3 stack 819 GB/s, why that needs a silicon interposer, and how 2.5D packages like CoWoS hold AI processors.',
  },
  '/knowledge/processes/wafer-acceptance-test-and-wafer-sort': {
    title: 'Wafer Sort: How Many Bad Chips Get Through?',
    description: 'Why a test that catches 99% of faults still passes about 1,000 bad chips per million at 90% yield, and why 99.9% coverage cuts that tenfold.',
  },
  '/knowledge/processes/photolithography': {
    title: 'Photolithography: The Rayleigh Limit, Worked Out',
    description: 'How CD = k1 x wavelength / NA sets the smallest printable feature, why 193 nm immersion stops near 40 nm, and why 13.5 nm EUV came next.',
  },
  '/knowledge/concepts/direct-to-silicon-liquid-cooling': {
    title: 'Direct-to-Silicon Cooling: Water Flow for a 1 kW Chip',
    description: 'How much water a 1,000 W chip needs (about 1.4 L a minute at a 10 °C rise), why flow doubles at 5 °C, and what TSMC showed at 2.6 kW.',
  },
  '/knowledge/processes/final-test-burn-in-and-system-level-test': {
    title: 'Burn-In: Why Chips Are Run Hot Before They Ship',
    description: 'How the Arrhenius model lets 48 hours at 125 °C stand in for months of use, why early failures are screened out, and what final test checks.',
  },
  '/knowledge/concepts/yield-learning-and-statistical-process-control': {
    title: 'Chip Yield and SPC: Why Big Dies Yield Worse',
    description: 'Why a die expecting one defect is only 37% good, how two chiplets raise that to 61%, and why 3-sigma charts false-alarm every 371 points.',
  },
  '/knowledge/equipment/duv-immersion-lithography-scanner': {
    title: 'Immersion Lithography: How Water Lets NA Pass 1.0',
    description: 'Why water (index 1.44 at 193 nm) lets a scanner lens reach NA 1.35, how that turns 54 nm features into 40 nm, and where EUV takes over.',
  },
  '/knowledge/concepts/cleanrooms-fab-utilities-and-contamination-control': {
    title: 'Cleanroom Classes: How Clean Is Chip-Making Air?',
    description: 'ISO 14644-1 cleanroom limits explained: why class 5 air holds 1,000 times fewer 0.5 µm particles than class 8, and why ISO 3 needs big air samples.',
  },
  '/knowledge/concepts/semiconductor-qualification-reliability-and-failure-analysis': {
    title: 'Chip Reliability in FIT: Why AI Clusters See Failures',
    description: 'What 100 FIT means (about 1,140 years per part) and why a 10,000-part cluster of the same parts sees a failure about every 42 days.',
  },
  '/knowledge/mathematics/asymptotic-approximations': {
    title: 'Asymptotic Approximations: Stirling’s Formula Worked Out',
    description: 'Why Stirling’s formula is 0.83% off for 10! with one term and 0.003% with two, and why an asymptotic series is used by stopping early.',
  },
  '/knowledge/mathematics/jacobian-elliptic-functions': {
    title: 'Jacobian Elliptic Functions: sn, cn, dn Explained',
    description: 'How sn turns into sin as k goes to 0 and tanh as k goes to 1, why its period 4K runs away, and how it describes a large pendulum swing.',
  },
  '/knowledge/processes/ion-implantation-and-annealing': {
    title: 'Ion Implantation: Counting Dopant Atoms by Current',
    description: 'How dose = current x time / (charge x area) counts implanted atoms, why 10^15 per cm² takes 160 µA for 1 cm², and why annealing follows.',
  },
  '/knowledge/suppliers/lam-research': {
    title: 'Lam Research: Why Deep Etching Needs Selectivity',
    description: 'What Lam Research makes, how aspect ratio and selectivity work, and why a 6 μm hole at 4 to 1 selectivity uses up 1.5 μm of mask.',
  },
  '/knowledge/equipment/chemical-mechanical-planarization-polisher': {
    title: 'CMP Polisher: How Long Does Copper Take to Flatten?',
    description: 'Preston’s equation explained with real rates: copper at 112 nm per minute, why hard films polish 100 times slower, and what doubling pressure does.',
  },
  '/knowledge/physical-ai/simulation-and-domain-randomization': {
    title: 'Domain Randomization: Robots Trained on Fake Images',
    description: 'How a model trained only on simulated scenes found objects to 1.5 cm in the real world, why 1,000 textures mattered, and where the method stops.',
  },
  '/knowledge/suppliers/kla': {
    title: 'KLA: Why Big Chips Need Defect Inspection',
    description: 'What KLA does, why 4 cm² chips yield about 67% where 1 cm² chips yield 90%, and why a doubled defect rate costs big chips 22 points.',
  },
  '/knowledge/computational-architecture/parametric-geometry': {
    title: 'Parametric Geometry: Why 10% Wider Means 21% Bigger',
    description: 'Scale a floor plan by 10% each way and get 21% more floor but only 10% more wall. How lengths and areas change, with worked numbers.',
  },
  '/knowledge/physical-ai/vision-language-action-models': {
    title: 'OpenVLA: What It Takes to Train a Robot AI Model',
    description: 'OpenVLA in numbers: 7B parameters, 970k robot demos, 21,500 GPU-hours to train, 6 decisions a second on one GPU, and what its success rate covers.',
  },
  '/knowledge/suppliers/applied-materials': {
    title: 'Applied Materials: How a 2 nm Film Is Grown',
    description: 'What Applied Materials makes, how atomic layer deposition sets thickness by counting cycles, and why 20 cycles at 1 Å each take about 5 minutes.',
  },
  '/knowledge/equipment/die-attach-flip-chip-and-thermocompression-bonder': {
    title: 'Die Bonders: How Precise Is Chip Placement?',
    description: 'Why shrinking connection pitch from 40 to 10 µm gives 16 times the links per mm², and why placement must be about one tenth of the pitch.',
  },
  '/knowledge/processes/thermal-oxidation-diffusion-and-furnace-processing': {
    title: 'Thermal Oxidation: How Long to Grow 100 nm of Oxide?',
    description: 'The Deal–Grove model worked through: at 1000 °C steam grows 100 nm of oxide in about 10 minutes, dry oxygen in about 3 hours, and why growth slows.',
  },
  '/knowledge/processes/wire-bonding-and-flip-chip-interconnect': {
    title: 'Wire Bonding vs Flip Chip: Why Big Chips Use Bumps',
    description: 'Wire-bond pads fit only around a chip’s edge. Worked numbers: 125 pads on a 5 mm chip at 160 µm pitch, against 961 sites for a bump grid.',
  },
  '/knowledge/equipment/blade-and-laser-dicing-singulation-system': {
    title: 'Wafer Dicing: How Many Chips the Cuts Cost',
    description: 'Why a 300 mm wafer holds about 640 chips of 10 mm, and why narrowing the streets between chips from 80 to 20 µm adds 12% more small chips.',
  },
  '/knowledge/equipment/semiconductor-wafer-prober': {
    title: "Wafer Probers: Why 4 Test Sites Aren't 4× Faster",
    description: 'Four chips tested at once took 6 s, not 4 s, so output rose 2.7 times, not 4. Worked numbers on multisite efficiency and edge touchdowns.',
  },
  '/knowledge/equipment/semiconductor-encapsulation-and-molding-system': {
    title: 'Chip Molding: Why Mold Compound Bends Packages',
    description: 'Cooling 150 °C, 20 mm of mold compound shrinks 36 µm while silicon shrinks 8 µm. Why lower-expansion compounds bend packages less.',
  },
  '/knowledge/processes/ic-design-to-tapeout': {
    title: 'IC Design to Tape-Out: Closing Timing on Every Path',
    description: 'Before tape-out, every path must fit one clock tick. Worked numbers: a 300 ps clock leaves 120 ps for logic, and a 400 ps clock leaves 220 ps.',
  },
  '/knowledge/processes/underfill-molding-and-package-encapsulation': {
    title: 'Underfill: Why Flip-Chip Solder Bumps Crack',
    description: 'Heat bends solder bumps under a flip chip, most at the corners. Worked strain numbers, and why underfill made joints last 9 to 89 times longer.',
  },
  '/knowledge/equipment/euv-and-high-na-euv-lithography-scanner': {
    title: 'High-NA EUV: Finer Lines, Half the Field',
    description: 'Raising numerical aperture from 0.33 to 0.55 prints lines 1.7 times finer and 2.9 times more transistors, but each exposure covers half the area.',
  },
  '/knowledge/concepts/semiconductor-metrology-and-defect-inspection': {
    title: 'Semiconductor Metrology: How Precise Must Tools Be?',
    description: 'A line-width tool may scatter only a fifth of the allowed variation. Worked numbers: 6.5 nm allowed needs 1.3 nm precision, and why that is enough.',
  },
  '/knowledge/equipment/overlay-critical-dimension-and-film-metrology-system': {
    title: 'Overlay, Line-Width and Film Metrology Tools',
    description: 'Overlay tools needed 6.5 nm precision, line-width tools 1.3 nm and gate-oxide thickness 0.0052 nm. Worked numbers from the semiconductor roadmap.',
  },
  '/knowledge/nanotechnology/batch-to-batch-variability': {
    title: 'Nanoparticle Batch-to-Batch Variability, in Numbers',
    description: 'Across 46 batches, one silica’s reactive-oxygen reading swung 12-fold while sizes stayed within 3.6-fold. Why one batch is not the material.',
  },
  '/knowledge/robotics/frames-and-units': {
    title: 'Robot Frames and Units: How a Right Number Goes Wrong',
    description: 'Read a camera frame as the body frame and 2 m ahead becomes 2 m up. Mix pound-force and newtons and every figure is 4.45 times off.',
  },
  '/knowledge/robotics/success-denominators': {
    title: 'Robot Success Rates: Count Every Planned Attempt',
    description: '38 of 40 reads as 95%, but 38 of 50 planned attempts is 76%. And 40 for 40 still allows a 7.5% failure rate. Worked numbers.',
  },
  '/knowledge/robotics/mobility-and-localization': {
    title: 'Robot Odometry Drift: How Small Wheel Errors Grow',
    description: 'A 0.084% wheel size mismatch puts a robot 20 mm off after 4 m, and calibration cut one robot’s error from 317 mm to 21 mm. Worked numbers.',
  },
}

export function searchClickCopy(path: string) {
  return Object.hasOwn(SEARCH_CLICK_PILOT, path) ? SEARCH_CLICK_PILOT[path] : undefined
}

/** Called only after the route's normal existence/release checks. Preserve all URL and policy fields. */
export function searchClickMetadata(path: string, original: Metadata): Metadata {
  const copy = searchClickCopy(path)
  if (!copy) return original
  return {
    ...original,
    title: { absolute: `${copy.title} | Maha` },
    description: copy.description,
    openGraph: { ...original.openGraph, title: copy.title, description: copy.description },
    twitter: { ...original.twitter, title: copy.title, description: copy.description },
  }
}
