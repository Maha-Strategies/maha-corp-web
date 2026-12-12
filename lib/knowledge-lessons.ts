/**
 * Lesson-shaped content for /knowledge pages.
 *
 * Each entry follows the way a Mayon Volcano lesson is built: ask the reader
 * to predict before the reveal, work one example through, label what is
 * established and what is illustrative, and keep a source register. A page
 * written this way can later move into the app as a lesson with little change.
 *
 * Search copy for these paths lives in lib/search-click-pilot.ts.
 */

export type LessonSource = {
  id: string
  title: string
  publisher: string
  url: string
  /** What this source supports on the page, in one sentence. */
  supports: string
}

export type LessonPrediction = {
  prompt: string
  options: string[]
  /** Index into options. */
  answer: number
  reveal: string
}

export type LessonConnection = {
  kind: 'mountain' | 'ai-infrastructure' | 'next'
  title: string
  text: string
  href?: string
  linkLabel?: string
}

export type KnowledgeLesson = {
  path: string
  question: string
  shortAnswer: string
  predictions: LessonPrediction[]
  worked: { title: string; steps: string[]; result: string }
  established: string[]
  illustrative: string[]
  connections: LessonConnection[]
  sources: LessonSource[]
}

const GUM: LessonSource = {
  id: 'jcgm-100-2008',
  title: 'JCGM 100:2008, Guide to the Expression of Uncertainty in Measurement (GUM)',
  publisher: 'Joint Committee for Guides in Metrology (BIPM)',
  url: 'https://www.bipm.org/en/doi/10.59161/jcgm100-2008e',
  supports: 'The law of propagation of uncertainty for independent and correlated inputs.',
}

export const KNOWLEDGE_LESSONS: readonly KnowledgeLesson[] = [
  {
    path: '/knowledge/mathematics/error-function-and-related-integrals',
    question: 'What is the error function?',
    shortAnswer:
      'The error function, erf(x), measures how much of a bell curve lies close to its centre. It is 2/√π times the integral of e^(−t²) from 0 to x, it runs from −1 to 1, and erf(x/√2) is the chance that a normally distributed value lands within x standard deviations of its mean.',
    predictions: [
      {
        prompt: 'About what share of normally distributed measurements fall within one standard deviation of the mean? In error-function terms, that is erf(1/√2).',
        options: ['About 50%', 'About 68%', 'About 95%'],
        answer: 1,
        reveal:
          'erf(1/√2) ≈ 0.683. Two standard deviations give erf(√2) ≈ 0.954, and three give erf(3/√2) ≈ 0.997. The familiar 68–95–99.7 rule is the error function read at three points.',
      },
      {
        prompt: 'A lava flow has stopped moving, and after one hour its cooled crust is 10 cm thick. In the simplest cooling model, how thick is the crust after four hours?',
        options: ['40 cm', '20 cm', '12 cm'],
        answer: 1,
        reveal:
          'About 20 cm. In the half-space cooling model the temperature at depth z after time t is T = T_surface + (T_lava − T_surface) · erf(z / 2√(κt)), where κ is how fast heat spreads through rock. Any chosen temperature moves down in step with √t, so four times the time gives twice the depth.',
      },
    ],
    worked: {
      title: 'Work out erf(1) by hand',
      steps: [
        'Expand e^(−t²) as a series and integrate term by term: erf(x) = (2/√π)(x − x³/3 + x⁵/10 − x⁷/42 + x⁹/216 − …).',
        'At x = 1 the bracket is 1 − 0.33333 + 0.1 − 0.02381 + 0.00463 − 0.00076 + 0.00011 ≈ 0.74684.',
        'Multiply by 2/√π ≈ 1.12838.',
      ],
      result: 'erf(1) ≈ 0.84270, which matches published tables to five places. Libraries use faster approximations, but they are checked against the same value.',
    },
    established: [
      'The definition of erf and the identity erfc(x) = 1 − erf(x) (DLMF 7.2.1 and 7.2.2).',
      'The normal distribution’s cumulative function is Φ(x) = ½(1 + erf(x/√2)).',
      'The half-space cooling solution uses erf(z / 2√(κt)), so cooled depth grows with √t.',
      'The GELU activation is defined as x · Φ(x), which is the error function at work inside neural networks.',
    ],
    illustrative: [
      'The 10 cm crust after one hour is a round number chosen for the example, not a measurement.',
      'Real lava crusts also release heat as crystals form, crack, and are carried by the flow, so they do not follow the simple model exactly.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'The same erf curve describes how a stopped lava flow cools from the top down, which is why its crust thickens quickly at first and then more and more slowly.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'GELU, an activation function used in transformer language models, multiplies each input by the normal distribution’s cumulative function, which is built from erf. Every forward pass through such a model evaluates it millions of times.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Once a value has a spread, the next question is how that spread carries into anything you calculate from it.',
        href: '/knowledge/mathematics/uncertainty-propagation',
        linkLabel: 'Uncertainty propagation',
      },
    ],
    sources: [
      {
        id: 'dlmf-7',
        title: 'DLMF Chapter 7: Error Functions, Dawson’s and Fresnel Integrals',
        publisher: 'National Institute of Standards and Technology',
        url: 'https://dlmf.nist.gov/7',
        supports: 'The definition of erf and erfc and their identities.',
      },
      {
        id: 'sandwell-cooling',
        title: 'Cooling of the Oceanic Lithosphere and Ocean Floor Topography (lecture notes, after Turcotte and Schubert, Geodynamics)',
        publisher: 'David T. Sandwell, Scripps Institution of Oceanography',
        url: 'https://topex.ucsd.edu/pub/sandwell/geodynamics_notes/07_1_lithosphere_cooling.pdf',
        supports: 'The half-space cooling solution with erf and the √(κt) growth of the cooled layer.',
      },
      {
        id: 'gelu-2016',
        title: 'Gaussian Error Linear Units (GELUs)',
        publisher: 'Dan Hendrycks and Kevin Gimpel, arXiv:1606.08415',
        url: 'https://arxiv.org/abs/1606.08415',
        supports: 'The definition of GELU as x · Φ(x).',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/uncertainty-propagation',
    question: 'How do measurement uncertainties combine?',
    shortAnswer:
      'When errors are independent, uncertainties add in quadrature: square each one, add them and take the square root. Two values that are each ±3 give a sum that is about ±4.2, not ±6. If the errors move together, they add directly. For products and quotients, the relative uncertainties combine the same way.',
    predictions: [
      {
        prompt: 'You add two independent measurements, each uncertain by ±3. What is the uncertainty of the sum?',
        options: ['±6', 'About ±4.2', '±3'],
        answer: 1,
        reveal: '√(3² + 3²) = √18 ≈ 4.2. Independent errors partly cancel, so the total grows more slowly than simple addition. Only fully correlated errors give ±6.',
      },
      {
        prompt: 'A plate measures 10.0 ± 0.1 cm by 5.0 ± 0.1 cm, so its area is 50 cm². What is the uncertainty in the area?',
        options: ['About ±0.2 cm²', 'About ±1.1 cm²', 'About ±1.5 cm²'],
        answer: 1,
        reveal: 'The sides are uncertain by 1% and 2%. For a product the relative uncertainties combine in quadrature: √(1² + 2²) ≈ 2.2%, and 2.2% of 50 cm² is about 1.1 cm². Adding 1% and 2% straight would give the ±1.5 answer, which assumes the two errors always push the same way.',
      },
    ],
    worked: {
      title: 'Estimate a volcano’s gas output, with its error bar',
      steps: [
        'Observatories estimate sulfur dioxide output as wind speed times the amount of gas measured across the plume.',
        'Say the wind speed is 8 ± 1 m/s (12.5%) and the gas across the plume is known to 10%.',
        'The relative uncertainties combine as √(12.5² + 10²) ≈ 16%.',
      ],
      result: 'An output of 1,000 tonnes a day should be reported as about 1,000 ± 160 tonnes a day. A change from 1,000 to 1,100 between two days is inside that band, so on its own it is not evidence that the volcano changed.',
    },
    established: [
      'The law of propagation of uncertainty for independent inputs, and the extra covariance term when inputs are correlated (GUM, section 5).',
      'For a proportion p measured on n independent questions, the sampling standard error is √(p(1 − p)/n).',
    ],
    illustrative: [
      'The wind speed, gas amount and 1,000 tonnes a day are example figures, not readings from any volcano.',
      'Real gas surveys have further error sources, such as the plume’s height and the light path, that the example leaves out.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Every reading a volcano observatory publishes, from gas output to ground swelling, comes with an error bar built this way. Reading the bar is how you tell a real change from noise.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'A model that scores 82% on 500 test questions has a sampling uncertainty of about √(0.82 × 0.18 / 500) ≈ 1.7 percentage points. A one-point lead over another model on the same test may be noise, which is why evaluations should report error bars.',
      },
      {
        kind: 'next',
        title: 'See the method at work',
        text: 'Mayon Volcano labels each number as established or illustrative, the same way this page does.',
        href: '/mayon/how-we-check',
        linkLabel: 'How Mayon Volcano checks its facts',
      },
    ],
    sources: [
      GUM,
      {
        id: 'miller-2024',
        title: 'Adding Error Bars to Evals: A Statistical Approach to Language Model Evaluations',
        publisher: 'Evan Miller, arXiv:2411.00640',
        url: 'https://arxiv.org/abs/2411.00640',
        supports: 'Why model evaluation scores need standard errors, and how to compute them.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/modular-arithmetic',
    question: 'What is modular arithmetic?',
    shortAnswer:
      'Modular arithmetic counts in a loop. Two numbers are equal modulo n when they differ by a whole multiple of n, so 100 ≡ 4 (mod 24). You can reduce sums and products at any step and get the same answer, which is what lets computers work with enormous numbers in a fixed range.',
    predictions: [
      {
        prompt: 'It is 9 a.m. What time will it be 100 hours from now?',
        options: ['1 p.m.', '7 a.m.', '9 p.m.'],
        answer: 0,
        reveal: '9 + 100 = 109, and 109 = 4 × 24 + 13. So it is hour 13 of a day four days later: 1 p.m.',
      },
      {
        prompt: 'What is the last digit of 7¹⁰⁰?',
        options: ['1', '3', '7'],
        answer: 0,
        reveal: 'The last digits of 7, 7², 7³ and 7⁴ are 7, 9, 3 and 1, and then the cycle repeats. 100 is a multiple of 4, so 7¹⁰⁰ ends in 1.',
      },
    ],
    worked: {
      title: 'Compute 7¹⁰⁰ mod 10 the way a computer does',
      steps: [
        'Square and reduce at each step: 7² = 49 ≡ 9, 7⁴ ≡ 9² = 81 ≡ 1 (mod 10).',
        'Write 100 = 4 × 25, so 7¹⁰⁰ = (7⁴)²⁵ ≡ 1²⁵ = 1.',
        'The full number 7¹⁰⁰ has 85 digits, but no step needed more than two.',
      ],
      result: 'Repeated squaring with reduction is how digital signatures handle numbers hundreds of digits long in milliseconds.',
    },
    established: [
      'Congruence modulo n respects addition and multiplication, so you can reduce at any step.',
      'The elliptic-curve and RSA signature schemes in the US federal Digital Signature Standard do their arithmetic modulo large numbers.',
    ],
    illustrative: ['The clock and last-digit puzzles are teaching examples.'],
    connections: [
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'The signatures that prove who sent a software update, a web page or a payment request are modular arithmetic on very large numbers. When an AI agent pays for a service, a signature like this is what makes the request checkable.',
      },
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'No volcano lesson fits this one honestly. It belongs on the path to AI infrastructure.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Angles wrap around too, which is the same idea with 360 in place of 24.',
        href: '/knowledge/mathematics/angle-normalization',
        linkLabel: 'Angle normalization',
      },
    ],
    sources: [
      {
        id: 'fips-186-5',
        title: 'FIPS 186-5: Digital Signature Standard (DSS)',
        publisher: 'National Institute of Standards and Technology',
        url: 'https://csrc.nist.gov/pubs/fips/186-5/final',
        supports: 'The approved signature schemes and their modular arithmetic.',
      },
    ],
  },
  {
    path: '/knowledge/physical-ai/what-physical-ai-means',
    question: 'What is physical AI?',
    shortAnswer:
      'Physical AI is the use of learned models to sense and act in the physical world, with real sensors, real time limits and real consequences. It is a way of looking at robotics, not a replacement for it, and everything control engineering knows about feedback and delay still applies.',
    predictions: [
      {
        prompt: 'A robot arm’s camera takes 30 pictures a second, and its learned model needs 50 milliseconds to decide what to do. When the arm starts to move, how out of date can its view of the scene be?',
        options: ['About 17 ms', 'About 50 ms', 'Up to about 83 ms'],
        answer: 2,
        reveal: 'Something can change just after a picture is taken, and the next picture comes 33 ms later. Add the 50 ms the model takes and the arm can be acting on a scene up to about 83 ms old, before any motor delay.',
      },
    ],
    worked: {
      title: 'What 83 milliseconds means on a moving belt',
      steps: [
        'A part on a conveyor moves at 1 metre per second.',
        'In 83 ms it travels 0.083 m.',
        'So the arm aims at a spot the part left about 8 cm earlier, unless the controller predicts where it will be.',
      ],
      result: 'That is why a learned policy still needs a control engineer’s questions: what is the loop delay, what happens if a reading drops out, and how does it behave at the edge of its range.',
    },
    established: [
      'This page defines terms. It makes no claim that any product or architecture works.',
      'Long-range drones have measured gas from volcanoes whose summits are too dangerous to climb, such as Manam in Papua New Guinea (Liu and others, 2020).',
    ],
    illustrative: ['The camera rate, model time and belt speed are example figures.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A drone flying into a volcanic plume runs the same loop of sensing, deciding and acting, with a hard limit on how late it can react.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'A machine that acts in the world needs a record of what it saw and why it acted. Keeping that record checkable is what the Maha Provenance Standard is for.',
        href: '/mps',
        linkLabel: 'The Maha Provenance Standard',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Follow the loop itself: what the machine senses, what it does, and how the two feed each other.',
        href: '/knowledge/physical-ai/perception-action-loops',
        linkLabel: 'Perception–action loops',
      },
    ],
    sources: [
      {
        id: 'liu-2020-manam',
        title: 'Aerial strategies advance volcanic gas measurements at inaccessible, strongly degassing volcanoes',
        publisher: 'E. J. Liu and others, Science Advances (2020)',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7608812',
        supports: 'Long-range drone gas measurements at Manam volcano.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/gamma-function',
    question: 'What is the gamma function, and why is Γ(1/2) equal to √π?',
    shortAnswer:
      'The gamma function extends the factorial from whole numbers to almost every number. For a positive whole number n, Γ(n) = (n − 1)!, and the rule Γ(z + 1) = z Γ(z) carries it between the whole numbers. It is defined everywhere except zero and the negative whole numbers, where it has poles.',
    predictions: [
      {
        prompt: 'Using Γ(n) = (n − 1)!, what is Γ(5)?',
        options: ['5', '24', '120'],
        answer: 1,
        reveal: 'Γ(5) = 4! = 24. The shift by one trips people up: Γ(5) is 4 factorial, not 5 factorial.',
      },
      {
        prompt: 'Factorials of whole numbers are whole numbers. What do you expect Γ(1/2) to be?',
        options: ['Exactly 0.5', 'About 1.77, which is √π', 'Undefined'],
        answer: 1,
        reveal: 'Γ(1/2) = √π ≈ 1.7725. Substituting t = u² turns its integral into the bell-curve integral, whose value is √π. That is why π turns up in so many gamma values.',
      },
    ],
    worked: {
      title: 'Climb from Γ(1/2) to Γ(4.5) with one rule',
      steps: [
        'Start from Γ(0.5) = √π ≈ 1.77245.',
        'Γ(1.5) = 0.5 × Γ(0.5) ≈ 0.88623.',
        'Γ(2.5) = 1.5 × 0.88623 ≈ 1.32934.',
        'Γ(3.5) = 2.5 × 1.32934 ≈ 3.32335.',
        'Γ(4.5) = 3.5 × 3.32335 ≈ 11.63173.',
      ],
      result: 'Γ(4.5) ≈ 11.632, which sits between Γ(4) = 6 and Γ(5) = 24, as a smooth curve through the factorials should.',
    },
    established: [
      'The recurrence Γ(z + 1) = z Γ(z) and the value Γ(1/2) = √π are standard results in NIST’s Digital Library of Mathematical Functions, chapter 5.',
      'The volume of a ball in n dimensions is π^(n/2) rⁿ / Γ(n/2 + 1) (DLMF 5.19.4).',
    ],
    illustrative: ['The worked values are rounded to five decimal places.', 'The ball volumes in the AI example are worked from the formula, not taken from a measured system.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Chances of eruptions are often worked with counting models whose formulas divide by a factorial. The next lesson shows how the incomplete gamma function turns those counts into a probability.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'AI search often compares points in spaces with hundreds of dimensions. The gamma function shows how odd those spaces are: a ball of radius 1 has a volume of about 2.55 in 10 dimensions but only about 0.026 in 20, so almost all the room sits near the edges.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Cut the gamma integral in two and you get the incomplete gamma functions, which answer questions about waiting times.',
        href: '/knowledge/mathematics/incomplete-gamma-functions',
        linkLabel: 'Incomplete gamma functions',
      },
    ],
    sources: [
      {
        id: 'dlmf-5',
        title: 'DLMF Chapter 5, Gamma Function',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/5',
        supports: 'The definition, the recurrence and the value at one half.',
      },
      {
        id: 'dlmf-5-19',
        title: 'DLMF 5.19, Mathematical Applications',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/5.19',
        supports: 'The volume of an n-dimensional ball, equation 5.19.4.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/incomplete-gamma-functions',
    question: 'What do the incomplete gamma functions measure?',
    shortAnswer:
      'The gamma function is an integral from zero to infinity. Stop it at x and you get the lower incomplete gamma function γ(a, x); the rest is the upper one, Γ(a, x). Divided by Γ(a), they become P(a, x) and Q(a, x), which add to 1 and work as probabilities for waiting times and event counts.',
    predictions: [
      {
        prompt: 'With a = 1 the formula simplifies to P(1, x) = 1 − e^(−x). What is P(1, 1)?',
        options: ['0.5', 'About 0.632', '1'],
        answer: 1,
        reveal: 'P(1, 1) = 1 − e^(−1) ≈ 0.632. If events arrive at one per hour on average, there is about a 63% chance the first one comes within the hour.',
      },
      {
        prompt: 'Suppose a volcano averages 2 eruptions a decade, at random times. What is the chance of at most one eruption in the next decade?',
        options: ['About 14%', 'About 41%', 'About 68%'],
        answer: 1,
        reveal: 'The chance is Q(2, 2) = e^(−2) × (1 + 2) ≈ 0.406, so about 41%. The chance of none at all is e^(−2), about 14%. These are example rates, not a forecast for any volcano.',
      },
    ],
    worked: {
      title: 'How likely is it that two events have happened by time 3?',
      steps: [
        'For a whole number a, P(a, x) = 1 − e^(−x) × (1 + x + x²/2! + … up to x^(a−1)/(a−1)!).',
        'With a = 2 and x = 3: P(2, 3) = 1 − e^(−3) × (1 + 3) = 1 − 4e^(−3).',
        'e^(−3) ≈ 0.04979, so 4e^(−3) ≈ 0.19915.',
      ],
      result: 'P(2, 3) ≈ 0.801. With events at one per unit of time, there is about an 80% chance the second has arrived by time 3.',
    },
    established: [
      'The definitions of γ(a, x), Γ(a, x), P(a, x) and Q(a, x), and their finite sums for whole-number a, are in NIST’s Digital Library of Mathematical Functions, chapter 8.',
    ],
    illustrative: [
      'The eruption rate is an example figure, and treating eruptions as random arrivals is a simplifying model.',
      'The failure rate in the AI example is an example figure.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Hazard studies often start from how many eruptions a volcano has had in a known span of years. The incomplete gamma function turns that average into the chance of zero, one or several events in the years ahead, as long as you remember the model behind it.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'If a compute cluster averages 3 hardware failures a week, a week with 6 or more happens about 8% of the time by chance alone. Knowing that keeps an alert from firing on ordinary bad luck.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Set a = 1/2 and the incomplete gamma function becomes the error function, which describes bell curves and cooling lava.',
        href: '/knowledge/mathematics/error-function-and-related-integrals',
        linkLabel: 'The error function',
      },
    ],
    sources: [
      {
        id: 'dlmf-8',
        title: 'DLMF Chapter 8, Incomplete Gamma and Related Functions',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/8',
        supports: 'The definitions, the normalized forms P and Q, and the finite sums for whole-number a.',
      },
    ],
  },
  {
    path: '/knowledge/nanotechnology/what-nanoscale-means',
    question: 'What does nanoscale actually mean?',
    shortAnswer:
      'Nanoscale usually means about 1 to 100 nanometres. That range is a convention that programmes and regulators agreed on, not a line in nature where materials suddenly change.',
    predictions: [
      {
        prompt: 'A sheet of printer paper is about 0.1 mm thick. How many nanometres is that?',
        options: ['About 100', 'About 100,000', 'About 100 million'],
        answer: 1,
        reveal: 'A millimetre is a million nanometres, so 0.1 mm is about 100,000 nm. The whole nanoscale would fit across a sheet of paper a thousand times over.',
      },
      {
        prompt: 'A supplier says its pigment is “nano-free” because the median particle size is 180 nm. Could it still contain nanoscale particles?',
        options: ['No, 180 nm is above the range', 'Yes, quite possibly', 'Only if it is ground down later'],
        answer: 1,
        reveal: 'A median only says half the particles are smaller than 180 nm. Some of that half can be under 100 nm. The useful question is what fraction is below 100 nm, and how it was measured.',
      },
    ],
    worked: {
      title: 'Why smaller particles have so much more surface',
      steps: [
        'For a sphere, surface area per gram is 6 ÷ (density × diameter).',
        'Take a density of 4 g/cm³, which is 4,000,000 g per cubic metre.',
        'At 100 nm (0.0000001 m): 6 ÷ (4,000,000 × 0.0000001) = 15 m² per gram.',
        'At 10 nm: 6 ÷ (4,000,000 × 0.00000001) = 150 m² per gram.',
      ],
      result: 'Ten times smaller means ten times more surface per gram. That is the honest core of “nano is different”: more surface for reactions, not new physics switching on at 100 nm.',
    },
    established: [
      'The US National Nanotechnology Initiative describes nanotechnology as working with matter at roughly 1 to 100 nm.',
      'The USGS describes volcanic ash as fragments from 2 mm down to less than 0.004 mm across.',
      'Chip process names such as “7 nm” do not match the size of the transistor’s main features, which are considerably larger (IEEE Spectrum, 2020).',
    ],
    illustrative: ['The pigment supplier and the particle density are examples.', 'The surface areas assume perfect spheres, not a real powder.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Volcanic ash runs from 2 mm down to particles finer than 4,000 nm. The same questions apply as for any powder: which size, measured how, and what share of the particles is the fine end.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'The chips that run AI are sold by node names like “3 nm”, but those names are labels, not measurements of any one feature. Reading a chip claim well starts with asking which dimension is meant.',
        href: '/knowledge/maps/semiconductor-manufacturing-process-map',
        linkLabel: 'Map of how chips are made',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'See why the same material behaves differently when it is small, starting from the surface arithmetic above.',
        href: '/knowledge/nanotechnology/surface-area-to-volume',
        linkLabel: 'Surface area and size',
      },
    ],
    sources: [
      {
        id: 'nni-about',
        title: 'About Nanotechnology',
        publisher: 'US National Nanotechnology Initiative',
        url: 'https://www.nano.gov/about-nanotechnology',
        supports: 'The working range of about 1 to 100 nm.',
      },
      {
        id: 'usgs-ash',
        title: 'Volcanic Ash',
        publisher: 'US Geological Survey Volcano Hazards Program',
        url: 'https://volcanoes.usgs.gov/volcanic_ash/ash.html',
        supports: 'The size range of volcanic ash.',
      },
      {
        id: 'spectrum-node',
        title: 'A Better Way to Measure Progress in Semiconductors',
        publisher: 'Samuel K. Moore, IEEE Spectrum (July 2020)',
        url: 'https://spectrum.ieee.org/a-better-way-to-measure-progress-in-semiconductors',
        supports: 'Process node names no longer describe a feature size.',
      },
    ],
  },
  {
    path: '/knowledge/computational-architecture/requirements-and-decisions',
    question: 'What is the difference between a requirement, an assumption and a decision?',
    shortAnswer:
      'A requirement records what someone wants. An assumption lets a study go ahead before everything is known. A decision records what an authorized person accepted. Keeping them as separate records stops an old result from quietly passing a new target.',
    predictions: [
      {
        prompt: 'An owner asks for 300 lux at desks. A daylight study assumes the office is used 9 to 5. A reviewer accepts 280 lux in one corner. Which of these is the decision?',
        options: ['The 300 lux target', 'The 9-to-5 schedule', 'Accepting 280 lux in the corner'],
        answer: 2,
        reveal: 'The target is a requirement, the schedule is an assumption, and only the reviewer’s acceptance is a decision. Each needs its own owner and date.',
      },
      {
        prompt: 'The study passed at 320 lux against the 300 lux target. Then the target rises to 350 lux. What is the old result now?',
        options: ['Still a pass', 'A fail', 'A pass against the old target, and untested against the new one'],
        answer: 2,
        reveal: 'The result tested revision 1 of the requirement. Against revision 2 it is untested, and calling it either a pass or a fail would rewrite what was actually checked.',
      },
    ],
    worked: {
      title: 'The three records for the daylight example',
      steps: [
        'Requirement REQ-07, revision 1: 300 lux at desk height, set by the owner.',
        'Assumption ASM-03: the office is used from 9 to 5, set by the study team.',
        'Result RES-12: 320 lux median, tested against REQ-07 revision 1 using ASM-03.',
        'REQ-07 moves to revision 2 at 350 lux, so RES-12 shows as untested for revision 2.',
      ],
      result: 'Anyone reading the file later can see what was wanted, what was assumed, what was tested and what is still open.',
    },
    established: [
      'Requirements engineering is a recognized life-cycle process with its own international standard, ISO/IEC/IEEE 29148:2018.',
    ],
    illustrative: [
      'The record layout and identifiers are a Maha workflow proposal, not a professional approval process.',
      'The lux figures are examples, not a daylight study.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'At Mayon, earthquake counts and gas readings are observations, and the alert level is a decision issued by the Philippine volcano agency, PHIVOLCS. Mayon Volcano keeps the same line between what was measured and what someone decided.',
        href: '/mayon/how-we-check',
        linkLabel: 'How Mayon Volcano checks its facts',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'An AI agent’s test result should be tied to the exact model and prompt version it tested, just as a lux result is tied to a requirement revision. The Maha Provenance Standard tags each claim with where it came from.',
        href: '/mps',
        linkLabel: 'The Maha Provenance Standard',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'A model check can show a condition holds in the model. Whether that meets a legal code is a separate question.',
        href: '/knowledge/computational-architecture/model-checking-and-compliance',
        linkLabel: 'Model checking is not code compliance',
      },
    ],
    sources: [
      {
        id: 'iso-29148',
        title: 'ISO/IEC/IEEE 29148:2018, Systems and software engineering: Requirements engineering',
        publisher: 'International Organization for Standardization',
        url: 'https://www.iso.org/standard/72089.html',
        supports: 'Requirements engineering as a defined life-cycle process.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/bayesian-updating',
    question: 'How does Bayesian updating change a belief when new evidence arrives?',
    shortAnswer:
      'You start with a prior: how likely each possibility seemed before the evidence. You weigh each one by how likely the evidence would be if it were true, then rescale so the chances add up to 1. The result, the posterior, becomes the prior for the next piece of evidence.',
    predictions: [
      {
        prompt: 'A test catches 90% of faulty chips and wrongly flags 5% of good ones. Only 1% of chips are faulty. A chip is flagged. How likely is it to be faulty?',
        options: ['About 90%', 'About 50%', 'About 15%'],
        answer: 2,
        reveal: 'Out of 10,000 chips, 100 are faulty and 90 of them get flagged. Of the 9,900 good ones, 495 get flagged too. So only 90 of 585 flags are real, about 15%. When the thing you test for is rare, most flags are false.',
      },
      {
        prompt: 'You start with no idea of a success rate, so every rate seems equally likely. Then you see 3 successes in 4 tries. What is your updated best estimate of the rate?',
        options: ['0.75', 'About 0.67', '0.5'],
        answer: 1,
        reveal: 'With a flat start, the updated estimate is (successes + 1) ÷ (tries + 2) = 4 ÷ 6 ≈ 0.67. It sits a little below the raw 0.75 because four tries are not much evidence.',
      },
    ],
    worked: {
      title: 'One new reading during volcanic unrest',
      steps: [
        'Prior: during this kind of unrest, suppose 10% of episodes end in an eruption within a month.',
        'Evidence: a jump in gas output. Suppose it shows up in 60% of episodes that end in eruption and in 10% of those that do not.',
        'Eruption branch: 0.10 × 0.60 = 0.06. No-eruption branch: 0.90 × 0.10 = 0.09.',
        'Rescale: 0.06 ÷ (0.06 + 0.09) = 0.40.',
      ],
      result: 'One reading moves the chance from 10% to 40%. That is a big change, and it is still more likely than not that no eruption follows.',
    },
    established: [
      'Volcanologists have built eruption forecasts as Bayesian event trees that combine prior beliefs, models, monitoring data and past eruptions (Marzocchi, Sandri and Selva, 2008).',
    ],
    illustrative: ['All the rates in the chip test and the volcano example are example figures, not measurements.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Eruption forecasting tools such as BET_EF update the chance of an eruption as monitoring data comes in, branch by branch: unrest, then magma on the move, then an eruption.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'A filter that screens AI agent payments for fraud meets the chip-test problem. If fraud is rare, even a good filter flags mostly honest payments, so the flag rate alone says little until you know the base rate.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'A probability is only useful if it is honest. See how to check whether forecasts of 70% come true about 70% of the time.',
        href: '/knowledge/mathematics/calibration-and-reliability',
        linkLabel: 'Calibration and reliability',
      },
    ],
    sources: [
      {
        id: 'marzocchi-2008',
        title: 'BET_EF: a probabilistic tool for long- and short-term eruption forecasting',
        publisher: 'W. Marzocchi, L. Sandri and J. Selva, Bulletin of Volcanology (2008)',
        url: 'https://link.springer.com/doi/10.1007/s00445-007-0157-y',
        supports: 'A Bayesian event tree for eruption forecasting that combines priors, models and monitoring data.',
      },
      {
        id: 'nist-handbook',
        title: 'NIST/SEMATECH e-Handbook of Statistical Methods',
        publisher: 'National Institute of Standards and Technology',
        url: 'https://www.itl.nist.gov/div898/handbook/',
        supports: 'General reference for the statistical methods on this page.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/calibration-and-reliability',
    question: 'What does it mean for a forecast to be calibrated?',
    shortAnswer:
      'A forecaster is calibrated when the things they call 70% likely happen about 70% of the time, and the same for every other level. Calibration is checked over many forecasts, never from one.',
    predictions: [
      {
        prompt: 'A forecaster said “70% chance” 50 times, and the event happened 20 times. What does that suggest?',
        options: ['Well calibrated', 'Overconfident', 'Underconfident'],
        answer: 1,
        reveal: '20 out of 50 is 40%, well below the 70% claimed. The forecaster sounds surer than the results justify, which is overconfidence.',
      },
      {
        prompt: 'When large modern neural networks give a confidence score, how does it tend to compare with how often they are right?',
        options: ['It tends to be too low', 'It tends to match', 'It tends to be too high'],
        answer: 2,
        reveal: 'Guo and others (2017) found that modern neural networks, unlike those from a decade earlier, are poorly calibrated and usually overconfident. A simple fix, temperature scaling, works surprisingly well on most datasets.',
      },
    ],
    worked: {
      title: 'Read a reliability table and its calibration error',
      steps: [
        'Said 60%, 100 times: happened 58 times (58%), a gap of 2 points.',
        'Said 80%, 200 times: happened 150 times (75%), a gap of 5 points.',
        'Said 90%, 300 times: happened 255 times (85%), a gap of 5 points.',
        'Weight each gap by how often it was used: (100 × 2 + 200 × 5 + 300 × 5) ÷ 600 = 4.5.',
      ],
      result: 'The expected calibration error is 4.5 points, and every gap points the same way: this forecaster is a little overconfident.',
    },
    established: [
      'Modern neural networks are poorly calibrated, and temperature scaling is surprisingly effective at fixing that on most datasets (Guo and others, 2017).',
    ],
    illustrative: ['The forecast counts in the predictions and the reliability table are example figures.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'An eruption forecast of 10% is only useful if, over many such forecasts, about one in ten is followed by an eruption. Because eruptions are rare, checking that takes a long record, which is why forecasters publish their methods.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'When an AI system reports a confidence score, a person or another agent decides what to do with it. If the score is overconfident, every rule built on it, such as “act alone above 90%”, acts more often than it should.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Calibration can drift over time. See how to tell a real shift in a series from ordinary noise.',
        href: '/knowledge/mathematics/change-point-detection',
        linkLabel: 'Change-point detection',
      },
    ],
    sources: [
      {
        id: 'guo-2017',
        title: 'On Calibration of Modern Neural Networks',
        publisher: 'C. Guo, G. Pleiss, Y. Sun and K. Q. Weinberger, ICML (2017)',
        url: 'https://arxiv.org/abs/1706.04599',
        supports: 'Modern neural networks are poorly calibrated; temperature scaling helps.',
      },
      {
        id: 'nist-handbook',
        title: 'NIST/SEMATECH e-Handbook of Statistical Methods',
        publisher: 'National Institute of Standards and Technology',
        url: 'https://www.itl.nist.gov/div898/handbook/',
        supports: 'General reference for the statistical methods on this page.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/change-point-detection',
    question: 'How do you tell when a series has really shifted, not just wobbled?',
    shortAnswer:
      'Compare new readings with a baseline and ask how often noise alone would produce them. One odd reading rarely proves a shift. A run of small deviations in the same direction often does, and methods such as CUSUM are built to add those up.',
    predictions: [
      {
        prompt: 'A sensor averages 100, with readings usually within about 5 either way (a standard deviation of 5). It reads 106 once. Has the level shifted?',
        options: ['Yes, it is above 105', 'Not on that reading alone', 'The sensor is broken'],
        answer: 1,
        reveal: '106 is only 1.2 standard deviations above the average. Noise alone gives a reading that high about one time in nine.',
      },
      {
        prompt: 'Then it reads 104 ten times in a row. Each reading on its own is ordinary. Taken together?',
        options: ['Still just noise', 'Strong sign of a shift', 'Impossible to say'],
        answer: 1,
        reveal: 'The average of ten readings wobbles much less than one reading: its spread is 5 ÷ √10 ≈ 1.6. An average of 104 is 2.5 of those spreads above 100, which noise rarely produces.',
      },
    ],
    worked: {
      title: 'Run a CUSUM on six readings',
      steps: [
        'Target 100. To catch a shift of about 5, subtract a slack of half that, 2.5, from each excess.',
        'Keep a running total S that never drops below zero: S = max(0, S + reading − 102.5). Raise an alarm when S passes 10, a threshold chosen for this example.',
        'Readings 104, 103, 105, 104, 106 add 1.5, 0.5, 2.5, 1.5 and 3.5, so S runs 1.5, 2.0, 4.5, 6.0, 9.5.',
        'The sixth reading, 104, adds 1.5 and S reaches 11.0.',
      ],
      result: 'The alarm sounds on the sixth reading, though no single reading was unusual.',
    },
    established: [
      'CUSUM charts are more efficient than standard control charts at detecting small shifts in the mean of a process (NIST/SEMATECH e-Handbook, section 6.3.2.3).',
    ],
    illustrative: ['The sensor readings, slack and alarm threshold are example figures.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Before an eruption, earthquake counts or gas output can creep up slowly. A method that adds up small, steady rises can flag that drift sooner than waiting for one dramatic reading.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'After a model update, an error rate or response time can drift up by a little each day. A CUSUM-style check catches that sooner than an alert that waits for one bad day.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Change points sit inside time series. See the models that describe how a series moves when nothing has changed.',
        href: '/knowledge/mathematics/time-series-models',
        linkLabel: 'Time-series models',
      },
    ],
    sources: [
      {
        id: 'nist-cusum',
        title: 'CUSUM Control Charts, section 6.3.2.3',
        publisher: 'NIST/SEMATECH e-Handbook of Statistical Methods',
        url: 'https://itl.nist.gov/div898/handbook/pmc/section3/pmc323.htm',
        supports: 'How a CUSUM chart works and why it detects small shifts better.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/angle-normalization',
    question: 'How do you keep angles in one range without breaking the maths?',
    shortAnswer:
      'Pick one range, such as 0° up to 360°, and wrap every angle into it. Then take care with differences and averages: they need the shortest turn around the circle, not plain subtraction.',
    predictions: [
      {
        prompt: 'A heading changes from 350° to 10°. What is the turn?',
        options: ['−340°', '+20°', '+360°'],
        answer: 1,
        reveal: 'Going clockwise from 350° past north to 10° is a 20° turn. Plain subtraction gives −340°, which would send a drone or robot the long way round.',
      },
      {
        prompt: 'What is the average direction of 350° and 10°?',
        options: ['180°', '0°', '360° is undefined'],
        answer: 1,
        reveal: 'Both point close to north, so the average is 0°. Averaging the numbers gives 180°, due south. Averaging directions needs their sine and cosine, not their raw values.',
      },
    ],
    worked: {
      title: 'Wrap −450° into the range 0° to 360°',
      steps: [
        'Many programming languages keep the sign on remainders, so −450 % 360 gives −90.',
        'Add 360: −90 + 360 = 270.',
        'Take the remainder again so that already-positive angles stay in range: 270 % 360 = 270.',
      ],
      result: 'The formula ((a % 360) + 360) % 360 wraps any angle, negative or not. −450° becomes 270°.',
    },
    established: [
      'The International Astronomical Union’s SOFA library provides standard routines that normalize angles into 0 to 2π and into −π to +π.',
    ],
    illustrative: ['The headings and wind directions are example figures.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Ash forecasts depend on wind direction. Winds from 350° and from 10° both blow from the north, and averaging them as plain numbers would send the forecast ash the wrong way.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'A robot or drone that turns by plain subtraction can spin 340° instead of 20°. Wrapping angles properly is one of the small details a physical AI system has to get right.',
        href: '/knowledge/physical-ai/perception-action-loops',
        linkLabel: 'Perception–action loops',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Angles that wrap are a case of something larger: quantities that repeat. See how period and phase work.',
        href: '/knowledge/mathematics/periodic-functions-and-phase',
        linkLabel: 'Periodic functions and phase',
      },
    ],
    sources: [
      {
        id: 'iau-sofa',
        title: 'Standards of Fundamental Astronomy',
        publisher: 'International Astronomical Union',
        url: 'https://www.iausofa.org/',
        supports: 'Standard angle-normalization routines used in astronomy software.',
      },
    ],
  },
  {
    path: '/knowledge/physical-ai/perception-action-loops',
    question: 'Why doesn’t accuracy on a dataset predict how a robot behaves?',
    shortAnswer:
      'A robot is a loop, not a pipeline. What it does changes what it sees next, so small mistakes can lead it into situations its training data never showed. Accuracy measured on a fixed dataset leaves that out.',
    predictions: [
      {
        prompt: 'A model makes the right call on 99% of frames in a test set. Running live for 100 steps, where any one mistake can throw it off course, what is the chance of getting through with no mistakes?',
        options: ['About 99%', 'About 63%', 'About 37%'],
        answer: 2,
        reveal: '0.99 multiplied by itself 100 times is about 0.37. Small error rates add up quickly when every step depends on the last.',
      },
      {
        prompt: 'A robot learned by copying an expert. After a small slip, it is in a position the expert never was in. What tends to happen next?',
        options: ['It recovers the way the expert would', 'It can make bigger mistakes, since it never saw this', 'Nothing changes'],
        answer: 1,
        reveal: 'The robot now meets situations its own actions created, which its training never covered. Ross, Gordon and Bagnell (2011) built their DAgger method around exactly this problem.',
      },
    ],
    worked: {
      title: 'Train where the robot actually goes',
      steps: [
        'Round 1: train the policy on the expert’s demonstrations.',
        'Run that policy and record the situations it actually reaches, slips included.',
        'Ask the expert what they would do in each of those situations, and add the answers to the training data.',
        'Retrain and repeat, so the data keeps catching up with where the robot really goes.',
      ],
      result: 'This is the idea behind DAgger: judge and train the policy on the situations its own actions create, not only on the expert’s.',
    },
    established: [
      'A policy trained on an expert’s demonstrations meets, when it runs, the situations its own actions produce, and DAgger trains for that (Ross, Gordon and Bagnell, 2011).',
    ],
    illustrative: ['The 99% accuracy and 100-step run are example figures, and real errors are not always independent.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A drone sampling a volcanic plume gets pushed by a gust, and its next view is one no training flight showed. That is when a closed-loop test matters more than a dataset score.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Testing an AI system that acts needs a loop too: a harness where its choices change what it sees next. This section includes a small runnable example of that kind of test.',
        href: '/knowledge/physical-ai/evaluation-fixture-example',
        linkLabel: 'See the evaluation example',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'See how robots learn from people showing them what to do, and where that goes wrong.',
        href: '/knowledge/physical-ai/learning-from-demonstration',
        linkLabel: 'Learning from demonstration',
      },
    ],
    sources: [
      {
        id: 'ross-2011',
        title: 'A Reduction of Imitation Learning and Structured Prediction to No-Regret Online Learning',
        publisher: 'S. Ross, G. Gordon and J. A. Bagnell (2011)',
        url: 'https://arxiv.org/abs/1011.0686',
        supports: 'The induced-distribution problem in imitation learning and the DAgger method.',
      },
    ],
  },
  {
    path: '/knowledge/nanotechnology/surface-area-to-volume',
    question: 'Why does the same material behave differently when it is small?',
    shortAnswer:
      'Cut something into smaller pieces and its total surface grows, while its volume stays the same. Surfaces are where dissolving, reacting and sticking happen, so a fine powder can act very differently from a solid lump of the same material.',
    predictions: [
      {
        prompt: 'You cut a 1 cm cube into 1 mm cubes. By how much does the total surface area grow?',
        options: ['It stays the same', '10 times', '1,000 times'],
        answer: 1,
        reveal: 'You get 1,000 small cubes, each with 0.06 cm² of surface, so 60 cm² in all against the original 6 cm². Ten times smaller pieces give ten times the surface.',
      },
      {
        prompt: 'A powder has ten times more surface per gram than a coarser one of the same material. Is it ten times more reactive or harmful?',
        options: ['Yes, exactly ten times', 'Not necessarily', 'No, size never matters'],
        answer: 1,
        reveal: 'Geometry gives you the area, not the chemistry. Surface coatings, clumping and what the material is made of decide how it behaves.',
      },
    ],
    worked: {
      title: 'Keep cutting one cubic centimetre',
      steps: [
        'As one 1 cm cube: 6 cm² of surface.',
        'As 1 mm cubes: 60 cm².',
        'As 1 micrometre cubes: 60,000 cm², which is 6 m².',
        'As 100 nm cubes: 600,000 cm², which is 60 m², about the floor of a small flat.',
      ],
      result: 'The volume never changes, but the surface grows in step with how finely you cut. That is the arithmetic behind “small is different”.',
    },
    established: [
      'The US National Nanotechnology Initiative states that matter at the nanoscale can behave differently from the same material in bulk.',
      'The surface figures follow from geometry alone.',
    ],
    illustrative: ['The cubes are ideal shapes; real powders have rough, porous and clumped particles.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'The finest volcanic ash has the most surface per gram, which gives volcanic gases and acids the most room to cling to it. That is one reason fine ash gets close attention after an eruption.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Cooling the chips that run AI is a surface problem too. Finer channels give a liquid coolant more wall to pull heat from, which is the idea behind direct-to-silicon liquid cooling.',
        href: '/knowledge/concepts/direct-to-silicon-liquid-cooling',
        linkLabel: 'Direct-to-silicon liquid cooling',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Surface area is only useful if you can measure it. See what each measurement method actually sees.',
        href: '/knowledge/nanotechnology/characterisation-what-each-method-sees',
        linkLabel: 'What each method sees',
      },
    ],
    sources: [
      {
        id: 'nni-about',
        title: 'About Nanotechnology',
        publisher: 'US National Nanotechnology Initiative',
        url: 'https://www.nano.gov/about-nanotechnology',
        supports: 'Matter at the nanoscale can behave differently from bulk material.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/time-series-models',
    question: 'How do you model a series of readings taken over time?',
    shortAnswer:
      'Readings taken over time are not independent: today depends on yesterday, and many series have trends and weekly or yearly cycles. A time-series model separates those parts so a forecast can say where the series is heading and how sure it is.',
    predictions: [
      {
        prompt: 'Website visits rise on weekdays and drop at weekends. Which simple forecast for next Monday usually does better?',
        options: ['Yesterday’s value (a Sunday)', 'Last Monday’s value', 'The average of all days'],
        answer: 1,
        reveal: 'When a weekly cycle dominates, last Monday is the closest match. Yesterday was a Sunday, the low point of the cycle.',
      },
      {
        prompt: 'In a series where each day keeps 80% of the previous day’s gap from the average, today is 10 above average. About how far above will it be in three days?',
        options: ['Still 10', 'About 5', 'Back to 0'],
        answer: 1,
        reveal: '10 × 0.8 × 0.8 × 0.8 ≈ 5.1. The gap fades step by step rather than vanishing at once. This is an autoregressive model of order one.',
      },
    ],
    worked: {
      title: 'Forecast with simple exponential smoothing',
      steps: [
        'Start with a level of 100 and a smoothing weight of 0.3: new level = 0.3 × reading + 0.7 × old level.',
        'Reading 110: 0.3 × 110 + 0.7 × 100 = 103.',
        'Reading 104: 0.3 × 104 + 0.7 × 103 = 103.3.',
        'Reading 120: 0.3 × 120 + 0.7 × 103.3 = 108.31.',
      ],
      result: 'The forecast for the next reading is about 108.3. The jump to 120 moved it, but only part of the way, because one reading might be noise.',
    },
    established: [
      'Exponential smoothing and Box–Jenkins models are standard time-series methods, described in the NIST/SEMATECH e-Handbook, section 6.4.',
    ],
    illustrative: ['The visit counts, the 80% carry-over and the readings are example figures.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Daily gas or earthquake counts at a volcano have trends, noise and gaps. Smoothing them before reading a trend stops one busy day from looking like a turning point.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Demand for AI computing follows daily and weekly cycles. Forecasting it is how operators decide how much capacity to keep ready, and when to run large jobs.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Cycles are central to time series. See how period, frequency and phase describe them.',
        href: '/knowledge/mathematics/periodic-functions-and-phase',
        linkLabel: 'Periodic functions and phase',
      },
    ],
    sources: [
      {
        id: 'nist-time-series',
        title: 'Introduction to Time Series Analysis, section 6.4',
        publisher: 'NIST/SEMATECH e-Handbook of Statistical Methods',
        url: 'https://www.itl.nist.gov/div898/handbook/pmc/section4/pmc4.htm',
        supports: 'Exponential smoothing and Box–Jenkins time-series models.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/periodic-functions-and-phase',
    question: 'What do period, frequency, amplitude and phase mean?',
    shortAnswer:
      'A repeating pattern has a period (how long one cycle takes), a frequency (how many cycles fit in a unit of time), an amplitude (how far it swings) and a phase (where in the cycle it is at a given moment).',
    predictions: [
      {
        prompt: 'The main ocean tide repeats about every 12.42 hours. How many cycles is that per day?',
        options: ['About 0.5', 'About 1.93', 'About 12.4'],
        answer: 1,
        reveal: 'Frequency is one over the period: 24 ÷ 12.42 ≈ 1.93 cycles a day. That is why high tide comes a little later each day.',
      },
      {
        prompt: 'Two signals repeat every 12 hours, and one peaks 3 hours after the other. What is the phase difference?',
        options: ['3°', '90°', '270°'],
        answer: 1,
        reveal: '3 hours is a quarter of a 12-hour cycle, and a full cycle is 360°, so the gap is 90°.',
      },
    ],
    worked: {
      title: 'Read a daily cycle from its formula',
      steps: [
        'Take y = 2 × sin(2π × t ÷ 24), with t in hours. The amplitude is 2 and the period is 24 hours.',
        'At t = 6: sin(π ÷ 2) = 1, so y = 2, the peak.',
        'At t = 18: sin(3π ÷ 2) = −1, so y = −2, the trough.',
        'At t = 30: the cycle has repeated, so y = 2 again.',
      ],
      result: 'Once you know the period and phase, you know where the cycle will be at any hour, and anything left over is the part worth investigating.',
    },
    established: [
      'Period, frequency, amplitude and phase are standard terms for describing cycles in time-series analysis (NIST/SEMATECH e-Handbook).',
    ],
    illustrative: ['The daily formula and the 3-hour offset are example figures. The 12.42-hour tide is the main lunar tide, rounded.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Instruments on a volcano warm in the sun and cool at night, so many readings carry a 24-hour cycle. Removing that cycle first keeps a daily swing from being mistaken for unrest.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Data centre demand and electricity prices both follow daily cycles. Knowing their phase lets an operator schedule heavy training jobs for the cheap, quiet hours.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'A phase wraps around like an angle. See how to keep angles in range without errors.',
        href: '/knowledge/mathematics/angle-normalization',
        linkLabel: 'Angle normalization',
      },
    ],
    sources: [
      {
        id: 'nist-handbook',
        title: 'NIST/SEMATECH e-Handbook of Statistical Methods',
        publisher: 'National Institute of Standards and Technology',
        url: 'https://www.itl.nist.gov/div898/handbook/',
        supports: 'Standard terms and methods for cycles in time series.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/exponential-and-logarithmic-integrals',
    question: 'What is the exponential integral E₁(x), and where does it turn up?',
    shortAnswer:
      'The exponential integral E₁(x) adds up e^(−t)/t from x out to infinity. It has no formula in elementary functions, it blows up like −ln x as x shrinks to zero, and it falls off like e^(−x)/x for large x. Hydrologists know it as the well function, which tells how far the water table drops around a pumped well.',
    predictions: [
      {
        prompt: 'As x gets close to zero, what happens to E₁(x)?',
        options: ['It levels off at 1', 'It grows without limit, about like −ln x', 'It falls to 0'],
        answer: 1,
        reveal:
          'It grows without limit, but slowly. Near zero, E₁(x) ≈ −0.5772 − ln x + x, so E₁(0.01) ≈ 4.038. The 0.5772 is Euler’s constant, and the whole singular part sits in the logarithm.',
      },
      {
        prompt: 'For large x, e^(−x)/x is a quick estimate of E₁(x). At x = 5, is it too high or too low?',
        options: ['Too high', 'Exactly right', 'Too low'],
        answer: 0,
        reveal:
          'Too high. e^(−5)/5 ≈ 0.00135, while E₁(5) ≈ 0.00115, so the shortcut is about 17% high at x = 5. It improves as x grows, because the next correction is a factor of about (1 − 1/x).',
      },
    ],
    worked: {
      title: 'Work out E₁(0.1) from its series',
      steps: [
        'Use E₁(x) = −0.57722 − ln x + x − x²/4 + x³/18 − …, the same series hydrologists use for the well function W(u).',
        '−0.57722 − ln(0.1) = −0.57722 + 2.30259 = 1.72537.',
        'Add x: 1.72537 + 0.1 = 1.82537.',
        'Subtract x²/4 = 0.0025: 1.82287.',
        'Add x³/18 ≈ 0.00006: 1.82292.',
      ],
      result: 'E₁(0.1) ≈ 1.8229. For small x the series settles in a few terms, so the hard part is only the logarithm.',
    },
    established: [
      'E₁ is defined as the integral of e^(−t)/t from x to infinity, and E₁(x) = Ein(x) − ln x − γ, where γ is Euler’s constant (DLMF 6.2.1 and 6.2.4).',
      'The Theis equation gives the drawdown around a pumped well as s = Q/(4πT) · W(u), with W(u) given by the series used above (Texas Water Development Board).',
      'In the mathematics literature the well function W(u) is the exponential integral E₁(u) (Kumbhakar and Singh, 2023).',
    ],
    illustrative: ['The worked values are rounded to five decimal places.', 'E₁(5) and E₁(0.01) were checked with a standard numerical library.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Towns on volcanic slopes often draw water from wells in porous volcanic rock. The well function says how far the water level falls with distance and time, so one well’s pumping can be checked against its neighbours.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Data centres that cool with groundwater or ground loops face the same question: how far does one borehole affect the next? The exponential integral gives the first estimate before a site is drilled.',
        href: '/knowledge/concepts/direct-to-silicon-liquid-cooling',
        linkLabel: 'Direct-to-silicon liquid cooling',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'The exponential integral is a close relative of the incomplete gamma function. Both belong to one larger family of functions.',
        href: '/knowledge/mathematics/confluent-hypergeometric-functions',
        linkLabel: 'Confluent hypergeometric functions',
      },
    ],
    sources: [
      {
        id: 'dlmf-6-2',
        title: 'DLMF 6.2, Exponential and Logarithmic Integrals: Definitions',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/6.2',
        supports: 'The definition of E₁ and its relation to the logarithm and Euler’s constant.',
      },
      {
        id: 'twdb-theis',
        title: 'Theis Equation: Drawdown vs Time',
        publisher: 'Texas Water Development Board',
        url: 'https://www.twdb.texas.gov/groundwater/models/analytical/index.asp',
        supports: 'The Theis drawdown equation and the series for the well function W(u).',
      },
      {
        id: 'kumbhakar-singh-2023',
        title: 'Full-Range Approximation for the Theis Well Function Using Ramanujan’s Series and Bounds for the Exponential Integral',
        publisher: 'Kumbhakar and Singh, arXiv 2303.16871',
        url: 'https://arxiv.org/abs/2303.16871',
        supports: 'That the well function W(u) is the exponential integral E₁(u).',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/confluent-hypergeometric-functions',
    question: 'What is the confluent hypergeometric function M(a, b, z)?',
    shortAnswer:
      'M(a, b, z), also called Kummer’s function, is one power series with two dials, a and b. Turn the dials and it becomes the exponential function, the error function, the incomplete gamma function or a Bessel function. Learn this one series and many special functions become cases of it.',
    predictions: [
      {
        prompt: 'The series is M(a, b, z) = 1 + (a/b) z + (a(a+1))/(b(b+1)) · z²/2! + … What is M(1, 1, z)?',
        options: ['1', 'e^z', 'z'],
        answer: 1,
        reveal: 'With a = b every ratio is 1, leaving 1 + z + z²/2! + z³/3! + …, which is e^z. DLMF lists it as 13.6.1, the first special case.',
      },
      {
        prompt: 'If a = −2, what happens to the series M(−2, 1, z)?',
        options: ['It never ends', 'It stops after the z² term', 'It is undefined'],
        answer: 1,
        reveal:
          'The factor (a + 2) is zero from the z³ term on, so every later term vanishes. M(−2, 1, z) = 1 − 2z + z²/2, a quadratic. When a is zero or a negative whole number, the series ends and M is a polynomial.',
      },
    ],
    worked: {
      title: 'Sum M(1, 2, 1) by hand',
      steps: [
        'With a = 1 and b = 2, each coefficient (1)ₙ/(2)ₙ is n!/(n + 1)! = 1/(n + 1).',
        'So M(1, 2, z) = 1 + z/2! + z²/3! + z³/4! + …',
        'At z = 1: 1 + 0.5 + 0.16667 + 0.04167 + 0.00833 ≈ 1.71667 after five terms.',
        'The exact sum is (e¹ − 1)/1 ≈ 1.71828.',
      ],
      result: 'M(1, 2, 1) = e − 1 ≈ 1.71828, and five terms already get within 0.1%.',
    },
    established: [
      'M(a, b, z) is defined by Kummer’s series, which converges for every complex z but does not exist when b is zero or a negative whole number (DLMF 13.2.2).',
      'Special cases include M(a, a, z) = e^z (13.6.1), the incomplete gamma function through M(a, a + 1, −z) (13.6.5) and the error function through M(1/2, 3/2, −z²) (13.6.7).',
    ],
    illustrative: ['The worked sum is rounded to five decimal places.', 'The link to the incomplete gamma lesson repeats that lesson’s figure, P(2, 3) ≈ 0.801, which also follows from 13.6.5.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'The chance of a set number of eruptions in a stretch of time, from the incomplete gamma lesson, is this same function with a and b set one apart. The waiting-time answer of 0.801 for P(2, 3) comes out of M(2, 3, −3).',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Scientific code calls this function through library routines such as hyp1f1. A good check of any such routine is to feed it parameters near the values where the series fails, b close to 0 or −1, and confirm it warns rather than returning a confident wrong number.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Some quantities have no series this tidy. The length of an ellipse needs a new kind of integral.',
        href: '/knowledge/mathematics/elliptic-integrals',
        linkLabel: 'Elliptic integrals',
      },
    ],
    sources: [
      {
        id: 'dlmf-13-2',
        title: 'DLMF 13.2, Confluent Hypergeometric Functions: Definitions and Basic Properties',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/13.2',
        supports: 'Kummer’s series, where it converges and the values of b where it fails.',
      },
      {
        id: 'dlmf-13-6',
        title: 'DLMF 13.6, Confluent Hypergeometric Functions: Relations to Other Functions',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/13.6',
        supports: 'The special cases: the exponential, incomplete gamma and error functions.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/elliptic-integrals',
    question: 'What are elliptic integrals, and why does a pendulum need one?',
    shortAnswer:
      'Elliptic integrals are integrals that no elementary formula can finish. The complete ones, K(k) and E(k), give the exact period of a pendulum that swings wide and the exact perimeter of an ellipse. They can be worked out very fast with the arithmetic-geometric mean.',
    predictions: [
      {
        prompt: 'A pendulum is let go from 90°, level with its pivot. Compared with the small-swing formula 2π√(L/g), its period is:',
        options: ['The same', 'About 18% longer', 'About twice as long'],
        answer: 1,
        reveal:
          'About 18% longer. The exact period is 4√(L/g) · K(k) with k = sin(45°) ≈ 0.7071, and K(0.7071) ≈ 1.8541. The ratio to the small-swing formula is 2K/π ≈ 1.180.',
      },
      {
        prompt: 'An ellipse has semi-axes 2 and 1. Is its perimeter π × (2 + 1) ≈ 9.42?',
        options: ['Yes, exactly', 'No, it is a little more, about 9.69', 'No, it is 12'],
        answer: 1,
        reveal:
          'The perimeter is 4a · E(k) with k² = 1 − b²/a² = 0.75, which gives 4 × 2 × 1.2111 ≈ 9.688. The simple average-radius guess is about 3% short.',
      },
    ],
    worked: {
      title: 'Compute K(0.7071) with the arithmetic-geometric mean',
      steps: [
        'Start with a = 1 and g = √(1 − k²) = 0.70711.',
        'Step 1: a = (1 + 0.70711)/2 = 0.85355, g = √(1 × 0.70711) = 0.84090.',
        'Step 2: a = 0.84723, g = √(0.85355 × 0.84090) = 0.84720.',
        'Step 3: both agree at 0.847213. This is the mean M.',
        'K = π / (2M) = 3.14159 / 1.69443 ≈ 1.85407.',
      ],
      result: 'Three steps give K to six figures, because each step roughly doubles the number of correct digits.',
    },
    established: [
      'K(k) = π / (2M(1, √(1 − k²))), and the arithmetic-geometric mean converges quadratically (DLMF 19.8.5 and 19.8.1).',
      'The perimeter of an ellipse with semi-axes a > b is 4a E(k) with k² = 1 − b²/a² (DLMF 19.9.9).',
      'A pendulum released from angle α has period 4K(sin(α/2)) in units where √(L/g) = 1 (DLMF 22.19).',
    ],
    illustrative: ['The worked values are rounded. K and E were checked with a standard numerical library.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Early seismometers on volcanoes were pendulums. Because the period grows with the swing, an instrument only keeps a steady period while its swings stay small, which is why designers kept them tiny.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'The arithmetic-geometric mean is a lesson in picking the right algorithm. A plain series for K needs dozens of terms near k = 1, while the mean needs a handful. In large simulations that choice changes the compute bill, not just the answer.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'The Airy function describes what happens where a wave turns back, and its starting values come from the gamma function.',
        href: '/knowledge/mathematics/airy-functions',
        linkLabel: 'Airy functions',
      },
    ],
    sources: [
      {
        id: 'dlmf-19-8',
        title: 'DLMF 19.8, Elliptic Integrals: Quadratic Transformations',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/19.8',
        supports: 'The arithmetic-geometric mean formula for K and its quadratic convergence.',
      },
      {
        id: 'dlmf-19-9',
        title: 'DLMF 19.9, Elliptic Integrals: Inequalities',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/19.9',
        supports: 'The perimeter of an ellipse, equation 19.9.9.',
      },
      {
        id: 'dlmf-22-19',
        title: 'DLMF 22.19, Jacobian Elliptic Functions: Physical Applications',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/22.19',
        supports: 'The period of a pendulum of finite swing in terms of K.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/airy-functions',
    question: 'What is the Airy function, and what does it describe?',
    shortAnswer:
      'The Airy function Ai(x) solves w″ = x w. On one side of zero it oscillates and on the other it fades away, so it describes what happens where a wave turns back: the faint bands inside a rainbow, and a quantum particle in a steady field. George Airy introduced it to explain the rainbow.',
    predictions: [
      {
        prompt: 'For large positive x, what does Ai(x) do?',
        options: ['Keeps oscillating', 'Fades towards zero', 'Grows quickly'],
        answer: 1,
        reveal:
          'It fades towards zero very fast. Its partner Bi(x) is the one that grows. That split is why a computer can get one of them right and lose the other to rounding.',
      },
      {
        prompt: 'For negative x, Ai(x) oscillates. As x goes further below zero, do the waves get longer or shorter?',
        options: ['Longer', 'Shorter', 'They stay the same'],
        answer: 1,
        reveal: 'Shorter. Near x the local wavelength is about 2π/√|x|, so the farther from the turning point, the tighter the waves, like the bands just inside a rainbow’s bright arc.',
      },
    ],
    worked: {
      title: 'Get Ai(0) and Ai(0.1) from the gamma function',
      steps: [
        'Ai(0) = 1 / (3^(2/3) · Γ(2/3)) = 1 / (2.08008 × 1.35412) ≈ 0.35503.',
        'Ai′(0) = −1 / (3^(1/3) · Γ(1/3)) = −1 / (1.44225 × 2.67894) ≈ −0.25882.',
        'Near zero, Ai(x) ≈ Ai(0)(1 + x³/6) + Ai′(0)(x + x⁴/12).',
        'At x = 0.1: 0.35503 × 1.00017 − 0.25882 × 0.10001 ≈ 0.35509 − 0.02588.',
      ],
      result: 'Ai(0.1) ≈ 0.32920. The starting values come straight from the gamma function lesson.',
    },
    established: [
      'Ai solves w″ = z w, all its solutions are entire, and Ai(0) and Ai′(0) are given in terms of Γ(2/3) and Γ(1/3) (DLMF 9.2.1 and 9.2.3 to 9.2.6).',
      'The rainbow’s scattering amplitude is written with Ai, following Airy’s original analysis, and the exact quantum solution for a particle in a uniform field uses Ai (DLMF 9.16).',
    ],
    illustrative: ['The worked values are rounded to five decimal places and were checked with a standard numerical library.', 'The wavelength rule of thumb is an approximation that improves away from zero.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'After rain over the slopes, look just inside a rainbow’s bright arc for faint extra bands. Simple ray optics cannot explain them. The Airy function can, and that is the problem Airy solved.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'A particle in a steady field is the textbook case whose exact solution is Ai. Chip designers meet the same idea when a strong electric field holds electrons against a surface inside a transistor.',
        href: '/knowledge/maps/semiconductor-manufacturing-process-map',
        linkLabel: 'Semiconductor manufacturing map',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Airy functions are close cousins of Bessel functions, which describe vibrating drums and waves in pipes.',
        href: '/knowledge/mathematics/bessel-functions',
        linkLabel: 'Bessel functions',
      },
    ],
    sources: [
      {
        id: 'dlmf-9-2',
        title: 'DLMF 9.2, Airy Functions: Differential Equation',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/9.2',
        supports: 'The equation, its standard solutions and their values at zero.',
      },
      {
        id: 'dlmf-9-16',
        title: 'DLMF 9.16, Airy Functions: Physical Applications',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/9.16',
        supports: 'The rainbow and the quantum particle in a uniform field.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/hypergeometric-function',
    question: 'What is the hypergeometric function ₂F₁(a, b; c; z)?',
    shortAnswer:
      'The Gauss hypergeometric function ₂F₁(a, b; c; z) is a power series with three dials. It converges inside |z| < 1, and with the right settings it becomes a logarithm, an arcsine, a Legendre function or an elliptic integral. Most of the special functions in this course are cases of it or of its confluent cousin.',
    predictions: [
      {
        prompt: 'For which values of z does the plain series for ₂F₁ converge, in general?',
        options: ['Every z', 'Only where |z| < 1', 'Only for positive z'],
        answer: 1,
        reveal: 'Inside the unit circle. Beyond it the function still exists, but you reach it by transforming z, not by summing the series.',
      },
      {
        prompt: 'With a = 1, b = 1 and c = 2, the series is 1 + z/2 + z²/3 + z³/4 + … Which familiar function is that?',
        options: ['e^z', '−ln(1 − z)/z', '1/(1 − z)'],
        answer: 1,
        reveal: 'Multiply by z and you get z + z²/2 + z³/3 + …, the series for −ln(1 − z). So ₂F₁(1, 1; 2; z) = −ln(1 − z)/z, which is DLMF 15.4.1.',
      },
    ],
    worked: {
      title: 'Sum ₂F₁(1, 1; 2; 0.5) and watch how slowly it settles',
      steps: [
        'The terms are 0.5ⁿ/(n + 1): 1, 0.25, 0.08333, 0.03125, 0.0125, 0.00521, …',
        'After 4 terms: 1.36458. After 6 terms: 1.38229. After 8 terms: 1.38550.',
        'The exact value is −ln(0.5)/0.5 = 2 ln 2 ≈ 1.38629.',
      ],
      result: 'Eight terms still miss in the fourth digit at z = 0.5, and it gets worse towards z = 1. That is why good software transforms z before it sums anything.',
    },
    established: [
      '₂F₁ is defined by Gauss’s series, which converges for |z| < 1, and ₂F₁(1, 1; 2; z) = −z⁻¹ ln(1 − z) (DLMF 15.2 and 15.4.1).',
      'At z = 1 the series has a closed value in gamma functions, Gauss’s sum, when c − a − b is positive (DLMF 15.4).',
    ],
    illustrative: ['The partial sums are rounded to five decimal places.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'This function sits at the top of the family tree for the course. The bell curve behind measurement error, the eruption-count probabilities and the wave shapes in the Airy and Bessel lessons all sit inside it or its confluent cousin.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'The slow sum above is a small version of a common failure. Code that sums a series where it converges slowly burns compute and still returns a poor number. The fix is to change the problem first, as libraries do here with DLMF’s transformations.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Legendre polynomials are a special case of this function, and they describe gravity around a buried mass.',
        href: '/knowledge/mathematics/legendre-functions',
        linkLabel: 'Legendre functions',
      },
    ],
    sources: [
      {
        id: 'dlmf-15-2',
        title: 'DLMF 15.2, Hypergeometric Function: Definitions and Analytical Properties',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/15.2',
        supports: 'Gauss’s series and where it converges.',
      },
      {
        id: 'dlmf-15-4',
        title: 'DLMF 15.4, Hypergeometric Function: Special Cases',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/15.4',
        supports: 'The logarithm case 15.4.1 and Gauss’s sum at z = 1.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/bessel-functions',
    question: 'What are Bessel functions, and where do they come from?',
    shortAnswer:
      'Bessel functions are the waves of round things. They solve the equation you get when a wave or heat problem has circular symmetry, so they describe a vibrating round plate, sound in a pipe and light in an optical fibre. J₀(x) looks like a cosine whose swings shrink as x grows.',
    predictions: [
      {
        prompt: 'J₀(x) wiggles like a cosine. As x grows, what happens to the height of its swings?',
        options: ['It stays the same', 'It shrinks, roughly like 1/√x', 'It grows'],
        answer: 1,
        reveal: 'It shrinks. For large x, J₀(x) ≈ √(2/(πx)) · cos(x − π/4). The energy of a circular wave spreads over a growing ring, so its height falls.',
      },
      {
        prompt: 'J₀ first crosses zero at about x = 2.405. Make a round membrane twice as wide, with the same tension. Its lowest note is:',
        options: ['Twice as high', 'Half the frequency, an octave lower', 'Unchanged'],
        answer: 1,
        reveal: 'The edge must sit at a zero of J₀, so the wave number is 2.405 divided by the radius. Double the radius and the frequency halves, which is one octave down.',
      },
    ],
    worked: {
      title: 'Work out J₀(1) from its series',
      steps: [
        'J₀(x) = 1 − (x/2)² + (x/2)⁴/(2!)² − (x/2)⁶/(3!)² + …',
        'At x = 1: 1 − 0.25 = 0.75.',
        'Add (0.5)⁴/(2!)² = 0.0625/4 = 0.015625: 0.765625.',
        'Subtract (0.5)⁶/36 ≈ 0.000434: 0.765191.',
        'Add (0.5)⁸/576 ≈ 0.0000068: 0.765198.',
      ],
      result: 'J₀(1) ≈ 0.76520. Near zero the series settles quickly; for large x, the shrinking-cosine form above is the better tool.',
    },
    established: [
      'Bessel’s equation and the series for J_ν are given in DLMF 10.2, and the first zero of J₀ is 2.40483 (DLMF 10.21).',
      'Bessel functions are central to the analysis of microwave and optical transmission in waveguides, including fibre, and to the oscillations of a circular plate (DLMF 10.73).',
    ],
    illustrative: [
      'The worked values are rounded and were checked with a standard numerical library.',
      'The membrane prediction uses the ideal drumhead model; real drums add stiffness and air loading.',
      'The crater lake example uses the classic model of standing waves in a round, flat-bottomed basin.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A round crater lake can slosh back and forth in slow standing waves. In the simple model of a circular basin, the shape of each sloshing pattern is a Bessel function, and its period follows from the lake’s size and depth.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Racks in a data centre talk over optical fibre. The way light fills a fibre’s round core is described by Bessel functions, which is how designers choose a core size that carries one clean mode over long links.',
        href: '/knowledge/maps/semiconductor-manufacturing-process-map',
        linkLabel: 'Semiconductor manufacturing map',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Bessel functions handle circles. For spheres, such as the Earth, you need Legendre functions.',
        href: '/knowledge/mathematics/legendre-functions',
        linkLabel: 'Legendre functions',
      },
    ],
    sources: [
      {
        id: 'dlmf-10-2',
        title: 'DLMF 10.2, Bessel and Hankel Functions: Definitions',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/10.2',
        supports: 'Bessel’s equation and the series for J.',
      },
      {
        id: 'dlmf-10-21',
        title: 'DLMF 10.21, Bessel Functions: Zeros',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/10.21',
        supports: 'The zeros of J₀, the first being 2.40483.',
      },
      {
        id: 'dlmf-10-73',
        title: 'DLMF 10.73, Bessel Functions: Physical Applications',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/10.73',
        supports: 'Uses in waveguides and optical fibre, and the oscillations of a circular plate.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/legendre-functions',
    question: 'What are Legendre polynomials, and why do they matter?',
    shortAnswer:
      'Legendre polynomials P₀, P₁, P₂, … are a family of polynomials on −1 to 1 that do not overlap with each other. They describe how gravity or electric pull changes with direction around a mass, they pick the best sample points for numerical integration, and one kind of neural network uses them to remember a sliding window of time.',
    predictions: [
      {
        prompt: 'P₂(x) = (3x² − 1)/2. What is P₂(1), and what do you expect Pₙ(1) to be for any n?',
        options: ['0 for every n', '1 for every n', 'n for every n'],
        answer: 1,
        reveal: 'P₂(1) = (3 − 1)/2 = 1, and every Legendre polynomial equals 1 at x = 1. That is the standard way they are scaled.',
      },
      {
        prompt: 'With only two sample points, you can integrate any cubic from −1 to 1 exactly, if you pick the points well. Where do they go?',
        options: ['At ±0.5', 'At ±0.577, the zeros of P₂', 'At ±1'],
        answer: 1,
        reveal:
          'At ±1/√3 ≈ ±0.577, where P₂ is zero, each with weight 1. Try x²: 2 × (1/3) = 2/3, the exact integral. This is Gauss–Legendre quadrature, and n points handle polynomials up to degree 2n − 1.',
      },
    ],
    worked: {
      title: 'Get P₃(0.5) from the three-term rule',
      steps: [
        'Use (n + 1) Pₙ₊₁(x) = (2n + 1) x Pₙ(x) − n Pₙ₋₁(x), starting from P₀ = 1 and P₁ = x.',
        'At x = 0.5: P₀ = 1 and P₁ = 0.5.',
        'n = 1: 2 P₂ = 3 × 0.5 × 0.5 − 1, so P₂ = −0.125.',
        'n = 2: 3 P₃ = 5 × 0.5 × (−0.125) − 2 × 0.5 = −1.3125, so P₃ = −0.4375.',
        'Check with the formula P₃(x) = (5x³ − 3x)/2 = (0.625 − 1.5)/2 = −0.4375.',
      ],
      result: 'P₃(0.5) = −0.4375. The rule needs no powers of x, which keeps it stable when n is large.',
    },
    established: [
      'Pₙ(1) = 1, the three-term recurrence, and the generating function (1 − 2xz + z²)^(−1/2) = Σ Pₙ(x) zⁿ are standard (DLMF 18.6, 18.9 and 18.12.11).',
      'Gauss quadrature places its points at the zeros of the orthogonal polynomial; for the Legendre case those are the zeros of Pₙ (DLMF 3.5).',
      'Legendre Memory Units use Legendre polynomials to represent a sliding window of past input, and outperformed equally sized LSTMs on the tasks reported (Voelker, Kajić and Eliasmith, NeurIPS 2019).',
    ],
    illustrative: ['The buried-mass example is a geometry explanation, not a survey result.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Gravity surveys on volcanoes look for small changes as magma moves underground. The generating function above is exactly how the pull of a buried mass is split into parts by direction, which is why a gravity reading depends on where you stand as well as how deep the mass is.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Legendre Memory Units are a recurrent network that keeps a running summary of recent input as Legendre coefficients. The paper reports faster training and much larger memory capacity than LSTMs of the same size.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'The Riemann zeta function adds up powers of whole numbers, and it hides a surprise about π.',
        href: '/knowledge/mathematics/riemann-zeta-function',
        linkLabel: 'Riemann zeta function',
      },
    ],
    sources: [
      {
        id: 'dlmf-18-12',
        title: 'DLMF 18.12, Orthogonal Polynomials: Generating Functions',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/18.12',
        supports: 'The Legendre generating function, equation 18.12.11.',
      },
      {
        id: 'dlmf-3-5',
        title: 'DLMF 3.5, Quadrature',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/3.5',
        supports: 'Gauss quadrature and its use of orthogonal-polynomial zeros.',
      },
      {
        id: 'voelker-2019-lmu',
        title: 'Legendre Memory Units: Continuous-Time Representation in Recurrent Neural Networks',
        publisher: 'Voelker, Kajić and Eliasmith, NeurIPS 2019',
        url: 'https://papers.nips.cc/paper/2019/hash/952285b9b7e7a1be5aa7849f32ffff05-Abstract.html',
        supports: 'How LMUs use Legendre polynomials and the results they report.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/riemann-zeta-function',
    question: 'What is the Riemann zeta function, and why is ζ(2) = π²/6?',
    shortAnswer:
      'The Riemann zeta function ζ(s) adds 1 + 1/2ˢ + 1/3ˢ + … For s = 2 the total is π²/6 ≈ 1.645, a result Euler found in the 1730s. For s = 1 the sum never settles. Extended to complex s, zeta carries a famous open question about how prime numbers are spread out.',
    predictions: [
      {
        prompt: 'What does 1 + 1/2 + 1/3 + 1/4 + … add up to?',
        options: ['About 2', 'About 3', 'It grows without limit'],
        answer: 2,
        reveal: 'It grows without limit, but very slowly: the first 100 terms give only about 5.19. That is ζ(1), the one place where zeta has a pole.',
      },
      {
        prompt: 'Now square each denominator: 1 + 1/4 + 1/9 + 1/16 + … What is the total?',
        options: ['About 1.64', 'Exactly 2', 'It grows without limit'],
        answer: 0,
        reveal: 'About 1.6449, which is π²/6. A circle constant turning up in a sum of whole numbers is the surprise that made Euler famous.',
      },
    ],
    worked: {
      title: 'Get ζ(2) to five figures from five terms',
      steps: [
        'Add the first five terms: 1 + 0.25 + 0.11111 + 0.0625 + 0.04 = 1.46361.',
        'The rest of the sum, from 6 on, is about 1/N − 1/(2N²) + 1/(6N³) with N = 5.',
        'That is 0.2 − 0.02 + 0.00133 = 0.18133.',
        'Total: 1.46361 + 0.18133 = 1.64494.',
      ],
      result: 'π²/6 = 1.64493. Five terms plus a tail estimate do what thousands of terms alone would need.',
    },
    established: [
      'ζ(s) is defined by the series Σ n⁻ˢ for Re s > 1 and has a single pole at s = 1 (DLMF 25.2).',
      'ζ(2) = π²/6 (DLMF 25.6).',
    ],
    illustrative: [
      'The tail estimate is the start of the Euler–Maclaurin formula, used here without proof.',
      'The worked values are rounded to five decimal places.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'No volcano lesson needs the zeta function, and this page does not pretend one does. The tail trick in the worked example, estimating what is left instead of adding it all, is still a useful habit with any long run of readings.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'The prime numbers that zeta describes are the raw material of public-key cryptography, which signs the payments that AI agents make. The modular arithmetic lesson shows the arithmetic those signatures run on.',
        href: '/knowledge/mathematics/modular-arithmetic',
        linkLabel: 'Modular arithmetic',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Go back to where the course began: the gamma function, which zeta is tied to by Riemann’s functional equation.',
        href: '/knowledge/mathematics/gamma-function',
        linkLabel: 'Gamma function',
      },
    ],
    sources: [
      {
        id: 'dlmf-25-2',
        title: 'DLMF 25.2, Riemann Zeta Function: Definition and Expansions',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/25.2',
        supports: 'The series definition and the pole at s = 1.',
      },
      {
        id: 'dlmf-25-6',
        title: 'DLMF 25.6, Riemann Zeta Function: Integer Arguments',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/25.6',
        supports: 'The value ζ(2) = π²/6.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/orthogonal-polynomials',
    question: 'What does it mean for two polynomials to be orthogonal?',
    shortAnswer:
      'Two polynomials are orthogonal on an interval when you multiply them, weight the product by a chosen function, and the area comes out to zero. The weight is part of the definition: the same pair can be orthogonal under one weight and not under another. Families built this way can be generated one after another by a short recurrence.',
    predictions: [
      {
        prompt: 'On −1 to 1, with every point weighted equally, are the polynomials 1 and x orthogonal?',
        options: ['Yes', 'No', 'Only near zero'],
        answer: 0,
        reveal: 'Their product is x, and the area under x from −1 to 1 is zero, because the negative half cancels the positive half. So 1 and x are orthogonal under equal weight.',
      },
      {
        prompt: 'The Chebyshev polynomial T₂ is 2x² − 1. Is it orthogonal to 1 on −1 to 1 with equal weight?',
        options: ['Yes', 'No, the weight has to change', 'Every polynomial is orthogonal to 1'],
        answer: 1,
        reveal: 'With equal weight the area under 2x² − 1 is 4/3 − 2 = −2/3, not zero. Chebyshev polynomials are orthogonal under the weight 1/√(1 − x²), which leans on the ends of the interval. Orthogonality always comes with its weight.',
      },
    ],
    worked: {
      title: 'Build the next Legendre polynomial and check it',
      steps: [
        'Legendre polynomials use equal weight on −1 to 1. Start from P₀ = 1 and P₁ = x.',
        'The recurrence is (n + 1)Pₙ₊₁ = (2n + 1)x Pₙ − n Pₙ₋₁. With n = 1: 2P₂ = 3x · x − 1, so P₂ = (3x² − 1)/2.',
        'Check against 1: the area under (3x² − 1)/2 from −1 to 1 is (2 − 2)/2 = 0. Against x the product is odd, so that area is zero too.',
        'Check its size: the area under P₂² is (9 · 2/5 − 6 · 2/3 + 2)/4 = 0.4, which matches the table value 2/(2n + 1) = 2/5.',
      ],
      result: 'The recurrence produced a polynomial orthogonal to everything before it, with the size the reference table gives. That is the whole working method: pick the weight, then let the recurrence do the rest.',
    },
    established: [
      'Orthogonality is defined against a weight that must be non-negative, with positive total area and finite moments (DLMF 18.2).',
      'Legendre polynomials have weight 1 on −1 to 1 and size 2/(2n + 1); Chebyshev T has weight (1 − x²)^(−1/2) on the same interval (DLMF Table 18.3.1).',
      'The Legendre recurrence coefficients are (2n + 1)/(n + 1), 0 and n/(n + 1) (DLMF Table 18.9.1).',
    ],
    illustrative: [
      'The tilt-record example on the mountain describes the general use of orthogonal polynomials in least-squares fitting, not a specific monitoring method at Mayon.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Fitting a smooth trend through a noisy record, such as a tiltmeter reading on a volcano’s flank, is a least-squares job. With polynomials made orthogonal over the data points, adding one more term leaves the terms already fitted unchanged.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Legendre Memory Units keep a running summary of recent input as a set of Legendre coefficients. Because the polynomials are orthogonal, each coefficient holds its own part of the recent signal.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Legendre polynomials are one family among the Legendre functions, which describe how a pull changes with direction.',
        href: '/knowledge/mathematics/legendre-functions',
        linkLabel: 'Legendre functions',
      },
    ],
    sources: [
      {
        id: 'dlmf-18-2',
        title: 'DLMF §18.2 General Orthogonal Polynomials',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/18.2',
        supports: 'The definition of orthogonality against a weight and the conditions on the weight.',
      },
      {
        id: 'dlmf-18-3',
        title: 'DLMF §18.3 Definitions (classical orthogonal polynomials)',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/18.3',
        supports: 'The intervals, weights and sizes for Legendre and Chebyshev polynomials.',
      },
      {
        id: 'dlmf-18-9',
        title: 'DLMF §18.9 Recurrence Relations and Derivatives',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/18.9',
        supports: 'The three-term recurrence and its Legendre coefficients.',
      },
      {
        id: 'voelker-2019-lmu',
        title: 'Legendre Memory Units: Continuous-Time Representation in Recurrent Neural Networks',
        publisher: 'Voelker, Kajić and Eliasmith, NeurIPS 2019',
        url: 'https://papers.nips.cc/paper/2019/hash/952285b9b7e7a1be5aa7849f32ffff05-Abstract.html',
        supports: 'That Legendre Memory Units represent a window of input with Legendre polynomials.',
      },
    ],
  },
  {
    path: '/knowledge/nanotechnology/quantum-confinement',
    question: 'Why does a smaller quantum dot glow a bluer colour?',
    shortAnswer:
      'In a crystal only a few nanometres across, an electron is squeezed into a space smaller than it naturally spreads out. Squeezing raises its energy, so the gap the light has to jump widens as the crystal shrinks. A wider gap means bluer light. The same model also lets people work out a dot’s size from its colour, which is useful but rests on the model being right.',
    predictions: [
      {
        prompt: 'Louis Brus compared cadmium sulphide particles about 4.5 nm and about 12.5 nm across. Which absorbed bluer light?',
        options: ['The 4.5 nm particles', 'The 12.5 nm particles', 'Both the same'],
        answer: 0,
        reveal: 'The smaller particles absorbed bluer light. The Nobel committee’s summary of the 2023 chemistry prize describes exactly this result.',
      },
      {
        prompt: 'In the simplest model, an electron sits in a box. If the box is made half as wide, what happens to its squeezing energy?',
        options: ['It halves', 'It doubles', 'It goes up four times'],
        answer: 2,
        reveal: 'The energy grows as one over the width squared, so half the width gives four times the energy. That steep rise is why a few nanometres make a visible colour difference.',
      },
    ],
    worked: {
      title: 'Squeeze an electron in a box',
      steps: [
        'The lowest energy in a one-dimensional box of width L is h²/(8mL²). For a free electron that is about 0.376 eV when L is 1 nm.',
        'At 10 nm it is 0.0038 eV. At 5 nm it is 0.015 eV. At 2.5 nm it is 0.060 eV: each halving multiplies it by four.',
        'Brus’s particles differ in size by 12.5/4.5, so in this simple picture the smaller one carries (12.5/4.5)² ≈ 7.7 times the squeezing energy.',
        'Real crystals give their electrons a lighter effective mass than a free electron, which makes the shift larger than these numbers.',
      ],
      result: 'Size enters as one over size squared, which is why shrinking a dot moves its colour toward blue so strongly. Running the sum backwards, from colour to size, only works if the model fits the material.',
    },
    established: [
      'Smaller quantum dot particles absorb and emit bluer light, and size can be tuned to set the colour (Nobel Prize in Chemistry 2023, popular information).',
      'Ferreira and colleagues give a size-dependent band gap formula for colloidal nanocrystals and use it to recover sizes from optical spectra, checked against microscopy.',
    ],
    illustrative: [
      'The box numbers use a free electron in one dimension to show the scaling; they are not a prediction for any particular material.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Volcano observatories also measure something they cannot touch through light. A spectrometer driven under a gas plume records how much ultraviolet light sulfur dioxide absorbs, and a model turns that into an amount of gas.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Chip factories rely on the same habit. An optical inspector reports a signal from a defect it cannot resolve, and only a model or a closer look turns that signal into a size.',
        href: '/knowledge/equipment/optical-patterned-wafer-inspection-system',
        linkLabel: 'Optical wafer inspection',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'A size worked out from colour is one kind of measurement. See what each other method actually sees.',
        href: '/knowledge/nanotechnology/characterisation-what-each-method-sees',
        linkLabel: 'What each method sees',
      },
    ],
    sources: [
      {
        id: 'nobel-2023-chemistry',
        title: 'Popular information: The Nobel Prize in Chemistry 2023',
        publisher: 'The Nobel Prize',
        url: 'https://www.nobelprize.org/prizes/chemistry/2023/popular-information/',
        supports: 'Smaller particles absorb bluer light, the Brus particle sizes, and colour set by size.',
      },
      {
        id: 'ferreira-confinement',
        title: 'Size-dependent bandgap and particle size distribution of colloidal semiconductor nanocrystals',
        publisher: 'Ferreira et al., arXiv 1710.01376',
        url: 'https://arxiv.org/abs/1710.01376',
        supports: 'A size-dependent band gap model and its use to infer size from spectra.',
      },
      {
        id: 'usgs-gas-math',
        title: 'Gas math: how we know how much sulfur dioxide volcanoes emit',
        publisher: 'US Geological Survey',
        url: 'https://www.usgs.gov/media/images/gas-math-how-we-know-how-much-sulfur-dioxide-volcanoes-emit',
        supports: 'Sulfur dioxide in a plume is measured by the ultraviolet light it absorbs along a spectrometer traverse.',
      },
    ],
  },
  {
    path: '/knowledge/equipment/optical-patterned-wafer-inspection-system',
    question: 'How can a wafer inspector flag a defect smaller than it can see?',
    shortAnswer:
      'An optical inspector scans whole wafers fast with light. Light cannot show detail much smaller than about half its wavelength, but a tiny particle still scatters light, so the tool can say “something is here” without showing what it is. Most of what it flags turns out to be harmless, so a slower review tool looks at a sample before anyone acts.',
    predictions: [
      {
        prompt: 'An inspector uses light 266 nm long through a lens with a numerical aperture of 0.9. What is the smallest detail it can resolve?',
        options: ['About 15 nm', 'About 150 nm', 'About 1,000 nm'],
        answer: 1,
        reveal: 'Abbe’s formula gives 266 / (2 × 0.9) ≈ 148 nm. A defect far smaller than that can still scatter enough light to be detected, but its shape cannot be imaged.',
      },
      {
        prompt: 'The inspector flags 2,000 candidates on a wafer. Past reviews show 95 in 100 are harmless. You review 40 at random. How many real defects do you expect to see?',
        options: ['About 38', 'About 2', 'None'],
        answer: 1,
        reveal: 'Five in 100 are real, so about 2 of the 40. Most candidates are what engineers call nuisance, which is why the share of nuisance matters as much as sensitivity.',
      },
    ],
    worked: {
      title: 'Turn a candidate count into a review plan',
      steps: [
        'The wafer shows 2,000 candidates, and the nuisance share is 95%, so about 100 are real.',
        'A review tool that looks at 40 candidates per wafer sees about 2 real ones.',
        'To see 20 real defects you would review about 400 candidates.',
        'Cutting the nuisance share to 80% means 40 reviews show about 8 real defects, four times as much learning for the same review time.',
      ],
      result: 'Sensitivity finds candidates; the nuisance share decides how much review time it takes to learn anything from them.',
    },
    established: [
      'Lateral resolution in optical imaging is d = λ/(2NA) by Abbe’s formula (Leica Microsystems).',
      'KLA describes inspection and review tools as used to identify, locate, characterise, review and analyse defects, and says yields become more sensitive to defect size and density as design rules shrink.',
    ],
    illustrative: [
      'The 266 nm wavelength, the 0.9 aperture, the 2,000 candidates and the 95% nuisance share are round numbers chosen for the arithmetic, not a specific tool’s figures.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Volcano monitoring has the same sorting job. Instruments record many small earthquakes, and observatories weigh them with gas and ground-swelling readings before they raise an alert, rather than acting on one count.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Every accelerator chip that trains or runs AI models passes inspection between its layers. See where inspection sits in the full chain of steps.',
        href: '/knowledge/maps/semiconductor-manufacturing-process-map',
        linkLabel: 'Semiconductor process map',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'A defect on the mask is copied onto every chip printed from it. See how masks are written.',
        href: '/knowledge/equipment/electron-beam-mask-writer',
        linkLabel: 'Electron-beam mask writer',
      },
    ],
    sources: [
      {
        id: 'leica-resolution',
        title: 'Microscope Resolution: Concepts, Factors and Calculation',
        publisher: 'Leica Microsystems',
        url: 'https://www.leica-microsystems.com/science-lab/microscope-resolution-concepts-factors-and-calculation/',
        supports: 'Abbe’s lateral resolution formula d = λ/(2NA).',
      },
      {
        id: 'kla-2024-10k',
        title: 'Annual Report: Process Control and Yield Management',
        publisher: 'KLA',
        url: 'https://ir.kla.com/sec-filings/all-sec-filings/content/0000319201-24-000021/klac-20240630.htm',
        supports: 'What inspection and review tools do, and why defect size and density matter more as features shrink.',
      },
    ],
  },
  {
    path: '/knowledge/equipment/electron-beam-mask-writer',
    question: 'Why does one error on a mask cost more than one error on a wafer?',
    shortAnswer:
      'A mask is the master pattern that a lithography scanner projects, shrunk four times, onto wafer after wafer. An error on one wafer stays on that wafer. An error on the mask is printed into every field of every wafer exposed with it. That is why masks are written with electron beams and inspected before use.',
    predictions: [
      {
        prompt: 'A scanner shrinks the mask image four times onto the wafer. A line meant to be 40 nm wide on the wafer is how wide on the mask?',
        options: ['10 nm', '40 nm', '160 nm'],
        answer: 2,
        reveal: '40 × 4 = 160 nm. The shrink makes the mask easier to write than the wafer feature, and it also shrinks small mask errors, but it does not remove them.',
      },
      {
        prompt: 'A newer mask writer exposes 262,144 small beams at once. Does a more complicated, curvy pattern take it much longer to write?',
        options: ['Yes, much longer', 'About the same time', 'It cannot write curves'],
        answer: 1,
        reveal: 'Its maker reports that throughput is independent of pattern complexity, because it exposes pixel by pixel. Older shaped-beam writers needed far more shots for complex patterns, and the most complex masks took more than 30 hours.',
      },
    ],
    worked: {
      title: 'Follow one mask error across the factory',
      steps: [
        'One full scanner field is 26 × 33 mm, which is 858 mm².',
        'A 300 mm wafer has an area of about 70,700 mm², room for at most about 82 field-sized areas, and fewer whole fields because of the round edge.',
        'If the mask is used on 1,000 wafers, a defect inside the field is printed tens of thousands of times.',
        'The same defect caught on the mask before use costs one repair or one rewrite.',
      ],
      result: 'Mask writing and mask inspection carry so much weight because an error made once is copied everywhere the mask is used.',
    },
    established: [
      'ASML’s TWINSCAN NXT:2050i uses 4X reduction projection optics, a 26 × 33 mm field and reaches production resolution down to 40 nm.',
      'JEOL’s JBX-3200MVS uses a variable-shaped 50 kV electron beam for mask making.',
      'IMS Nanofabrication’s MBMW-101 uses 262,144 beams in parallel, with throughput independent of pattern complexity; the paper reports conventional shaped-beam write times beyond 30 hours for the most complex masks.',
    ],
    illustrative: ['The 1,000 wafers per mask is a round number for the arithmetic; real mask lifetimes vary by product and layer.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'No volcano lesson matches this one directly. The nearest is the habit Mayon Volcano teaches throughout: check a source once, carefully, before trusting every copy of it.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'The chips that train and run AI models are printed from masks like these, one mask per patterned layer. See where mask making sits at the start of the chain.',
        href: '/knowledge/maps/semiconductor-manufacturing-process-map',
        linkLabel: 'Semiconductor process map',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Before a mask goes to the factory, it is inspected for the defects it would otherwise copy.',
        href: '/knowledge/equipment/reticle-and-photomask-inspection-system',
        linkLabel: 'Reticle and photomask inspection',
      },
    ],
    sources: [
      {
        id: 'asml-nxt2050i',
        title: 'TWINSCAN NXT:2050i',
        publisher: 'ASML',
        url: 'https://www.asml.com/products/duv-lithography-systems/twinscan-nxt2050i',
        supports: 'The 4X reduction, the 26 × 33 mm field and the 40 nm production resolution.',
      },
      {
        id: 'jeol-jbx-3200mv',
        title: 'JBX-3200MVS Electron Beam Lithography System',
        publisher: 'JEOL',
        url: 'https://www.jeol.com/products/semiconductor/ebx/JBX-3200MV.php',
        supports: 'A variable-shaped 50 kV electron beam used for mask making.',
      },
      {
        id: 'ims-mbmw-101',
        title: 'MBMW-101: World’s 1st High-Throughput Multi-Beam Mask Writer',
        publisher: 'Klein and Platzgummer, Proc. SPIE 9985 (2016)',
        url: 'https://www.ims.co.at/wp-content/uploads/2019/01/2016-10-17_BACUS-2016_IMS_MBMW-101_998505.pdf',
        supports: 'The 262,144 beams, throughput independent of pattern complexity, and shaped-beam write times beyond 30 hours.',
      },
    ],
  },
  {
    path: '/knowledge/equipment/reticle-and-photomask-inspection-system',
    question: 'What can a mask inspection miss, even when it works perfectly?',
    shortAnswer:
      'A reticle inspector finds defects by comparing. It compares one copy of the chip on the mask with another copy, or compares the mask with the design data. Either way it can only find differences from what it compares with. A flaw shared by every copy, or an error already in the design, looks normal.',
    predictions: [
      {
        prompt: 'A mask carries four copies of the same chip. A flaw sits in the same spot in all four. Would comparing the copies with each other find it?',
        options: ['Yes', 'No', 'Only on a larger mask'],
        answer: 1,
        reveal: 'Comparing copies finds what is unique to one copy. A flaw that every copy shares compares equal, so it passes. That is why a common flaw needs a different check.',
      },
      {
        prompt: 'A large chip fills the whole mask with a single copy. How can that mask be inspected?',
        options: ['Compare it with its neighbour', 'Compare it with the design data', 'It cannot be inspected'],
        answer: 1,
        reveal: 'With only one copy there is no neighbour, so the mask is compared with an image rendered from the design database. KLA’s patent names this die-to-database inspection.',
      },
    ],
    worked: {
      title: 'Find the odd copy out',
      steps: [
        'Three copies, A, B and C, are compared in pairs.',
        'A against B: no difference. B against C: a difference. A against C: a difference.',
        'Only C disagrees with both others, so the flaw is on C.',
        'With two copies you would know they differ but not which one is wrong. And if the design file itself were wrong, all three would agree and every comparison would pass.',
      ],
      result: 'Comparison finds the copy that differs from the rest. It cannot find a flaw that the rest share, which is why die-to-database checks exist and why design errors need their own review.',
    },
    established: [
      'KLA’s patent describes die-to-die comparison between exposure fields as working well for multi-die reticles, and says it identifies defects unique to each die.',
      'The same patent describes die-to-database inspection against a rendered database, and says current reticle inspection cannot detect an error in the design database itself.',
    ],
    illustrative: ['The three-copy comparison is simple logic to show the idea; real tools compare image data with thresholds, not yes-or-no answers.'],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Ground-movement surveys on a volcano compare each station with a reference station. If the reference sits on the same rising ground, the shared rise cancels out and goes unseen, much like a flaw present in every copy.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Very large chips, including many AI processors, can fill a mask with a single copy. That leaves no neighbour to compare with, so the check has to run against the design data.',
        href: '/knowledge/maps/semiconductor-manufacturing-process-map',
        linkLabel: 'Semiconductor process map',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Once wafers are printed, a faster optical inspector looks for defects across every wafer.',
        href: '/knowledge/equipment/optical-patterned-wafer-inspection-system',
        linkLabel: 'Optical wafer inspection',
      },
    ],
    sources: [
      {
        id: 'kla-us7769225',
        title: 'US7769225B2: Methods and systems for detecting defects in a reticle design pattern',
        publisher: 'KLA-Tencor Technologies, US patent (2010)',
        url: 'https://patents.google.com/patent/US7769225',
        supports: 'Die-to-die comparison and its scope, die-to-database inspection, and the limit on finding errors in the design database.',
      },
    ],
  },
  {
    path: '/knowledge/suppliers/amkor-technology',
    question: 'Why are AI chip packages tested between assembly steps, not only at the end?',
    shortAnswer:
      'Amkor assembles and tests chips for other companies. A modern package can hold many dies, and the package works only if every one of them is good. Chances multiply, so a few weak dies sink many packages. Testing dies first, and testing again between steps, stops a bad die before more value is built on top of it.',
    predictions: [
      {
        prompt: 'A package stacks 8 dies, and each untested die is 95% likely to be good. What share of packages have all 8 good?',
        options: ['About 95%', 'About 66%', 'About 8%'],
        answer: 1,
        reveal: '0.95 multiplied by itself 8 times is about 0.66. One package in three would carry at least one bad die, even though each die on its own looks quite reliable.',
      },
      {
        prompt: 'For 2.5D and 3D packages in AI, networking and computing, where does Amkor say it tests?',
        options: ['Only after the package is finished', 'At wafer probe, between key assembly steps and at final test', 'Only at wafer probe'],
        answer: 1,
        reveal: 'Amkor’s test page lists distributed test for 2.5D and 3D: wafer probe, in-situ test between key assembly steps, and final test.',
      },
    ],
    worked: {
      title: 'What testing first buys',
      steps: [
        'Untested dies at 95% each: 0.95⁸ ≈ 0.663, so about 66% of 8-die packages are fully good.',
        'Test each die at wafer probe and use only the good ones. Now a package fails only if a joining step fails.',
        'If each of the 8 joining steps succeeds 99.5% of the time, 0.995⁸ ≈ 0.961, so about 96% of packages are good.',
        'The same 8 dies, sorted before assembly, lift good packages from about two in three to about 24 in 25.',
      ],
      result: 'In a multi-die package, chances multiply. Testing each die before it is committed is cheaper than throwing away a finished package.',
    },
    established: [
      'Amkor lists distributed test for 2.5D and 3D packages in AI, networking and computing: wafer probe, in-situ test between key assembly steps, and final test.',
      'Amkor states stacking of up to 16 active dies, dies thinned below 30 μm, and that stacks above nine dies generally combine die and package stacking to manage test, yield and logistics.',
    ],
    illustrative: [
      'The 95% die yield and 99.5% joining yield are round numbers for the arithmetic, not Amkor figures.',
      'The monitoring-station example applies the same multiplication to a made-up network of eight stations.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Volcano monitoring networks meet the same arithmetic. If each of eight stations works 95% of the time on its own, all eight work at once only about two thirds of the time, which is one reason networks carry more stations than the minimum.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'AI accelerators place several memory stacks beside the processor in one package, so each package depends on many dies at once. See how that package is built.',
        href: '/knowledge/processes/advanced-packaging-and-heterogeneous-integration',
        linkLabel: 'Advanced packaging',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Testing dies on the wafer is where the sorting starts.',
        href: '/knowledge/processes/wafer-acceptance-test-and-wafer-sort',
        linkLabel: 'Wafer sort',
      },
    ],
    sources: [
      {
        id: 'amkor-test',
        title: 'IC Semiconductor Test Services',
        publisher: 'Amkor Technology',
        url: 'https://amkor.com/test-services/',
        supports: 'Distributed test for 2.5D and 3D packages in AI, networking and computing.',
      },
      {
        id: 'amkor-3d-stack',
        title: '3D Stacked Die Packaging',
        publisher: 'Amkor Technology',
        url: 'https://amkor.com/technology/3d-stacked-die/',
        supports: 'Up to 16 active dies, dies below 30 μm, and combining die and package stacking above nine dies to manage test, yield and logistics.',
      },
    ],
  },
  {
    path: '/knowledge/processes/advanced-packaging-and-heterogeneous-integration',
    question: 'Why does AI memory sit inside the same package as the processor?',
    shortAnswer:
      'An AI processor needs data faster than ordinary memory on a circuit board can deliver it. High-bandwidth memory gets its speed by being very wide: about a thousand data lines per stack. Wiring that many lines is practical only over a very short, dense connection, so the memory stacks and the processor are mounted together on a silicon base called an interposer.',
    predictions: [
      {
        prompt: 'The HBM3 standard gives 6.4 Gb/s per data line and 819 GB/s per memory stack. How many data lines is that?',
        options: ['About 64', 'About 1,024', 'About 1 million'],
        answer: 1,
        reveal: '819 GB/s is about 6,554 Gb/s. Divided by 6.4 Gb/s per line, that is 1,024 lines. The speed comes from the width.',
      },
      {
        prompt: 'Can the silicon interposer under the chips be bigger than one lithography exposure field?',
        options: ['No, never', 'Yes', 'Only for memory chips'],
        answer: 1,
        reveal: 'TSMC says its CoWoS-S interposer can reach about 3.3 times the reticle size, around 2,700 mm², which is far larger than a single exposure field.',
      },
    ],
    worked: {
      title: 'Where the bandwidth comes from',
      steps: [
        'One HBM3 stack: 819 GB/s × 8 bits per byte ≈ 6,554 Gb/s, and 6,554 ÷ 6.4 = 1,024 data lines.',
        'A memory channel 64 bits wide at the same 6.4 Gb/s per line gives 64 × 6.4 ÷ 8 = 51.2 GB/s.',
        'So one HBM3 stack carries 16 times the data of that 64-bit channel at the same line speed.',
        'Six stacks around one processor would give about 4.9 TB/s.',
      ],
      result: 'Memory bandwidth here comes from width, not from faster lines. Width means thousands of short wires, which is the job advanced packaging does.',
    },
    established: [
      'JEDEC’s HBM3 standard defines data rates up to 6.4 Gb/s, equal to 819 GB/s per device, and 4-high, 8-high and 12-high stacks.',
      'TSMC describes CoWoS as its 2.5D packaging for high-performance computing and AI, with a CoWoS-S interposer up to about 3.3 times the reticle size.',
    ],
    illustrative: [
      'The 64-bit channel and the six-stack total are comparisons made for the arithmetic, not a specific product.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'No volcano lesson matches this one directly. The Mayon Volcano app is where the rest of these lessons live, with the same predict-first habit.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'This is the package inside most AI accelerators. Companies such as Amkor assemble and test packages like it.',
        href: '/knowledge/suppliers/amkor-technology',
        linkLabel: 'Amkor Technology',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Every die in that package is printed from a mask first. See how the masks are written.',
        href: '/knowledge/equipment/electron-beam-mask-writer',
        linkLabel: 'Electron-beam mask writer',
      },
    ],
    sources: [
      {
        id: 'jedec-hbm3',
        title: 'JEDEC Publishes HBM3 Update to High Bandwidth Memory (HBM) Standard',
        publisher: 'JEDEC via Business Wire (January 2022)',
        url: 'https://www.businesswire.com/news/home/20220127005320/en/JEDEC-Publishes-HBM3-Update-to-High-Bandwidth-Memory-HBM-Standard',
        supports: 'HBM3 data rates up to 6.4 Gb/s, 819 GB/s per device, and stack heights.',
      },
      {
        id: 'tsmc-cowos',
        title: 'CoWoS',
        publisher: 'TSMC 3DFabric',
        url: 'https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/cowos.htm',
        supports: 'CoWoS as 2.5D packaging for HPC and AI, and the CoWoS-S interposer up to about 3.3 times reticle size.',
      },
    ],
  },
  {
    path: '/knowledge/processes/wafer-acceptance-test-and-wafer-sort',
    question: 'How many bad chips get past wafer sort?',
    shortAnswer:
      'Wafer sort tests every die while it is still on the wafer, so bad ones can be left out before packaging. No test checks every possible fault. The share of bad chips that still pass depends on two numbers: how many dies are good to begin with, and how many possible faults the test can catch. Small gains in the second number cut escapes sharply.',
    predictions: [
      {
        prompt: '90% of dies are good, and the test catches 99% of possible faults. About how many bad chips per million pass?',
        options: ['About 10', 'About 1,000', 'About 10,000'],
        answer: 1,
        reveal: 'The defect-level formula is 1 − Y^(1−T). With Y = 0.9 and T = 0.99 it gives about 0.00105, or roughly 1,053 bad chips per million shipped.',
      },
      {
        prompt: 'The test now catches 99.9% of possible faults instead of 99%. What happens to the bad chips that pass?',
        options: ['They fall by about half', 'They fall about tenfold', 'They stay about the same'],
        answer: 1,
        reveal: 'With T = 0.999 the formula gives about 105 per million. Catching nine tenths of the faults that were missed cuts escapes about tenfold.',
      },
    ],
    worked: {
      title: 'Escapes from yield and fault coverage',
      steps: [
        'Defect level, the share of passed chips that are bad: DL = 1 − Y^(1−T), where Y is yield and T is fault coverage.',
        'Y = 0.9, T = 0.99: 1 − 0.9^0.01 ≈ 0.00105, about 1,053 per million.',
        'Y = 0.9, T = 0.999: 1 − 0.9^0.001 ≈ 0.000105, about 105 per million.',
        'The quick version, DL ≈ (1 − T)(1 − Y), gives 0.01 × 0.1 = 0.001, close to the full answer.',
      ],
      result: 'Escapes scale with the faults the test misses. Raising coverage from 99% to 99.9% matters more than it sounds.',
    },
    established: [
      'The KIT lecture on quality models gives the defect level as DL = 1 − Y^(1−T), with yield Y and fault coverage T, and the simplified form DL ≈ (1 − T)(1 − Y).',
      'Amkor lists wafer probe as the first stage of its distributed test for 2.5D and 3D packages.',
    ],
    illustrative: [
      'The 90% yield and the 99% and 99.9% coverage figures are round numbers for the arithmetic, not data from a real product.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Warning systems face the same trade. A check that catches 99% of real signs still lets some through, and the number missed shrinks fastest when the check itself gets better.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'A package with many dies needs every die to be good, which is why packaging companies sort dies before building on them.',
        href: '/knowledge/suppliers/amkor-technology',
        linkLabel: 'Amkor Technology',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'After packaging, chips are tested again, this time hot and under load.',
        href: '/knowledge/processes/final-test-burn-in-and-system-level-test',
        linkLabel: 'Final test and burn-in',
      },
    ],
    sources: [
      {
        id: 'kit-quality-models',
        title: 'Testing Digital Systems I, Lecture 3: Quality Models and Yield Analysis',
        publisher: 'Karlsruhe Institute of Technology (M. Tahoori)',
        url: 'https://cdnc.itec.kit.edu/downloads/03_Quality_models_and_Yield_analysis.pdf',
        supports: 'The defect-level formula DL = 1 − Y^(1−T) and its simplified form.',
      },
      {
        id: 'amkor-test',
        title: 'IC Semiconductor Test Services',
        publisher: 'Amkor Technology',
        url: 'https://amkor.com/test-services/',
        supports: 'Wafer probe as the first stage of distributed test for 2.5D and 3D packages.',
      },
    ],
  },
  {
    path: '/knowledge/processes/photolithography',
    question: 'What sets the smallest pattern a lithography scanner can print?',
    shortAnswer:
      'A scanner shines light through a mask and a lens to print a pattern on the wafer. The smallest printable feature follows the Rayleigh formula: a process factor k1, times the wavelength of the light, divided by the numerical aperture of the lens. To print smaller you shorten the light, widen the lens, or push k1 down toward its limit of 0.25.',
    predictions: [
      {
        prompt: 'A DUV immersion scanner uses 193 nm light and a lens with NA 1.35. ASML says it prints down to 40 nm in production. What k1 does that imply?',
        options: ['About 0.28', 'About 1', 'About 0.05'],
        answer: 0,
        reveal: '40 × 1.35 ÷ 193 ≈ 0.28. That is already close to 0.25, the physical limit ASML gives for k1.',
      },
      {
        prompt: 'EUV scanners use 13.5 nm light. How much shorter is that than 193 nm?',
        options: ['About 2 times', 'About 14 times', 'About 100 times'],
        answer: 1,
        reveal: '193 ÷ 13.5 ≈ 14.3. A much shorter wavelength is why EUV can print features that DUV cannot reach in one exposure.',
      },
    ],
    worked: {
      title: 'The Rayleigh formula with real numbers',
      steps: [
        'CD = k1 × λ ÷ NA, where CD is the smallest feature, λ the wavelength and NA the numerical aperture.',
        'DUV immersion: λ = 193 nm and NA = 1.35, with a 40 nm production feature, gives k1 = 40 × 1.35 ÷ 193 ≈ 0.28.',
        'At the limit k1 = 0.25, the same scanner would reach 0.25 × 193 ÷ 1.35 ≈ 35.7 nm.',
        'Going further means shorter light: 13.5 nm EUV is about 14 times shorter than 193 nm.',
      ],
      result: 'DUV immersion is already working near its k1 limit. That is why the smallest chip features moved to EUV light.',
    },
    established: [
      'ASML gives the Rayleigh criterion as CD = k1 · λ / NA, with a physical limit of 0.25 for k1.',
      'ASML lists the TWINSCAN NXT:2050i, a 193 nm immersion system, with production resolution down to 40 nm.',
      'ASML says its EUV systems use light with a wavelength of 13.5 nm and print features at 13 nm, which it calls unreachable with DUV.',
    ],
    illustrative: [
      'The k1 of about 0.28 and the 35.7 nm floor are worked out here from ASML’s published numbers, not stated by ASML.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'There is no volcano lesson on this yet. The Mayon Volcano app carries the same habit of guessing before you check.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'The smallest features on leading chips are printed with EUV light. See the scanner that does it.',
        href: '/knowledge/equipment/euv-and-high-na-euv-lithography-scanner',
        linkLabel: 'EUV scanner',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Every pattern the scanner prints starts as a mask, written by an electron beam.',
        href: '/knowledge/equipment/electron-beam-mask-writer',
        linkLabel: 'Electron-beam mask writer',
      },
    ],
    sources: [
      {
        id: 'asml-rayleigh',
        title: 'Rayleigh criterion',
        publisher: 'ASML',
        url: 'https://www.asml.com/technology/lithography-principles/rayleigh-criterion',
        supports: 'CD = k1 · λ / NA and the k1 limit of 0.25.',
      },
      {
        id: 'asml-nxt2050i',
        title: 'TWINSCAN NXT:2050i',
        publisher: 'ASML',
        url: 'https://www.asml.com/products/duv-lithography-systems/twinscan-nxt2050i',
        supports: 'The 40 nm production resolution of a 193 nm immersion system.',
      },
      {
        id: 'asml-euv',
        title: 'EUV lithography systems',
        publisher: 'ASML',
        url: 'https://www.asml.com/en/products/euv-lithography-systems',
        supports: 'The 13.5 nm wavelength and 13 nm features.',
      },
    ],
  },
  {
    path: '/knowledge/concepts/direct-to-silicon-liquid-cooling',
    question: 'How much water does it take to cool a 1,000-watt chip?',
    shortAnswer:
      'Heat carried away by water equals the flow, times water’s specific heat, times how much the water warms. Water takes about 4.2 joules to warm one gram by one degree. So a 1,000 W chip needs about 1.4 litres a minute if the water warms by 10 °C. Bringing the water closer to the silicon lets each litre do its work with less resistance in between.',
    predictions: [
      {
        prompt: 'A chip gives off 1,000 W, and the water warms by 10 °C as it passes. About how much water must flow each minute?',
        options: ['About 0.14 litres', 'About 1.4 litres', 'About 14 litres'],
        answer: 1,
        reveal: '1,000 ÷ (4,184 × 10) ≈ 0.024 kg each second, which is about 1.43 kg, or roughly 1.4 litres, each minute.',
      },
      {
        prompt: 'You let the water warm by only 5 °C instead of 10 °C. What happens to the flow needed?',
        options: ['It halves', 'It doubles', 'It stays the same'],
        answer: 1,
        reveal: 'Each litre now carries half as much heat, so twice the flow is needed: about 2.9 litres a minute.',
      },
    ],
    worked: {
      title: 'Heat, flow and temperature rise',
      steps: [
        'Heat carried = mass flow × specific heat × temperature rise. For water, the specific heat is 4.184 J per gram per °C.',
        'Mass flow = 1,000 W ÷ (4,184 J/kg·°C × 10 °C) ≈ 0.0239 kg/s.',
        '0.0239 kg/s × 60 ≈ 1.43 kg each minute, about 1.43 litres at roughly 1 kg per litre.',
        'With a 5 °C rise instead: about 2.87 litres each minute.',
      ],
      result: 'Flow needed grows with power and shrinks with the temperature rise you allow. The cooling design is a trade between the two.',
    },
    established: [
      'OpenStax Chemistry gives the specific heat of liquid water as 4.184 J/g °C at 25 °C.',
      'Tom’s Hardware reported that TSMC showed direct water cooling at VLSI 2021 dissipating up to 2.6 kW, with a temperature difference of 63 °C, against 83 °C and 75 °C for two designs with a layer of thermal material in between.',
    ],
    illustrative: [
      'The 1,000 W chip and the 10 °C and 5 °C rises are round numbers for the arithmetic.',
      'One litre of water is taken as about 1 kg, which is close at room temperature.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'The same sum, flow times specific heat times temperature rise, is how the heat carried by a volcano’s hot springs can be estimated from their flow and warmth.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'AI packages put several chips and memory stacks under one lid, which concentrates the heat this lesson is about.',
        href: '/knowledge/processes/advanced-packaging-and-heterogeneous-integration',
        linkLabel: 'Advanced packaging',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Before a chip is cooled, it has to be printed. See what limits the smallest pattern.',
        href: '/knowledge/processes/photolithography',
        linkLabel: 'Photolithography',
      },
    ],
    sources: [
      {
        id: 'openstax-water',
        title: 'Chemistry 2e, 5.1 Energy Basics',
        publisher: 'OpenStax',
        url: 'https://openstax.org/books/chemistry-2e/pages/5-1-energy-basics',
        supports: 'The specific heat of liquid water, 4.184 J/g °C.',
      },
      {
        id: 'toms-tsmc-cooling',
        title: 'TSMC Exploring On-Chip, Semiconductor-Integrated Watercooling',
        publisher: 'Tom’s Hardware (July 2021)',
        url: 'https://www.tomshardware.com/news/tsmc-exploring-on-chip-semiconductor-integrated-watercooling',
        supports: 'TSMC’s VLSI 2021 results: up to 2.6 kW with direct water cooling and the temperature differences of three designs.',
      },
    ],
  },
  {
    path: '/knowledge/processes/final-test-burn-in-and-system-level-test',
    question: 'Why are finished chips run hot before they ship?',
    shortAnswer:
      'Products fail most often early in their life, and that early failure rate falls quickly. Heat speeds up the chemistry behind most failures, so a short time hot stands in for a much longer time in normal use. Burn-in uses this to make weak parts fail in the factory. Final test and system-level test then check that the parts that survive actually work.',
    predictions: [
      {
        prompt: 'NIST gives an example failure mechanism with an activation energy of 0.5 eV. How much faster does it run at 125 °C than at 25 °C?',
        options: ['About 4 times', 'About 133 times', 'About 17,600 times'],
        answer: 1,
        reveal: 'The Arrhenius model gives a factor of about 133. An hour at 125 °C does roughly the damage of 133 hours at 25 °C, for that mechanism.',
      },
      {
        prompt: 'Same two temperatures, but the mechanism has an activation energy of 1.0 eV. What is the factor now?',
        options: ['About 266 times', 'About 17,600 times', 'About the same'],
        answer: 1,
        reveal: 'Doubling the energy squares the factor: 133 × 133 is about 17,600, the figure NIST gives. The answer depends heavily on which failure you are speeding up.',
      },
    ],
    worked: {
      title: 'What 48 hours of burn-in stands for',
      steps: [
        'Acceleration factor AF = exp[(ΔH ÷ k) × (1/T₁ − 1/T₂)], with k = 8.617 × 10⁻⁵ eV/K and temperatures in kelvin.',
        'ΔH = 0.5 eV, T₁ = 298.16 K (25 °C), T₂ = 398.16 K (125 °C): the exponent is about 4.89, so AF ≈ 133.',
        '48 hours at 125 °C ≈ 48 × 133 ≈ 6,370 hours at 25 °C.',
        '6,370 hours is about 8.7 months of use, enough to push most weak parts through their early failures.',
      ],
      result: 'Heat turns months into days. How many months depends on the activation energy, which differs from one failure mechanism to the next.',
    },
    established: [
      'NIST gives the Arrhenius acceleration factor as exp[(ΔH/k)(1/T₁ − 1/T₂)], with k = 8.617 × 10⁻⁵ eV/K, and factors of 133 for 0.5 eV and 17,597 for 1.0 eV between 25 °C and 125 °C.',
      'NIST describes the start of the bathtub curve, the infant mortality period, as a high but rapidly decreasing failure rate.',
      'Amkor lists 100% burn-in support, test during burn-in for AI, networking and computing products, and active thermal control for products up to 1,000 W in system-level test.',
    ],
    illustrative: [
      'The 48-hour burn-in is a round number for the arithmetic, not a figure from a real product.',
      'The months of use depend on the activation energy chosen; a different failure mechanism gives a different answer.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Heat speeds up chemistry on a volcano too. Hot water moving through rock changes it far faster than cold water would, which is why altered rock gathers around a volcano’s hot springs and vents.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'AI accelerators draw hundreds of watts, so the test equipment has to hold them at a set temperature while they run. Packaging and test companies build for that.',
        href: '/knowledge/suppliers/amkor-technology',
        linkLabel: 'Amkor Technology',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Test results feed back into the factory. See how yield is measured and kept under control.',
        href: '/knowledge/concepts/yield-learning-and-statistical-process-control',
        linkLabel: 'Yield and process control',
      },
    ],
    sources: [
      {
        id: 'nist-arrhenius',
        title: 'Arrhenius',
        publisher: 'NIST/SEMATECH e-Handbook of Statistical Methods, 8.1.5.1',
        url: 'https://www.itl.nist.gov/div898/handbook/apr/section1/apr151.htm',
        supports: 'The acceleration factor formula, Boltzmann’s constant in eV/K, and the 133 and 17,597 examples.',
      },
      {
        id: 'nist-bathtub',
        title: 'What is the bathtub curve?',
        publisher: 'NIST/SEMATECH e-Handbook of Statistical Methods, 8.1.2.4',
        url: 'https://www.itl.nist.gov/div898/handbook/apr/section1/apr124.htm',
        supports: 'The infant mortality period as a high but rapidly decreasing failure rate.',
      },
      {
        id: 'amkor-test',
        title: 'IC Semiconductor Test Services',
        publisher: 'Amkor Technology',
        url: 'https://amkor.com/test-services/',
        supports: 'Burn-in support, test during burn-in, and thermal control up to 1,000 W in system-level test.',
      },
    ],
  },
  {
    path: '/knowledge/concepts/yield-learning-and-statistical-process-control',
    question: 'Why does a bigger chip yield so much worse?',
    shortAnswer:
      'Defects land on a wafer more or less at random, and one defect can ruin the chip it lands on. The chance that a chip escapes them all falls off exponentially with its area. That is one reason very large AI chips are increasingly split into smaller chiplets. The factory, meanwhile, watches its processes with control charts that flag readings far from normal.',
    predictions: [
      {
        prompt: 'Defects land at random, and a chip’s area times the defect density equals 1, so it expects one defect. What share of chips are good?',
        options: ['About 90%', 'About 37%', 'About 5%'],
        answer: 1,
        reveal: 'The Poisson model gives Y = e^(−1) ≈ 0.37. Expecting one defect does not mean every chip gets one: about 37% get none.',
      },
      {
        prompt: 'A control chart flags any reading more than 3 standard deviations from the mean. When nothing is wrong, how often does it raise a false alarm?',
        options: ['Never', 'About once every 371 readings', 'About once every 10 readings'],
        answer: 1,
        reveal: 'About 0.3% of normal readings fall outside 3 sigma, so a healthy process still gives a false alarm about once every 371 points.',
      },
    ],
    worked: {
      title: 'One big die or two chiplets',
      steps: [
        'Poisson yield: Y = e^(−AD), where A is chip area and D is defect density.',
        'One large die with AD = 1: Y = e^(−1) ≈ 0.368, so about 37% of dies are good.',
        'Split the same circuit into two chiplets, each with AD = 0.5: each yields e^(−0.5) ≈ 0.607.',
        'Wafer sort lets only good chiplets go on, so about 61% of the silicon ends up in good parts instead of 37%.',
        'Defects cluster in practice. With clustering (α = 0.5) the same AD = 1 gives (1 + 1/0.5)^(−0.5) ≈ 0.58, so the Poisson figure is pessimistic.',
      ],
      result: 'Yield falls exponentially with area. Smaller dies that are tested before assembly waste less silicon, which is part of why chiplets spread.',
    },
    established: [
      'The KIT lecture on yield gives the Poisson model Y = e^(−Ad), with Ad = 1 giving 0.37 and called too pessimistic, and the clustered model Y = (1 + Ad/α)^(−α), with α = 0.5 giving 0.58.',
      'NIST says that for a normal distribution about 0.3% of points fall outside 3 sigma, so a 3-sigma chart gives false alarms about every 371 points on average.',
    ],
    illustrative: [
      'The two-chiplet split ignores the extra area and the joining steps that linking chiplets needs.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'An alarm set at three standard deviations from a volcano’s normal readings would still go off on about 3 quiet readings in 1,000. That is one reason an alarm is checked against other signals before anyone acts.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'AI packages put chiplets and memory stacks side by side, partly to keep each die small enough to yield well.',
        href: '/knowledge/processes/advanced-packaging-and-heterogeneous-integration',
        linkLabel: 'Advanced packaging',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Sorting good dies from bad starts on the wafer.',
        href: '/knowledge/processes/wafer-acceptance-test-and-wafer-sort',
        linkLabel: 'Wafer sort',
      },
    ],
    sources: [
      {
        id: 'kit-quality-models',
        title: 'Testing Digital Systems I, Lecture 3: Quality Models and Yield Analysis',
        publisher: 'Karlsruhe Institute of Technology (M. Tahoori)',
        url: 'https://cdnc.itec.kit.edu/downloads/03_Quality_models_and_Yield_analysis.pdf',
        supports: 'The Poisson and clustered yield models and their example values.',
      },
      {
        id: 'nist-control-charts',
        title: 'What are control charts?',
        publisher: 'NIST/SEMATECH e-Handbook of Statistical Methods, 6.3.2',
        url: 'https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc32.htm',
        supports: 'The 0.3% outside 3 sigma and false alarms about every 371 points.',
      },
    ],
  },
  {
    path: '/knowledge/equipment/duv-immersion-lithography-scanner',
    question: 'How does a thin layer of water help a scanner print smaller?',
    shortAnswer:
      'A scanner prints finer patterns when its lens has a larger numerical aperture, and in air that number cannot go past 1. Water has a refractive index of 1.44 at the 193 nm wavelength these scanners use. Filling the gap between the last lens and the wafer with water lets the aperture go past 1, and ASML’s immersion scanners run at 1.35.',
    predictions: [
      {
        prompt: 'In air, numerical aperture tops out near 1.0. Water at 193 nm has a refractive index of 1.44. What ceiling does water allow?',
        options: ['About 1.0', 'About 1.44', 'About 2.9'],
        answer: 1,
        reveal: 'The ceiling rises to about the refractive index of the liquid, 1.44 for water. Real lenses stop a little short of it: ASML’s run at 1.35.',
      },
      {
        prompt: 'With k1 = 0.28 and 193 nm light, a lens at NA 1.0 would print about 54 nm. What does NA 1.35 print?',
        options: ['About 40 nm', 'About 54 nm', 'About 73 nm'],
        answer: 0,
        reveal: '0.28 × 193 ÷ 1.35 ≈ 40 nm, which matches the production resolution ASML gives for its NA 1.35 scanner.',
      },
    ],
    worked: {
      title: 'What the water buys',
      steps: [
        'Inside water the 193 nm light has a wavelength of 193 ÷ 1.44 ≈ 134 nm.',
        'Rayleigh: CD = k1 × λ ÷ NA. At k1 = 0.28 and NA 1.0: 0.28 × 193 ÷ 1.0 ≈ 54 nm.',
        'At NA 1.35: 0.28 × 193 ÷ 1.35 ≈ 40 nm.',
        'Features shrink by a factor of 1.35, about 26% smaller, with the same light source.',
      ],
      result: 'Water lets the same 193 nm light print about a quarter smaller. Past that, the next step is much shorter light.',
    },
    established: [
      'Researchers at the Rochester Institute of Technology give water’s refractive index at 193 nm as 1.44, and numerical apertures approaching 1.0 in air and 1.44 in water as feasible.',
      'ASML’s TWINSCAN NXT:2050i uses a 1.35 NA, 193 nm projection lens, reaches production resolutions down to 40 nm (38 nm with dipole lighting), and processes 295 wafers per hour.',
    ],
    illustrative: [
      'The k1 of 0.28 is carried over from the photolithography lesson, worked out from ASML’s figures.',
      'The NA 1.0 lens is the ceiling in air, used here only for comparison.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Nothing on the volcano side lines up with this one. The Mayon Volcano app is where the mountain lessons live.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'When water is not enough, chipmakers switch to much shorter light for the finest layers of leading chips.',
        href: '/knowledge/equipment/euv-and-high-na-euv-lithography-scanner',
        linkLabel: 'EUV scanner',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'See the formula behind all of this, worked out with real scanner numbers.',
        href: '/knowledge/processes/photolithography',
        linkLabel: 'Photolithography',
      },
    ],
    sources: [
      {
        id: 'rit-water-immersion',
        title: 'Water Immersion Optical Lithography for the 45nm Node (SPIE 5040)',
        publisher: 'B. W. Smith et al., Rochester Institute of Technology',
        url: 'https://rit.edu/~w-lithography/research/immersion/SPIE_5040_58_immersion.pdf',
        supports: 'Water’s refractive index of 1.44 at 193 nm and the NA limits in air and water.',
      },
      {
        id: 'asml-nxt2050i',
        title: 'TWINSCAN NXT:2050i',
        publisher: 'ASML',
        url: 'https://www.asml.com/products/duv-lithography-systems/twinscan-nxt2050i',
        supports: 'The 1.35 NA, 193 nm lens, the 40 nm and 38 nm production resolutions and 295 wafers per hour.',
      },
    ],
  },
  {
    path: '/knowledge/concepts/cleanrooms-fab-utilities-and-contamination-control',
    question: 'How clean is the air where chips are made?',
    shortAnswer:
      'A speck of dust on a wafer can ruin the chip under it, so fabs build rooms where the air is counted, not just filtered. ISO 14644-1 sorts cleanrooms into classes by how many particles of each size a cubic metre of air may hold. Each class step is ten times stricter than the one before, and the cleanest classes hold so few particles that measuring them takes large air samples.',
    predictions: [
      {
        prompt: 'At particles of 0.5 μm and up, ISO class 5 allows 3,520 per cubic metre. How many does ISO class 8 allow?',
        options: ['About 7,000', 'About 35,000', 'About 3.5 million'],
        answer: 2,
        reveal: 'ISO 8 allows 3,520,000. Three class steps means 10 × 10 × 10, so class 8 air may hold 1,000 times as many particles as class 5.',
      },
      {
        prompt: 'To check a room you want to count about 20 particles. At the ISO 3 limit of 35 per cubic metre, how much air must you sample?',
        options: ['About half a litre', 'About 6 litres', 'About 570 litres'],
        answer: 2,
        reveal: '20 ÷ 35 ≈ 0.57 cubic metres, about 570 litres. That is why the standard notes that ISO 3 at this size needs large air samples.',
      },
    ],
    worked: {
      title: 'Ten times per class',
      steps: [
        'ISO limits at 0.5 μm and larger, per cubic metre: class 3 = 35, class 4 = 352, class 5 = 3,520, class 6 = 35,200, class 7 = 352,000, class 8 = 3,520,000.',
        'Each step up multiplies the limit by 10, so class 5 to class 8 is 10³ = 1,000 times.',
        'Counting about 20 particles at the class 5 limit takes 20 ÷ 3,520 m³ ≈ 5.7 litres of air.',
        'At the class 3 limit the same count takes 20 ÷ 35 m³ ≈ 0.57 m³, about 100 times more air.',
      ],
      result: 'Cleaner rooms are harder to prove clean. The fewer particles the air may hold, the more air you must count to show it.',
    },
    established: [
      'The ISO 14644-1 table published by Beckman Coulter gives maximum counts at 0.5 μm and larger of 35, 352, 3,520, 35,200, 352,000 and 3,520,000 per cubic metre for classes 3 to 8.',
      'The same table notes that the class 3 limit at this size leads to large air sample volumes.',
    ],
    illustrative: [
      'Counting about 20 particles is a round target chosen for the arithmetic.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Volcanic ash is described by particle size in the same way, because size decides how far ash drifts and whether it can be breathed in.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'A particle that lands on a large AI die can ruin the whole die. See why die size and defects decide how many good chips a wafer gives.',
        href: '/knowledge/concepts/yield-learning-and-statistical-process-control',
        linkLabel: 'Yield and process control',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'The patterns made in that clean air are printed with light. See what limits how small they can be.',
        href: '/knowledge/processes/photolithography',
        linkLabel: 'Photolithography',
      },
    ],
    sources: [
      {
        id: 'beckman-iso14644',
        title: 'ISO 14644-1 Classification',
        publisher: 'Beckman Coulter',
        url: 'https://beckman.com/resources/industry-standards/iso-14644-1/classification',
        supports: 'Maximum particle counts at 0.5 μm and larger for ISO classes 3 to 8, and the note on large sample volumes for class 3.',
      },
    ],
  },
  {
    path: '/knowledge/concepts/semiconductor-qualification-reliability-and-failure-analysis',
    question: 'If one chip rarely fails, how often does a big AI cluster see a failure?',
    shortAnswer:
      'Chip reliability is often stated in FIT, failures per billion device-hours. A part rated at a low FIT may run for centuries on average before failing. A cluster holds thousands of parts, though, and their failure rates add up. The same parts that almost never fail one at a time produce a failure somewhere in the cluster every few weeks.',
    predictions: [
      {
        prompt: 'A part is rated at 100 FIT, which is 100 failures per billion device-hours. On average, how long until one part fails?',
        options: ['About a year', 'About 11 years', 'About 1,100 years'],
        answer: 2,
        reveal: '10⁹ ÷ 100 = 10 million hours, which is about 1,140 years. One part on its own is very reliable.',
      },
      {
        prompt: 'A cluster has 10,000 of those parts, each at 100 FIT. How often does the cluster see a failure?',
        options: ['About every 6 weeks', 'About every 11 years', 'About every 1,100 years'],
        answer: 0,
        reveal: '10,000 × 100 = 1 million FIT, one failure per 1,000 hours, which is about every 42 days.',
      },
    ],
    worked: {
      title: 'From one part to a cluster',
      steps: [
        '1 FIT = 1 failure per 10⁹ device-hours.',
        'One part at 100 FIT: 10⁹ ÷ 100 = 10⁷ hours between failures, about 1,140 years.',
        '10,000 parts at 100 FIT each: failure rates add, giving 10⁶ FIT, or 10⁶ ÷ 10⁹ = 0.001 failures per hour.',
        'That is one failure per 1,000 hours, about every 42 days.',
      ],
      result: 'At cluster scale, failure is routine even when each part is excellent, so large systems are built to keep running when a part fails.',
    },
    established: [
      'Texas Instruments defines FIT, failures in time, as the number of units failing per billion operating hours.',
    ],
    illustrative: [
      'The 100 FIT rating and the 10,000-part cluster are round numbers for the arithmetic, not figures for a real product or system.',
      'Adding rates this way assumes a constant failure rate, which fits the middle of a product’s life, after early failures and before wear-out.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Instruments on a volcano follow the same sum. A sensor that seldom fails on its own still means regular repair trips once a network holds dozens of them.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Weak parts are screened out before shipping so that clusters start with the reliable middle of the curve. See how that screening works.',
        href: '/knowledge/processes/final-test-burn-in-and-system-level-test',
        linkLabel: 'Burn-in and final test',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Cooling is one of the ways AI systems keep parts in their reliable range.',
        href: '/knowledge/concepts/direct-to-silicon-liquid-cooling',
        linkLabel: 'Direct-to-silicon cooling',
      },
    ],
    sources: [
      {
        id: 'ti-reliability-terms',
        title: 'Reliability terminology',
        publisher: 'Texas Instruments',
        url: 'https://www.ti.com/quality-reliability/reliability/terminology.html',
        supports: 'FIT as failures per billion operating hours, and the meanings of MTTF and MTBF.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/asymptotic-approximations',
    question: 'How can a formula that is never exact be almost perfectly accurate?',
    shortAnswer:
      'An asymptotic approximation gets more accurate as its input grows, without ever being exact. Stirling’s formula for the factorial is the classic case: for 10! its first term is already within 1%, and one correction term brings it within 0.003%. The series behind it is used by stopping early, because past a point adding more terms stops helping.',
    predictions: [
      {
        prompt: '10! is 3,628,800. Stirling’s leading term, √(2πn) × (n/e)ⁿ, gives what for n = 10?',
        options: ['About 3.6 million, under 1% low', 'About 2 million', 'Exactly 3,628,800'],
        answer: 0,
        reveal: 'It gives about 3,598,696, which is 0.83% low. One term of a formula built for large n is already close at n = 10.',
      },
      {
        prompt: 'Now multiply by the first correction, 1 + 1/(12n). How far off is it?',
        options: ['Still about 0.8%', 'About 0.003%', 'Exactly right'],
        answer: 1,
        reveal: '3,598,696 × (1 + 1/120) ≈ 3,628,685, just 115 short of the true value, an error of about 0.003%.',
      },
    ],
    worked: {
      title: 'Stirling’s formula for 10!',
      steps: [
        'DLMF 5.11.3: Γ(z) ~ e^(−z) z^z (2π/z)^(1/2) (1 + 1/(12z) + 1/(288z²) + …). Since n! = n × Γ(n), the leading term gives n! ≈ √(2πn) × (n/e)ⁿ.',
        'n = 10: √(20π) × (10/e)¹⁰ ≈ 3,598,696, which is 0.83% below 3,628,800.',
        'With the factor 1 + 1/120: about 3,628,685, an error of about 0.003%.',
        'Adding 1/(288n²) as well gives about 3,628,810, within 10 of the true value.',
      ],
      result: 'Each early term cuts the error sharply. The skill is knowing when to stop, because the series is asymptotic rather than convergent.',
    },
    established: [
      'DLMF 5.11.3 gives Stirling’s formula as an asymptotic expansion with coefficients g₀ = 1, g₁ = 1/12 and g₂ = 1/288, valid as z → ∞.',
      'DLMF calls 5.11.1 Stirling’s series and says the error after truncating is bounded by the first term left out, in the stated conditions.',
    ],
    illustrative: [
      'n = 10 is chosen to show how good the formula already is at small sizes.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'There is no volcano lesson for this one. The Mayon Volcano app holds the mountain lessons, with the same guess-then-check habit.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Code that works with probabilities over many outcomes uses the logarithm of the gamma function instead of factorials. 171! is larger than the biggest number a standard double can hold, but its logarithm is only about 711.7.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Stirling’s formula approximates the gamma function. See the function itself.',
        href: '/knowledge/mathematics/gamma-function',
        linkLabel: 'Gamma function',
      },
    ],
    sources: [
      {
        id: 'dlmf-5-11',
        title: 'DLMF 5.11 Asymptotic Expansions',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/5.11',
        supports: 'Stirling’s formula 5.11.3 with g₁ = 1/12 and g₂ = 1/288, and the error bound on truncation.',
      },
    ],
  },
  {
    path: '/knowledge/mathematics/jacobian-elliptic-functions',
    question: 'What function describes a pendulum that swings too far for sine?',
    shortAnswer:
      'A small pendulum swings like a sine wave, but a large swing does not. The Jacobian elliptic functions sn, cn and dn describe it exactly. They carry a second number, the modulus k, that bends them between two familiar shapes: as k goes to 0, sn becomes sin, and as k goes to 1, sn becomes tanh, which never comes back.',
    predictions: [
      {
        prompt: 'As the modulus k goes to 0, what does sn(u, k) become?',
        options: ['sin u', 'tanh u', 'The constant 1'],
        answer: 0,
        reveal: 'DLMF lists sn → sin, cn → cos and dn → 1 as k → 0. The elliptic functions contain the ordinary trigonometric ones as a special case.',
      },
      {
        prompt: 'sn has a period of 4K. As k goes to 1, sn becomes tanh. What happens to that period?',
        options: ['It stays at 2π', 'It grows without limit', 'It shrinks to zero'],
        answer: 1,
        reveal: 'K(1) is infinite, so the period runs away. That matches tanh, which climbs toward 1 and never repeats: a pendulum pushed just enough to stand upside down takes forever to get there.',
      },
    ],
    worked: {
      title: 'From sine to tanh',
      steps: [
        'Periods: sn has periods 4K and 2iK′, where K = K(k) is the complete elliptic integral.',
        'At k = 0, K(0) = π/2, so the real period 4K is 2π, the period of sin.',
        'As k → 1, K(1) = ∞, so the period becomes infinite, and sn → tanh, cn → sech, dn → sech.',
        'In between, a larger k means a longer period: a bigger pendulum swing takes longer.',
      ],
      result: 'One family of functions covers the whole range from small swings to the swing that never returns.',
    },
    established: [
      'DLMF 22.5(ii) gives the limits sn → sin, cn → cos, dn → 1 as k → 0, and sn → tanh, cn → sech, dn → sech as k → 1.',
      'DLMF 22.4 gives the periods of sn as 4K and 2iK′, and DLMF 19.6.1 gives K(0) = π/2 and K(1) = ∞.',
    ],
    illustrative: [
      'The upside-down pendulum is used to picture the k → 1 limit.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Early seismometers were pendulums. For the small motions they record, the swing is close to a sine wave, which is the k → 0 end of these functions.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Elliptic filters, built from these functions, give the sharpest cut-off for a filter of a given size, which is why they appear in the signal chains of communication hardware.',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'The period 4K comes from the complete elliptic integral. See how it sets a pendulum’s timing.',
        href: '/knowledge/mathematics/elliptic-integrals',
        linkLabel: 'Elliptic integrals',
      },
    ],
    sources: [
      {
        id: 'dlmf-22-5',
        title: 'DLMF 22.5 Special Values',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/22.5',
        supports: 'The limits of sn, cn and dn as k → 0 and k → 1.',
      },
      {
        id: 'dlmf-22-4',
        title: 'DLMF 22.4 Periods, Poles, and Zeros',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/22.4',
        supports: 'The periods 4K and 2iK′ of sn.',
      },
      {
        id: 'dlmf-19-6',
        title: 'DLMF 19.6 Special Cases',
        publisher: 'NIST Digital Library of Mathematical Functions',
        url: 'https://dlmf.nist.gov/19.6',
        supports: 'K(0) = π/2 and K(1) = ∞.',
      },
    ],
  },
  {
    path: '/knowledge/processes/ion-implantation-and-annealing',
    question: 'How do you count the atoms shot into a wafer?',
    shortAnswer:
      'Ion implantation fires charged dopant atoms into silicon to change how it conducts. Each ion carries one known charge, so measuring the beam current over time counts the ions exactly. The dose is that count divided by the area. The impacts damage the crystal, so the wafer is always annealed afterward to repair it and make the dopants electrically active.',
    predictions: [
      {
        prompt: 'You want a dose of 10¹⁵ ions per cm² on 1 cm² in 1 second. What beam current does that take?',
        options: ['About 160 nA', 'About 160 μA', 'About 160 A'],
        answer: 1,
        reveal: '10¹⁵ × 1.602 × 10⁻¹⁹ C ≈ 1.6 × 10⁻⁴ A, about 160 μA, the figure in the University of Kiel notes.',
      },
      {
        prompt: 'Now the same dose over a whole 300 mm wafer, about 707 cm², with a 10 mA beam. About how long?',
        options: ['About 11 seconds', 'About 11 minutes', 'About 11 hours'],
        answer: 0,
        reveal: '707 × 10¹⁵ ions carry about 0.113 C of charge. At 0.01 A that takes about 11 seconds of beam time.',
      },
    ],
    worked: {
      title: 'Dose from current',
      steps: [
        'Dose D = I × t ÷ (e × A), where e = 1.602 × 10⁻¹⁹ C is the charge on a singly charged ion.',
        '1 cm², 1 s, 10¹⁵ ions/cm²: I = 10¹⁵ × 1.602 × 10⁻¹⁹ ≈ 1.6 × 10⁻⁴ A.',
        'A 300 mm wafer has area π × 15² ≈ 707 cm², so it needs 7.07 × 10¹⁷ ions, carrying about 0.113 C.',
        'At 10 mA: 0.113 ÷ 0.01 ≈ 11 s of beam on the wafer.',
      ],
      result: 'Charge counts atoms. A current meter turns into an atom counter because every ion carries the same charge.',
    },
    established: [
      'The University of Kiel’s Electronic Materials notes give the implanted dose as D = I·t/(e·A), with 10¹⁵ cm⁻² as a high dose and about 1.6 × 10⁻⁴ A for 1 cm² in 1 s.',
      'The same notes give ion energies of about 2 to 200 keV, beam currents of 10 mA and more for high doses, and say that implantation must always be followed by annealing so that dopants become electrically active.',
    ],
    illustrative: [
      'The 11-second figure assumes a singly charged beam and counts only time on the wafer, not scanning overhead.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Nothing on the volcano side matches this one directly. The mountain lessons are in the Mayon Volcano app.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'A dose that drifts shifts every transistor on the wafer at once. Factories catch that kind of drift with control charts.',
        href: '/knowledge/concepts/yield-learning-and-statistical-process-control',
        linkLabel: 'Yield and process control',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Annealing and oxidation happen in furnaces and fast heating chambers. See how heat is used through the process.',
        href: '/knowledge/processes/thermal-oxidation-diffusion-and-furnace-processing',
        linkLabel: 'Thermal processing',
      },
    ],
    sources: [
      {
        id: 'kiel-implantation',
        title: 'Electronic Materials, 6.4.2: Ion Implantation',
        publisher: 'H. Föll, University of Kiel',
        url: 'https://www.tf.uni-kiel.de/matwis/amat/elmat_en/kap_6/backbone/r6_4_2.html',
        supports: 'The dose formula, the 10¹⁵ cm⁻² example, energies, beam currents and the need for annealing.',
      },
    ],
  },
  {
    path: '/knowledge/suppliers/lam-research',
    question: 'Why does etching a deep hole in a memory chip need a mask that is not eaten first?',
    shortAnswer:
      'Lam Research makes etch and clean machines. Etching cuts patterns into the wafer, and every etch also wears away the protective mask a little. Selectivity says how much faster the target material goes than the mask. The deeper the hole, the more mask you need, which is why selectivity and aspect ratio matter so much in stacked memory.',
    predictions: [
      {
        prompt: 'A hole is etched 6 μm deep. The stack etches 4 times faster than the mask. How much mask is used up?',
        options: ['0.6 μm', '1.5 μm', '24 μm'],
        answer: 1,
        reveal: '6 ÷ 4 = 1.5 μm. The mask has to be thicker than that at the start, or the hole will widen at the top before it reaches the bottom.',
      },
      {
        prompt: 'A wet etch is the same speed in every direction. It goes 1 μm down through a 100 nm opening. How wide is the opening now?',
        options: ['About 100 nm', 'About 1.1 μm', 'About 2.1 μm'],
        answer: 2,
        reveal: 'It also eats 1 μm sideways on each side: 0.1 + 1 + 1 = 2.1 μm. That is why deep, narrow features use dry etch, where ions give the etch a direction.',
      },
    ],
    worked: {
      title: 'Aspect ratio and mask budget',
      steps: [
        'Aspect ratio is depth divided by width. A hole 6 μm deep and 100 nm wide is 6,000 ÷ 100 = 60 to 1.',
        'With a selectivity of 4 to 1, reaching 6 μm costs 6 ÷ 4 = 1.5 μm of mask.',
        'Doubling the selectivity to 8 to 1 halves that to 0.75 μm, so the same mask can protect a hole twice as deep.',
        'Stacking more memory layers makes the hole deeper, so each gain in selectivity buys more layers before the mask runs out.',
      ],
      result: 'For a deep etch, selectivity sets how much mask you need, and direction sets whether the hole stays narrow.',
    },
    established: [
      'Lam defines aspect ratio as the ratio between the depth and the width of a structure, and selectivity as the difference in etch rate between two materials.',
      'Lam describes wet etch as typically isotropic, with the same rate vertically and horizontally, and dry etch as using ions that give the etch its direction.',
      'Lam says NAND memory is scaling to 400 stacked layers and beyond, and that devices range from a few micrometres to tens of micrometres tall.',
    ],
    illustrative: [
      'The 6 μm depth, 100 nm width and the 4 to 1 and 8 to 1 selectivities are round numbers for the arithmetic, not figures for any Lam tool or process.',
      'Real masks also erode at the edges and holes taper, so the simple division is a first estimate only.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: a gully cut by running water deepens and widens at the same time. Etching a hole that only deepens is the hard part, and in a fab that takes ions with a direction.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'AI servers need more memory and storage, and stacked memory gets its capacity by adding layers. Each layer added makes the etched holes deeper.',
        href: '/knowledge/processes/plasma-etch-and-pattern-transfer',
        linkLabel: 'Plasma etch',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Before etching comes the pattern itself, printed by light.',
        href: '/knowledge/processes/photolithography',
        linkLabel: 'Photolithography',
      },
    ],
    sources: [
      {
        id: 'lam-etch-essentials',
        title: 'Etch Essentials: The Building Blocks of AI Era Microchips',
        publisher: 'Lam Research',
        url: 'https://newsroom.lamresearch.com/etch-essentials-semiconductor-manufacturing',
        supports: 'Definitions of aspect ratio, selectivity, isotropic wet etch and directional dry etch; NAND scaling to 400 layers and beyond.',
      },
    ],
  },
  {
    path: '/knowledge/equipment/chemical-mechanical-planarization-polisher',
    question: 'How long does it take to polish copper flat, and what makes it faster?',
    shortAnswer:
      'A CMP polisher presses the wafer against a spinning pad with a chemical slurry. The simplest rule, Preston’s equation, says removal speed grows with pressure times speed. Harder films polish far more slowly, so the same tool can remove one material and nearly stop on another.',
    predictions: [
      {
        prompt: 'Under Preston’s rule, you double the pressure and halve the pad speed. What happens to the removal rate?',
        options: ['It doubles', 'It stays the same', 'It halves'],
        answer: 1,
        reveal: 'Rate goes with pressure times speed. 2 × 0.5 = 1, so the rate is unchanged.',
      },
      {
        prompt: 'In one MIT study, about how many times faster did aluminium polish than silicon nitride, per metre of pad travel?',
        options: ['About 2 times', 'About 10 times', 'About 100 times'],
        answer: 2,
        reveal: 'The normalised rates ran from about 10 nm per metre for aluminium down to about 0.1 nm per metre for silicon nitride, a factor of about 100. Hard films act as a natural stop.',
      },
    ],
    worked: {
      title: 'Clearing copper',
      steps: [
        'The MIT study polished at 48 kPa and 0.7 m/s. With 300 nm abrasive, copper came off at about 112 nm per minute.',
        'In one minute the pad travels 0.7 × 60 = 42 m, so that is about 112 ÷ 42 ≈ 2.7 nm per metre.',
        'Removing 500 nm of excess copper at 112 nm per minute takes about 500 ÷ 112 ≈ 4.5 minutes.',
        'If Preston’s rule holds, doubling the pressure to 96 kPa would roughly double the rate and halve the time to about 2.2 minutes.',
      ],
      result: 'Pressure, speed and the film’s hardness set the polish time. Hard layers underneath slow it down, which helps the tool stop in the right place.',
    },
    established: [
      'Preston’s equation, as given in the MIT thesis: removal rate dh/dt = kₚ · p · v, where p is nominal pressure, v is relative velocity and kₚ is the Preston constant.',
      'At 48 kPa and 0.7 m/s, removal rates across coatings ran from about 330 to 4 nm per minute, roughly in inverse proportion to hardness.',
      'Copper removal was about 51, 112 and 133 nm per minute with 50, 300 and 1,000 nm abrasive particles.',
    ],
    illustrative: [
      'The 500 nm of excess copper is a round number for the arithmetic, not a figure from the study.',
      'Doubling the pressure assumes Preston’s rule still holds there; real pads and slurries can depart from it, and the thesis notes that pressure varies across the wafer.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: sediment carried in fast water scours a channel, and harder rock resists longer. CMP is the controlled version, with chemistry added.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Stacked chips and memory are bonded face to face, and the surfaces have to be very flat to join. Polishing is part of how they get there.',
        href: '/knowledge/processes/advanced-packaging-and-heterogeneous-integration',
        linkLabel: 'Advanced packaging',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'See where the copper being polished comes from.',
        href: '/knowledge/processes/copper-interconnects-and-cmp',
        linkLabel: 'Copper interconnects',
      },
    ],
    sources: [
      {
        id: 'mit-lai-cmp-ch3',
        title: 'Mechanics, Mechanisms, and Modeling of the Chemical Mechanical Polishing Process, chapter 3',
        publisher: 'MIT (J. Lai thesis)',
        url: 'https://web.mit.edu/cmp/publications/thesis/jiunyulai/ch3.pdf',
        supports: 'Preston’s equation and its terms; removal rates at 48 kPa and 0.7 m/s; normalised rates for aluminium and silicon nitride; copper rates by abrasive size.',
      },
    ],
  },
  {
    path: '/knowledge/physical-ai/simulation-and-domain-randomization',
    question: 'Can a robot learn to see from simulated images alone?',
    shortAnswer:
      'Domain randomization trains a model on simulated scenes that change at random: colours, lights, camera position, clutter. If enough is varied, the real world looks like one more variation. In the original study it worked to about 1.5 cm, though the real-world error was several times the simulated error.',
    predictions: [
      {
        prompt: 'Tobin and colleagues trained an object locator only on simulated images. How close did it get in the real world?',
        options: ['About 0.3 cm', 'About 1.5 cm', 'About 15 cm'],
        answer: 1,
        reveal: 'About 1.5 cm on average, with no real images in training. On simulated images the error was 0.3 to 0.5 cm, so some of the gap to reality remained.',
      },
      {
        prompt: 'What happened when the training used fewer than 1,000 different textures?',
        options: ['Nothing changed', 'Performance dropped sharply', 'Performance improved'],
        answer: 1,
        reveal: 'The authors report that performance degraded significantly below 1,000 textures. Variety in appearance mattered more than more of the same.',
      },
    ],
    worked: {
      title: 'Reading the gap',
      steps: [
        'Simulated error was 0.3 to 0.5 cm and real error about 1.5 cm, so the real error was 3 to 5 times larger.',
        'The camera was moved at random within a box 10 cm by 5 cm by 10 cm. A real camera placed inside that box is a setting the model has seen something like.',
        'A real camera mounted 20 cm from the nominal position lies outside every training sample, so the study gives no promise there.',
        'The test for a new setting is to ask whether each real condition falls inside the ranges that were randomized.',
      ],
      result: 'Domain randomization covers what was varied, over the ranges it was varied. Anything outside those ranges needs its own test.',
    },
    established: [
      'Tobin and colleagues report real-world localization accurate to about 1.5 cm on average, trained only on simulated images, with simulated error of 0.3 to 0.5 cm.',
      'Each scene had 0 to 10 distractor objects, and the camera was placed at random within a 10 by 5 by 10 cm box.',
      'Performance degraded significantly with fewer than 1,000 textures, and improved with training data up to about 50,000 samples.',
    ],
    illustrative: [
      'The camera 20 cm away from nominal is a made-up case to show what lies outside the randomized range.',
      'The volcano camera example applies the idea to a made-up monitoring setup.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A camera watching a volcano sees dawn, haze, cloud and night glow. A model trained on varied lighting copes with more of those days, but only the kinds of days it was shown.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Rendering hundreds of thousands of varied scenes is compute work, which is part of why robotics training runs on the same accelerator hardware as other AI.',
        href: '/knowledge/suppliers/amkor-technology',
        linkLabel: 'How AI chips are packaged',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'See how large robot models report success, and what that number covers.',
        href: '/knowledge/physical-ai/vision-language-action-models',
        linkLabel: 'Vision-language-action models',
      },
    ],
    sources: [
      {
        id: 'tobin-domain-randomization',
        title: 'Domain Randomization for Transferring Deep Neural Networks from Simulation to the Real World',
        publisher: 'Tobin et al., IROS 2017 (arXiv 1703.06907)',
        url: 'https://ar5iv.arxiv.org/html/1703.06907',
        supports: 'Real-world accuracy of about 1.5 cm, simulated error 0.3 to 0.5 cm, 0 to 10 distractors, the camera box, the texture threshold and the data-size results.',
      },
    ],
  },
  {
    path: '/knowledge/suppliers/kla',
    question: 'Why do bigger chips need closer watch on defects?',
    shortAnswer:
      'KLA makes the inspection and measurement tools that find defects on wafers and masks. In the simplest yield model, the share of good chips falls exponentially with chip area times defect density. A big chip collects more defects, so the same rise in defects costs it far more yield, and finding the rise early matters more.',
    predictions: [
      {
        prompt: 'With 0.1 defects per cm², about 90% of 1 cm² chips are good. What share of 4 cm² chips are good?',
        options: ['About 90%', 'About 67%', 'About 40%'],
        answer: 1,
        reveal: 'e to the power −0.4 is about 0.67. Four times the area means four times the expected defects per chip.',
      },
      {
        prompt: 'A fab inspects one lot in four. A problem starts right after an inspected lot. How many lots run before an inspected lot can show it?',
        options: ['1', '3', '4'],
        answer: 2,
        reveal: 'The next three lots are not inspected, and the fourth is. So four lots are made with the problem before it can be seen, and three of them are never checked.',
      },
    ],
    worked: {
      title: 'The same excursion on two chip sizes',
      steps: [
        'Use the Poisson yield model Y = e^(−A·D). At D = 0.1 per cm², a 1 cm² chip yields e^(−0.1) ≈ 90.5%, and a 4 cm² chip yields e^(−0.4) ≈ 67.0%.',
        'An excursion doubles the defect density to 0.2 per cm².',
        'The 1 cm² chip falls to e^(−0.2) ≈ 81.9%, a loss of about 9 points.',
        'The 4 cm² chip falls to e^(−0.8) ≈ 44.9%, a loss of about 22 points.',
      ],
      result: 'The bigger the chip, the more each excursion costs, so finding it a few lots sooner is worth more.',
    },
    established: [
      'KLA’s 2024 annual report says that as design rules shrink, yields become more sensitive to the size and density of defects, and that its tools help customers detect, resolve and monitor excursions.',
      'The KIT lecture gives the Poisson yield model Y = e^(−A·D), with A the chip area and D the defect density.',
    ],
    illustrative: [
      'The defect densities, chip areas and the one-lot-in-four plan are round numbers for the arithmetic, not KLA or fab figures.',
      'Real defects cluster, which the KIT lecture notes raises yield above the simple Poisson estimate.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Monitoring has the same trade. A gas reading taken once a day can miss a change for up to a day, while a continuous sensor sees it within minutes.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'AI processors are large chips, which is one reason designers split them into smaller chiplets joined in one package.',
        href: '/knowledge/processes/advanced-packaging-and-heterogeneous-integration',
        linkLabel: 'Advanced packaging',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'See how an inspection tool finds a defect by comparing neighbouring dies.',
        href: '/knowledge/equipment/optical-patterned-wafer-inspection-system',
        linkLabel: 'Wafer inspection',
      },
    ],
    sources: [
      {
        id: 'kla-2024-10k',
        title: 'Annual Report (Form 10-K), fiscal 2024',
        publisher: 'KLA',
        url: 'https://ir.kla.com/sec-filings/all-sec-filings/content/0000319201-24-000021/klac-20240630.htm',
        supports: 'Yields become more sensitive to defect size and density as design rules shrink; detecting, resolving and monitoring excursions.',
      },
      {
        id: 'kit-quality-models',
        title: 'Quality Models and Yield Analysis',
        publisher: 'Karlsruhe Institute of Technology',
        url: 'https://cdnc.itec.kit.edu/downloads/03_Quality_models_and_Yield_analysis.pdf',
        supports: 'The Poisson yield model Y = e^(−A·D) and the effect of defect clustering.',
      },
    ],
  },
  {
    path: '/knowledge/computational-architecture/parametric-geometry',
    question: 'If a floor plan grows 10% each way, how much bigger is it?',
    shortAnswer:
      'Area grows with the square of the scale, while lengths grow in step with it. A plan 10% larger in both directions has 21% more floor but only 10% more outside wall. Parametric design is useful because it shows these knock-on changes as soon as one dimension moves.',
    predictions: [
      {
        prompt: 'A 20 m by 30 m floor is scaled up by 10% in both directions. How much more floor area is there?',
        options: ['10% more', '20% more', '21% more'],
        answer: 2,
        reveal: '22 × 33 = 726 m², against 600 m² before. That is 1.1 × 1.1 = 1.21, so 21% more.',
      },
      {
        prompt: 'By how much does the outside wall length of that floor grow?',
        options: ['10%', '21%', '0%'],
        answer: 0,
        reveal: 'The perimeter goes from 100 m to 110 m. Lengths scale with the factor itself, areas with its square.',
      },
    ],
    worked: {
      title: 'Floor area against wall length',
      steps: [
        'Before: 20 m × 30 m = 600 m² of floor, and 2 × (20 + 30) = 100 m of outside wall.',
        'After a 1.1 scale: 22 m × 33 m = 726 m², and 2 × (22 + 33) = 110 m of wall.',
        'Floor per metre of wall goes from 6.0 m² to 6.6 m².',
        'So a larger plan of the same shape has more floor that is further from a window or an outside wall.',
      ],
      result: 'Scale a shape by k and lengths change by k while areas change by k². A parametric model makes that visible at once.',
    },
    established: [
      'For similar figures, the ratio of perimeters equals the scale factor and the ratio of areas is the square of the scale factor.',
      'LibreTexts’ example: rectangles of 10 × 16 and 15 × 24 have scale factor 2/3, perimeters 52 and 78, and areas 160 and 360, a ratio of 4/9.',
    ],
    illustrative: [
      'The 20 m by 30 m floor is a made-up plan, and nothing here says whether it meets any building code.',
      'The map and chip examples apply the same rule to made-up cases.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Map scale works the same way. On a 1:50,000 map, 1 cm is 500 m, so 1 cm² is 500 m × 500 m, which is 0.25 km².',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Chips obey the rule too. A die 10% larger each way has 21% more area, and so collects about 21% more defects at the same defect density.',
        href: '/knowledge/suppliers/kla',
        linkLabel: 'Why big chips need defect inspection',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Check that floor areas add up before using them in decisions.',
        href: '/knowledge/computational-architecture/program-area-checker',
        linkLabel: 'Program area checker',
      },
    ],
    sources: [
      {
        id: 'libretexts-similar-polygons',
        title: 'Area and Perimeter of Similar Polygons',
        publisher: 'LibreTexts K12 Geometry',
        url: 'https://k12.libretexts.org/Bookshelves/Mathematics/Geometry/05%3A_Quadrilaterals_and_Polygons/5.22%3A_Area_and_Perimeter_of_Similar_Polygons',
        supports: 'The ratio of perimeters is the scale factor and the ratio of areas is its square; the 10 × 16 and 15 × 24 example.',
      },
    ],
  },
  {
    path: '/knowledge/physical-ai/vision-language-action-models',
    question: 'What does it take to train and run a robot foundation model?',
    shortAnswer:
      'A vision-language-action model turns camera images and a typed instruction into robot movements. OpenVLA, an open 7-billion-parameter model, took 64 data-centre GPUs two weeks to train and then runs about 6 decisions a second on one gaming GPU. Its reported success rates cover the tasks its authors tested, and no further.',
    predictions: [
      {
        prompt: 'OpenVLA was trained on 64 A100 GPUs for 14 days. About how many GPU-hours is that?',
        options: ['About 900', 'About 21,500', 'About 150,000'],
        answer: 1,
        reveal: '64 × 14 × 24 = 21,504. The authors give 21,500 A100-hours.',
      },
      {
        prompt: 'OpenVLA runs at about 6 decisions a second on one RTX 4090. How long is each step?',
        options: ['About 6 ms', 'About 167 ms', 'About 6 s'],
        answer: 1,
        reveal: '1 ÷ 6 ≈ 0.167 s. An arm moving at 0.5 m/s travels about 8 cm between decisions.',
      },
    ],
    worked: {
      title: 'Training once, adapting cheaply',
      steps: [
        'Training the base model took about 21,500 A100-hours.',
        'Adapting it to a new task with LoRA changes only 1.4% of the parameters: 1.4% of 7 billion is about 98 million.',
        'The authors say that adaptation takes 10 to 15 hours on one A100.',
        '15 ÷ 21,500 ≈ 0.07%, so the expensive part is paid once and each new task costs a tiny share of it.',
      ],
      result: 'Big robot models concentrate cost in pretraining. After that, adapting and running them fits on a single GPU, at a speed that limits how fast the robot can react.',
    },
    established: [
      'OpenVLA is a 7-billion-parameter open model trained on 970k real robot demonstrations, on 64 A100 GPUs for 14 days (21,500 A100-hours).',
      'Its authors report it beats the 55-billion-parameter RT-2-X by 16.5 percentage points of absolute success across 29 tasks on two robot types.',
      'It runs at about 6 Hz on one RTX 4090, and LoRA adaptation, changing 1.4% of the parameters, takes 10 to 15 hours on one A100.',
    ],
    illustrative: [
      'The 0.5 m/s arm speed is a round number to show what 6 Hz means in distance, not a figure from the paper.',
      'The success figures are the authors’ own results on their task set, not an independent test.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A robot or drone working near a crater has the same budget. At 6 decisions a second, anything that changes faster than that is seen late.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Those 21,500 GPU-hours ran on data-centre GPUs that carry stacked memory beside the processor in one package.',
        href: '/knowledge/processes/advanced-packaging-and-heterogeneous-integration',
        linkLabel: 'Advanced packaging',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'See how simulated training data can stand in for real camera images.',
        href: '/knowledge/physical-ai/simulation-and-domain-randomization',
        linkLabel: 'Domain randomization',
      },
    ],
    sources: [
      {
        id: 'openvla',
        title: 'OpenVLA: An Open-Source Vision-Language-Action Model',
        publisher: 'Kim et al., 2024 (arXiv 2406.09246)',
        url: 'https://ar5iv.arxiv.org/html/2406.09246',
        supports: '7B parameters, 970k demonstrations, 64 A100s for 14 days (21,500 A100-hours), 16.5-point margin over RT-2-X across 29 tasks, about 6 Hz on an RTX 4090, LoRA on 1.4% of parameters in 10 to 15 hours on one A100.',
      },
    ],
  },
  {
    path: '/knowledge/suppliers/applied-materials',
    question: 'How do you grow a film exactly 2 nanometres thick?',
    shortAnswer:
      'Applied Materials makes machines that deposit, implant and polish the layers of a chip. One of its methods, atomic layer deposition, adds material one thin layer per cycle, and each cycle stops by itself. So thickness is set by counting cycles, and the film coats the sides and bottoms of 3D shapes as evenly as the top.',
    predictions: [
      {
        prompt: 'A film grows 1.0 Å per cycle. How many cycles make it 2 nm thick?',
        options: ['2', '20', '200'],
        answer: 1,
        reveal: '2 nm is 20 Å, and 20 ÷ 1.0 = 20 cycles. Thickness is set by counting, not by timing a flow.',
      },
      {
        prompt: 'In a deep, narrow trench, how does the film at the bottom compare with the film at the top?',
        options: ['Much thinner', 'About the same', 'Much thicker'],
        answer: 1,
        reveal: 'Each cycle stops once the surface is covered, wherever that surface is. Applied describes ALD films as extremely conformal and uniform in thickness.',
      },
    ],
    worked: {
      title: 'How long 20 cycles take',
      steps: [
        'In the University of Pennsylvania aluminium oxide recipe at 200 °C, each cycle is a 0.015 s water pulse, 8 s wait, a 0.015 s precursor pulse and 8 s wait: about 16 s.',
        '20 cycles × 16 s ≈ 320 s, a little over 5 minutes, for 2 nm at 1.0 Å per cycle.',
        'At 300 °C the waits are 3 s each, so a cycle is about 6 s and 20 cycles take about 2 minutes, at the same 1.0 Å per cycle.',
        'Most of the time is waiting for the gas to clear, which is the price of a reaction that stops itself.',
      ],
      result: 'ALD trades speed for control: thickness is counted in cycles, and each cycle is mostly purge time.',
    },
    established: [
      'Applied Materials says ALD builds material a monolayer at a time through a self-limiting surface reaction, so film thickness depends only on the number of cycles, and the films are extremely conformal.',
      'The University of Pennsylvania recipe page gives aluminium oxide growth of 0.91 to 1.0 Å per cycle between 150 and 300 °C, with 0.015 s pulses and waits of 8 s at 200 °C and 3 s at 300 °C.',
    ],
    illustrative: [
      'The 2 nm target is a round number for the arithmetic. Cycle times leave out valve and handling overhead.',
      'Production tools from Applied and others use their own recipes, which this lesson does not describe.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: ash from each eruption settles as its own layer, and geologists count layers to read the history. ALD runs that idea forward: count the layers to set the thickness.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Modern transistors are 3D shapes, and a film that coats every side evenly is part of how they are built at the scale AI processors need.',
        href: '/knowledge/processes/thin-film-deposition',
        linkLabel: 'Thin-film deposition',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'After films go on, some must be polished flat.',
        href: '/knowledge/equipment/chemical-mechanical-planarization-polisher',
        linkLabel: 'CMP polisher',
      },
    ],
    sources: [
      {
        id: 'applied-ald',
        title: 'Atomic Layer Deposition',
        publisher: 'Applied Materials',
        url: 'https://www.appliedmaterials.com/us/en/semiconductor/products/processes/ald.html',
        supports: 'Monolayer-at-a-time growth, self-limiting reaction, thickness set by cycle count, conformal films.',
      },
      {
        id: 'upenn-ald-recipes',
        title: 'ALD Recipes',
        publisher: 'University of Pennsylvania, Singh Center for Nanotechnology',
        url: 'https://www.engineering.upenn.edu/~nanosop/ALD_Recipes.htm',
        supports: 'Aluminium oxide growth per cycle at 150 to 300 °C, and the pulse and wait times for each temperature.',
      },
    ],
  },
  {
    path: '/knowledge/equipment/die-attach-flip-chip-and-thermocompression-bonder',
    question: 'How precisely must a chip be placed to connect at a 10 µm pitch?',
    shortAnswer:
      'A bonder picks up a die, lines it up and joins it to a substrate or another chip. Packaging is moving to finer connection pitches to fit more links between chips. Halving the pitch gives four times the connections per square millimetre, and placement has to get about ten times finer than the pitch.',
    predictions: [
      {
        prompt: 'Connection pitch shrinks from 40 µm to 10 µm. How many more connections fit per mm²?',
        options: ['4 times', '16 times', '40 times'],
        answer: 1,
        reveal: 'Density is 1 ÷ pitch². 40 µm gives 625 per mm² and 10 µm gives 10,000 per mm², which is 16 times more.',
      },
      {
        prompt: 'By Besi’s rule of thumb, what placement accuracy does a 10 µm pitch need?',
        options: ['About 10 µm', 'About 1 µm', 'About 0.1 µm'],
        answer: 1,
        reveal: 'Besi gives placement accuracy at 3σ of roughly the pitch divided by 10, so about 1 µm.',
      },
    ],
    worked: {
      title: 'Pitch, density and placement',
      steps: [
        'At 40 µm pitch: 1,000 ÷ 40 = 25 connections per mm along each side, so 25² = 625 per mm². Placement needs about 4 µm.',
        'At 10 µm: 100² = 10,000 per mm², and placement needs about 1 µm.',
        'At 2 µm: 500² = 250,000 per mm², and placement needs about 0.2 µm, or 200 nm.',
        'Besi shows a gantry at 2 µm at 3σ and an alignment method at 200 nm at 3σ, so each pitch step needs a different class of machine.',
      ],
      result: 'Connections grow with the square of the pitch shrink, and placement accuracy has to shrink in step with the pitch.',
    },
    established: [
      'Besi’s ECTC presentation gives placement accuracy at 3σ of about the bump pitch divided by 10, and areal density as 1 over pitch squared.',
      'It lists roadmaps from 40 to 10 µm pitch for 2.5D and 3D packages and 10 to 2 µm for chiplet platforms, a gantry at 2 µm at 3σ, and 200 nm at 3σ at 1,000 units per hour.',
    ],
    illustrative: [
      'The three pitches are chosen from Besi’s roadmap ranges to show the arithmetic, not taken from any one product.',
      'Real bonds also depend on surface preparation, heat, force and flatness, which the arithmetic leaves out.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'Grids work the same way on a map: halve the spacing between monitoring points and you need four times as many points to cover the same ground.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'AI packages place memory and processor chiplets side by side or stacked, and finer pitch means more wires between them in the same space.',
        href: '/knowledge/processes/advanced-packaging-and-heterogeneous-integration',
        linkLabel: 'Advanced packaging',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Every die placed in a package should be tested first.',
        href: '/knowledge/suppliers/amkor-technology',
        linkLabel: 'Amkor and package testing',
      },
    ],
    sources: [
      {
        id: 'besi-ectc-behler',
        title: 'Besi presentation at ECTC (Behler)',
        publisher: 'Besi',
        url: 'https://www.ectc.net/files/68/Behler%20Besi.pdf',
        supports: 'Placement accuracy at 3σ of about pitch divided by 10; density 1 over pitch squared; pitch roadmaps; 2 µm and 200 nm at 3σ placement figures.',
      },
    ],
  },
  {
    path: '/knowledge/processes/thermal-oxidation-diffusion-and-furnace-processing',
    question: 'How long does it take to grow 100 nm of oxide on silicon?',
    shortAnswer:
      'Heated silicon reacts with oxygen or steam to grow silicon dioxide. The Deal–Grove model predicts how thick it gets: growth is steady at first, then slows because the oxidant has to pass through the oxide already grown. At 1000 °C, steam grows 100 nm in about 10 minutes, while dry oxygen takes about 3 hours.',
    predictions: [
      {
        prompt: 'At 1000 °C on bare silicon, how does steam compare with dry oxygen for growing 100 nm of oxide?',
        options: ['About the same time', 'Steam is about 20 times faster', 'Dry oxygen is faster'],
        answer: 1,
        reveal: 'The model gives about 10 minutes in steam and about 3.2 hours in dry oxygen, roughly 19 times longer.',
      },
      {
        prompt: 'Steam grows 100 nm in about 10 minutes. About how long does 200 nm take?',
        options: ['About 20 minutes', 'About 24 minutes', 'About 40 minutes'],
        answer: 1,
        reveal: 'About 24 minutes. Growth is already slowing, and by 1 µm it takes about 4.5 hours, not 100 minutes.',
      },
    ],
    worked: {
      title: 'Steam at 1000 °C on (100) silicon',
      steps: [
        'Deal–Grove: x² + A·x = B·t for silicon with no starting oxide, where B is the parabolic and B/A the linear rate constant.',
        'From the Arrhenius table at 1000 °C (kT ≈ 0.1097 eV): B ≈ 386 × e^(−0.78/0.1097) ≈ 0.32 µm² per hour, and B/A ≈ 1.63×10⁸ × e^(−2.05/0.1097) ÷ 1.68 ≈ 0.74 µm per hour, so A ≈ 0.42 µm.',
        'For x = 0.1 µm: t = (0.01 + 0.042) ÷ 0.32 ≈ 0.17 h, about 10 minutes.',
        'For x = 1 µm: t = (1 + 0.42) ÷ 0.32 ≈ 4.5 hours. Ten times the thickness takes about 27 times as long.',
      ],
      result: 'Thin oxides grow nearly in step with time; thick ones grow with roughly its square root, because the oxidant must cross the layer already there.',
    },
    established: [
      'The Deal–Grove relation x₀² + A·x₀ = B(t + τ), with B the parabolic rate constant and B/A the linear rate constant, as given in the TU Wien dissertation.',
      'Its Arrhenius table for (111) silicon at one atmosphere: dry O₂ B = 772 µm²/h × e^(−1.23 eV/kT), B/A = 6.23×10⁶ µm/h × e^(−2.00 eV/kT); steam B = 386 µm²/h × e^(−0.78 eV/kT), B/A = 1.63×10⁸ µm/h × e^(−2.05 eV/kT). For (100) silicon, divide the B/A prefactor by 1.68.',
    ],
    illustrative: [
      'The times are computed from those constants for bare (100) silicon at 1000 °C with no starting oxide; real furnaces add ramp time, and very thin dry oxides can depart from the model.',
      'The lava comparison is a loose analogy, not a calculation.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: the crust on a lava lake also thickens more slowly as it grows, because heat has to pass through the crust already formed.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Every chip in an AI server goes through furnace steps like this, and each step’s heat adds to what earlier layers have to survive. Ion implantation is one of the steps that shares that heat budget.',
        href: '/knowledge/processes/ion-implantation-and-annealing',
        linkLabel: 'Ion implantation',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Thin films can also be grown one atomic layer at a time.',
        href: '/knowledge/suppliers/applied-materials',
        linkLabel: 'Atomic layer deposition',
      },
    ],
    sources: [
      {
        id: 'tuwien-hollauer-oxidation',
        title: 'Modeling of Thermal Oxidation and Stress Effects, section 2 (Deal–Grove model)',
        publisher: 'TU Wien, Institute for Microelectronics (Hollauer dissertation)',
        url: 'https://www.iue.tuwien.ac.at/phd/hollauer/node16.html',
        supports: 'The Deal–Grove relation, its linear and parabolic limits, and the Arrhenius rate constants for dry and wet oxidation, with the 1.68 factor for (100) silicon.',
      },
    ],
  },
  {
    path: '/knowledge/processes/wire-bonding-and-flip-chip-interconnect',
    question: 'Why do big chips use bumps underneath instead of wires around the edge?',
    shortAnswer:
      'Wire bonding connects pads around the edge of a chip with thin gold, copper or aluminium wires. Flip chip turns the chip over and connects it through a grid of bumps across its whole face. Edge pads grow with the chip’s side length, but a grid grows with its area, so larger chips run out of edge long before they run out of face.',
    predictions: [
      {
        prompt: 'A 5 mm square chip has one row of 25 µm wire-bond pads at 160 µm pitch around its edge. About how many pads fit?',
        options: ['About 31', 'About 125', 'About 960'],
        answer: 1,
        reveal: 'The edge is 4 × 5 mm = 20 mm, and 20,000 ÷ 160 = 125 pads.',
      },
      {
        prompt: 'Double the chip to 10 mm square. How do the edge pads and a full grid at the same pitch change?',
        options: ['Both double', 'Edge pads double, the grid quadruples', 'Both quadruple'],
        answer: 1,
        reveal: 'The edge doubles to 250 pads. A grid of 31 × 31 = 961 becomes 62 × 62 = 3,844, four times as many.',
      },
    ],
    worked: {
      title: 'Edge against face on a 5 mm chip',
      steps: [
        'Tyndall’s rules give 160 µm minimum pad pitch for 25 µm gold or copper ball bonds, and 120 µm for 17 µm gold.',
        'One row around a 5 mm chip: 20,000 ÷ 160 = 125 pads, or 20,000 ÷ 120 ≈ 166 with the finer wire.',
        'A grid at the same 160 µm pitch across the face: 5,000 ÷ 160 ≈ 31 per side, so 31 × 31 = 961 sites, about 7.7 times as many.',
        'At 10 mm the gap widens: 250 edge pads against 3,844 grid sites, about 15 times as many.',
      ],
      result: 'Edge connections scale with the side of the chip and grid connections with its area, so the bigger the chip, the more a grid wins.',
    },
    established: [
      'Tyndall National Institute’s wire-bond design rules list ball bonding with 17, 25 and 50 µm gold and 25 µm copper wire, and wedge bonding with gold and 25 µm aluminium.',
      'They give minimum chip pad pitch of 120 µm for 17 µm gold, 160 µm for 25 µm gold, copper and aluminium, and 300 µm for 50 µm gold.',
    ],
    illustrative: [
      'The single row of pads, the 5 and 10 mm chip sizes and the 160 µm grid are made-up cases for the arithmetic. Real chips use staggered rows, and real bump grids use their own, usually finer, pitches.',
      'The grid figure counts sites, not the number a real design would use for signals, power and ground.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: stations placed around the rim of a crater grow with its circumference, while stations covering its floor grow with its area.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'AI processors are large and need thousands of power and data connections, which is why they sit on bump grids and, increasingly, on finer-pitch packages beside their memory.',
        href: '/knowledge/processes/advanced-packaging-and-heterogeneous-integration',
        linkLabel: 'Advanced packaging',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'See how precisely a chip must be placed as the pitch shrinks.',
        href: '/knowledge/equipment/die-attach-flip-chip-and-thermocompression-bonder',
        linkLabel: 'Die bonders',
      },
    ],
    sources: [
      {
        id: 'tyndall-wirebond-rules',
        title: 'Wirebond Process Capabilities and Design Rules',
        publisher: 'Tyndall National Institute',
        url: 'https://www.tyndall.ie/contentFiles/files/Wirebond_Process_Capabilities_%26_Design_Rules(1).pdf',
        supports: 'Wire materials and diameters for ball and wedge bonding, and minimum chip pad size and pitch for each.',
      },
    ],
  },
  {
    path: '/knowledge/equipment/blade-and-laser-dicing-singulation-system',
    question: 'How many chips are lost to the cuts between them?',
    shortAnswer:
      'A dicing system cuts a finished wafer into separate chips, along streets left between them. A saw blade needs a wider street than stealth dicing, where a laser weakens the silicon from inside and the chips are pulled apart. For large chips the street costs little, but for small chips it can cost one wafer in ten.',
    predictions: [
      {
        prompt: 'About how many 10 mm × 10 mm chips fit on a 300 mm wafer, allowing for the curved edge?',
        options: ['About 640', 'About 707', 'About 900'],
        answer: 0,
        reveal: 'Wafer area ÷ chip area is about 707, but partial chips at the edge are lost. The edge-corrected formula gives about 640.',
      },
      {
        prompt: 'Streets shrink from 80 µm to 20 µm. Which chips gain more?',
        options: ['10 mm chips', '1 mm chips', 'Both gain the same share'],
        answer: 1,
        reveal: '10 mm chips gain about 1.3%. 1 mm chips gain about 12%, because the street is a much bigger share of each small chip’s pitch.',
      },
    ],
    worked: {
      title: 'Gross dies on a 300 mm wafer',
      steps: [
        'Formula: dies ≈ π(d/2)² ÷ S − π·d ÷ √(2S), with d the wafer diameter and S the area of one chip plus its share of street.',
        '10 mm chips, no street: 70,686 ÷ 100 − 942.5 ÷ 14.14 ≈ 707 − 67 ≈ 640.',
        'Add an 80 µm street: pitch 10.08 mm, about 630 dies. A 20 µm street gives about 638, 8 more.',
        '1 mm chips: about 59,985 dies with 80 µm streets and about 67,288 with 20 µm, over 7,000 more.',
      ],
      result: 'The narrower the street, the more chips per wafer, and the gain grows as chips get smaller.',
    },
    established: [
      'AnySilicon gives the gross-die formula with an edge correction, its 300 mm example of about 706 dies of 10 × 10 mm before edge loss, and notes that ignoring scribe lines can overstate the count by 5 to 10%.',
      'DISCO says stealth dicing forms a modified layer inside the wafer with a focused laser, separates dies by expanding the tape, allows a narrow kerf and smaller streets, is dry, and is expected to raise the number of dies per wafer.',
    ],
    illustrative: [
      'The 80 µm and 20 µm street widths are round numbers for the comparison, not figures from DISCO or any fab.',
      'The formula ignores the wafer’s edge exclusion zone, test structures and notch, so real counts are lower.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: paths between plots on a hillside cost little when the plots are large, but a dense grid of small plots can lose much of its ground to paths.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Large AI chips lose more to the curved wafer edge than to streets, which is one more reason to split them into smaller chiplets.',
        href: '/knowledge/suppliers/kla',
        linkLabel: 'Why big chips yield less',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'After dicing, each chip is picked up and placed in its package.',
        href: '/knowledge/equipment/die-attach-flip-chip-and-thermocompression-bonder',
        linkLabel: 'Die bonders',
      },
    ],
    sources: [
      {
        id: 'anysilicon-die-per-wafer',
        title: 'Die per wafer formula and calculators',
        publisher: 'AnySilicon',
        url: 'https://anysilicon.com/die-per-wafer-formula-free-calculators',
        supports: 'The gross-die formula with edge correction, the 300 mm and 10 × 10 mm example, and the effect of ignoring scribe lines.',
      },
      {
        id: 'disco-stealth-dicing',
        title: 'Stealth Dicing',
        publisher: 'DISCO',
        url: 'https://disco.co.jp/eg/solution/library/laser/stealth.html',
        supports: 'Internal laser modification, tape expansion, narrow kerf and street reduction, a dry process, and more dies per wafer.',
      },
    ],
  },
  {
    path: '/knowledge/equipment/semiconductor-wafer-prober',
    question: 'If a prober tests four chips at once, is testing four times faster?',
    shortAnswer:
      'A wafer prober steps a wafer under a probe card so a tester can check each chip before it is cut out. Testing several chips in one touchdown raises output, but the tester rarely runs all of them fully in parallel, and at the round edge of the wafer some probe sites land on nothing. Both losses mean four sites give less than four times the chips per hour.',
    predictions: [
      {
        prompt: 'One chip takes 4 s to test. Four chips tested together take 6 s. Chips per hour go from 900 to about:',
        options: ['3,600', '2,400', '1,200'],
        answer: 1,
        reveal: '4 chips × 3,600 s ÷ 6 s = 2,400 an hour. That is 2.7 times more, not 4, because the four tests overlap only partly.',
      },
      {
        prompt: 'A second test program takes 5 s for one chip and 7 s for four. It scores better on multisite efficiency. Which program tests more chips per hour?',
        options: ['The 4 s and 6 s program', 'The 5 s and 7 s program', 'They tie'],
        answer: 0,
        reveal: 'The second program scores 86.7% against 83.3%, yet gives about 2,057 chips an hour against 2,400. A higher efficiency score can hide a slower test.',
      },
    ],
    worked: {
      title: 'Chips per hour from four test sites',
      steps: [
        'Multisite efficiency = 1 − (t4 − t1) ÷ ((N − 1) × t1), with t1 the time for one chip and t4 the time for N = 4 chips.',
        'First program: 1 − 2 ÷ (3 × 4) = 83.3%. Output 4 × 3,600 ÷ 6 = 2,400 chips an hour, against 900 for one site.',
        'Second program: 1 − 2 ÷ (3 × 5) = 86.7%. Output 4 × 3,600 ÷ 7 ≈ 2,057 chips an hour.',
        'At the wafer edge, a touchdown with 5 of 8 sites on real chips uses 62.5% of the card.',
      ],
      result: 'More sites help, but the output in chips per hour, not the efficiency score, is the number to compare.',
    },
    established: [
      'Advantest gives the industry definition of multisite efficiency, the throughput formula of N × 3,600 ÷ test time, and the worked cases of 4 s and 6 s, and 5 s and 7 s, where efficiency rose while throughput fell.',
      'Teradyne defines touchdown efficiency with the example of 5 of 8 dies touched, or 62.5%, and found that once it was counted an 8-site card gave a 5.1% better cost of test than a 14-site card.',
    ],
    illustrative: [
      'The chips-per-hour figures leave out the time the prober takes to step between touchdowns, so a real line is slower.',
      'The test times come from Advantest’s example tables, not from any one chip.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: one recorder reading four seismometers saves time only if it can read them together. If it must wait on each in turn, adding sensors adds little.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Wafer sort decides how many bad chips slip into expensive AI packages, and the prober sets how many chips an hour that test can cover.',
        href: '/knowledge/processes/wafer-acceptance-test-and-wafer-sort',
        linkLabel: 'How many bad chips pass wafer sort',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'After testing, the wafer is cut into separate chips.',
        href: '/knowledge/equipment/blade-and-laser-dicing-singulation-system',
        linkLabel: 'Wafer dicing',
      },
    ],
    sources: [
      {
        id: 'advantest-multisite-efficiency',
        title: 'Multi-Site Efficiency and Throughput',
        publisher: 'Advantest (Joe Kelly)',
        url: 'https://www3.advantest.com/documents/11348/d05328f9-2d91-4372-9a13-8344373c03b4',
        supports: 'The multisite efficiency definition, the throughput formula and the 4 s, 6 s and 5 s, 7 s examples.',
      },
      {
        id: 'teradyne-cost-of-test',
        title: 'Test strategy implications on cost of test',
        publisher: 'Electronic Design (Randy Kramer, Teradyne), 2018',
        url: 'https://www.electronicdesign.com/technologies/test-measurement/article/21208080/test-strategy-implications-on-cost-of-test',
        supports: 'Touchdown efficiency, the 5 of 8 example, and the 8-site against 14-site comparison.',
      },
    ],
  },
  {
    path: '/knowledge/equipment/semiconductor-encapsulation-and-molding-system',
    question: 'Why does the plastic around a chip make the package bend?',
    shortAnswer:
      'A molding system presses epoxy compound around chips and cures it into the package body. The compound sets hot and then cools, and it shrinks several times more than silicon as it does. Bonded together, the two cannot shrink apart, so the package bends instead. Compounds that expand less, mostly by holding more silica filler, bend packages less.',
    predictions: [
      {
        prompt: 'A 20 mm strip cools by 150 °C. Silicon expands 2.8 ppm per °C and the mold compound 12. How much more does the compound shrink?',
        options: ['About 3 µm', 'About 28 µm', 'About 280 µm'],
        answer: 1,
        reveal: 'Compound: 20,000 µm × 12 × 10⁻⁶ × 150 = 36 µm. Silicon: 8.4 µm. The gap is about 28 µm, which the package takes up by bending.',
      },
      {
        prompt: 'Switch to a compound at 7 ppm per °C. What happens to the gap?',
        options: ['It falls by about half', 'It falls by about 40%', 'It barely changes'],
        answer: 0,
        reveal: 'The gap becomes 20,000 × (7 − 2.8) × 10⁻⁶ × 150 = 12.6 µm, about 54% less. Lower-expansion compounds caused less warpage in Amkor’s simulations.',
      },
    ],
    worked: {
      title: 'Shrink mismatch over 20 mm',
      steps: [
        'Mismatch = length × (compound expansion − silicon expansion) × temperature drop.',
        'At 12 ppm per °C: 20,000 µm × 9.2 × 10⁻⁶ × 150 = 27.6 µm.',
        'At 7 ppm per °C: 20,000 µm × 4.2 × 10⁻⁶ × 150 = 12.6 µm.',
        'An organic substrate at 25 to 30 ppm per °C sits even further from silicon than the compound does.',
      ],
      result: 'Lowering the compound’s expansion toward silicon’s more than halves the shrink mismatch.',
    },
    established: [
      'Semiconductor Engineering gives silicon at 2.8 ppm per °C, copper at 15 to 17, FR4 boards at 14 to 17 and organic substrates at 25 to 30. It reports Amkor’s simulated compounds at 7 to 12 ppm per °C below their glass transition and 22 to 46 above it, with glass transitions from 145 to 175 °C.',
      'The same article says warpage comes from mismatched expansion, that lower-expansion compounds caused less warpage, and that warpage near 100 µm is not unheard of.',
    ],
    illustrative: [
      'The 150 °C drop is a round number for cooling from a typical molding temperature to room temperature, not a figure from the article.',
      'The sums give free shrink only. In a real package the layers are bonded, so the mismatch turns into bending and stress rather than a gap.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: a lava crust that cools and shrinks over hotter rock cannot pull away from it, so it cracks and buckles.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'AI packages hold several large chips on one wide base, and the wider the package, the more the same mismatch bends it.',
        href: '/knowledge/processes/advanced-packaging-and-heterogeneous-integration',
        linkLabel: 'Advanced packaging',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Molded packages are then run hot to find weak parts before they ship.',
        href: '/knowledge/processes/final-test-burn-in-and-system-level-test',
        linkLabel: 'Burn-in and final test',
      },
    ],
    sources: [
      {
        id: 'semiengineering-warpage',
        title: 'Controlling Warpage In Advanced Packages',
        publisher: 'Semiconductor Engineering (Laura Peters), 2024',
        url: 'https://semiengineering.com/controlling-warpage-in-advanced-packages',
        supports: 'Expansion figures for silicon, copper, boards, substrates and Amkor’s compounds, glass transition range, and the link between lower compound expansion and less warpage.',
      },
    ],
  },
  {
    path: '/knowledge/processes/ic-design-to-tapeout',
    question: 'How much of each clock tick is left for the chip’s logic?',
    shortAnswer:
      'Before a design is released to make masks, every path between two flip-flops must fit inside one clock tick. Part of each tick is spent by the flip-flops themselves, and that part does not shrink when the clock speeds up. So a faster clock squeezes the time left for logic much harder than the change in clock speed suggests.',
    predictions: [
      {
        prompt: 'A 300 ps clock, a flip-flop output delay of 100 ps and a setup time of 80 ps. How long can the logic between flip-flops take?',
        options: ['300 ps', '220 ps', '120 ps'],
        answer: 2,
        reveal: 'The data must leave one flip-flop, pass the logic and settle before the next clock edge: 300 − 100 − 80 = 120 ps.',
      },
      {
        prompt: 'The clock slows by a third, from 300 ps to 400 ps. How much more time does the logic get?',
        options: ['About a third more', 'About 83% more', 'Twice as much'],
        answer: 1,
        reveal: 'The logic budget goes from 120 ps to 220 ps, 83% more, because the 180 ps spent by the flip-flops stays the same.',
      },
    ],
    worked: {
      title: 'Setup slack on one path',
      steps: [
        'Rule: flip-flop delay + slowest logic delay + setup time must not exceed the clock period.',
        '100 MHz clock, 10 ns period: 2 ns flip-flop delay, 5 ns slowest logic, 2 ns setup. 10 − 2 − 5 − 2 = 1 ns of slack, so the path passes.',
        '300 ps clock: 300 − 100 − 80 leaves 120 ps for logic. At 400 ps it leaves 220 ps; at 250 ps only 70 ps.',
        'Timing signoff repeats this check on every path in the design before the tape-out database is released.',
      ],
      result: 'The fixed flip-flop overhead takes a growing share of each tick as clocks get faster.',
    },
    established: [
      'Cornell’s ECE 2300 timing notes give the setup constraint: the flip-flop’s maximum delay plus the slowest logic delay plus the setup time must not exceed the clock period.',
      'University of Washington’s CSE 371 timing lecture defines setup slack, and uses a 100 MHz example with 2 ns flip-flop output delay, 2 ns setup time and 5 ns slowest data path, and a practice case of a 300 ps clock with 100 ps output delay and 80 ps setup time.',
    ],
    illustrative: [
      'The lecture poses the 300 ps case as a question. The 120 ps answer and the 400 ps and 250 ps variations are worked here, not taken from the slides.',
      'Real signoff also counts clock skew, wire delay and slow and fast process corners, so actual budgets are tighter.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: if sounding the alarm and reaching the road always takes the same time, a shorter warning loses its spare minutes fastest.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'One reason designers add more parallel units rather than push clocks higher: past a point, fixed overhead takes most of each tick.',
        href: '/knowledge/processes/advanced-packaging-and-heterogeneous-integration',
        linkLabel: 'Advanced packaging',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'The released design becomes the patterns written onto photomasks.',
        href: '/knowledge/equipment/electron-beam-mask-writer',
        linkLabel: 'Mask writing',
      },
    ],
    sources: [
      {
        id: 'cornell-ece2300-timing',
        title: 'Supplementary Notes: Timing Analysis (ECE 2300)',
        publisher: 'Cornell University, 2025',
        url: 'https://web.csl.cornell.edu/courses/ece2300/pdf/timing-analysis-notes.pdf',
        supports: 'The setup-time constraint and the definition of setup time.',
      },
      {
        id: 'uw-cse371-timing',
        title: 'CSE 371 Lecture 11: Timing',
        publisher: 'University of Washington, 2026',
        url: 'https://courses.cs.washington.edu/courses/cse371/26sp/lectures/11/EECSE371-Sp26-11-Timing.pdf',
        supports: 'The setup slack definition, the 100 MHz example values and the 300 ps practice case.',
      },
    ],
  },
  {
    path: '/knowledge/processes/underfill-molding-and-package-encapsulation',
    question: 'Why do tiny solder bumps crack, and how does underfill stop it?',
    shortAnswer:
      'A flip chip sits on solder bumps above a board that expands several times more than silicon. Each time the device heats and cools, the bumps are bent sideways, most of all at the chip’s corners, and they slowly fatigue. Underfill is an epoxy flowed into the gap under the chip. It bonds chip and board together so the bumps no longer take the whole strain, and in published tests joints lasted 9 to 89 times longer.',
    predictions: [
      {
        prompt: 'A chip twice as wide sits on the same board and bumps. What happens to the strain on its corner bumps?',
        options: ['It stays the same', 'It doubles', 'It quadruples'],
        answer: 1,
        reveal: 'Strain grows in step with the distance from the chip’s centre to the bump, so a chip twice as wide doubles it at the corners.',
      },
      {
        prompt: 'In published flip-chip thermal cycling tests, how much longer did solder joints last with underfill?',
        options: ['About 10% longer', 'About twice as long', 'From 9 to 89 times longer'],
        answer: 2,
        reveal: 'A University of Maryland review of the published data found life multiplied by at least 9 and up to 89, with other work reporting more than 200.',
      },
    ],
    worked: {
      title: 'Corner bump strain without underfill',
      steps: [
        'Engelmaier’s estimate: strain = F × D × Δα × ΔT ÷ (2h), with D the distance from the chip’s centre and h the bump height.',
        'Silicon at 2.8 ppm per °C on an FR4 board at 17 gives Δα = 14.2 ppm per °C.',
        'With F = 1, a 100 °C swing and 0.1 mm bumps: at D = 5 mm, 5 × 14.2 × 10⁻⁶ × 100 ÷ 0.2 = 3.55%.',
        'At D = 10 mm the strain is 7.1%, twice as much, on every single cycle.',
      ],
      result: 'Bigger chips strain their corner bumps harder, which is why large flip chips rely on underfill.',
    },
    established: [
      'Serebreni’s 2019 University of Maryland dissertation gives Engelmaier’s strain estimate, F × D × Δα × ΔT ÷ 2h, and reports that published flip-chip data show underfill multiplying fatigue life by at least 9 and up to 89, with others reporting more than 200. It also notes the gain rises sharply for underfills with expansion below about 30 ppm per °C.',
      'Semiconductor Engineering gives silicon’s expansion as 2.8 ppm per °C and FR4 boards as 14 to 17.',
    ],
    illustrative: [
      'F = 1, a 100 °C swing and 0.1 mm bump height are round numbers chosen for the sum, not values from either source.',
      'The estimate is first-order. Real joints also depend on solder alloy, pad design and how fast the temperature changes.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: a long bridge deck on stiff pillars would crack them as it expands, so engineers add joints and bearings. Underfill does the opposite, gluing everything so no single joint takes the movement.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'AI packages are among the widest flip-chip assemblies made, so their corner bumps sit far from the centre and need underfill to survive heating and cooling.',
        href: '/knowledge/processes/wire-bonding-and-flip-chip-interconnect',
        linkLabel: 'Wire bonding vs flip chip',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'The molding compound around the chip brings its own expansion mismatch.',
        href: '/knowledge/equipment/semiconductor-encapsulation-and-molding-system',
        linkLabel: 'Chip molding',
      },
    ],
    sources: [
      {
        id: 'serebreni-umd-2019',
        title: 'A Thermomechanical Fatigue Life Prediction Methodology for Ball Grid Array Components with Reworkable Underfill',
        publisher: 'University of Maryland (M. Serebreni, doctoral dissertation), 2019',
        url: 'https://core.ac.uk/download/231817988.pdf',
        supports: 'Engelmaier’s strain estimate, the 9 to 89 times fatigue life gain from underfill in published flip-chip data, and the effect of underfill expansion.',
      },
      {
        id: 'semiengineering-warpage-underfill',
        title: 'Controlling Warpage In Advanced Packages',
        publisher: 'Semiconductor Engineering (Laura Peters), 2024',
        url: 'https://semiengineering.com/controlling-warpage-in-advanced-packages',
        supports: 'Expansion figures for silicon and FR4 boards.',
      },
    ],
  },
  {
    path: '/knowledge/equipment/euv-and-high-na-euv-lithography-scanner',
    question: 'What does High-NA EUV buy, and what does it give up?',
    shortAnswer:
      'An EUV scanner prints chip patterns with 13.5 nm light reflected off mirrors. High-NA scanners collect light over a wider cone, numerical aperture 0.55 instead of 0.33, so they print finer lines. The catch is the exposure field: High-NA prints an area half the size, so the largest chips must be split or printed in two halves.',
    predictions: [
      {
        prompt: 'Numerical aperture rises from 0.33 to 0.55 with the same light and process. How much smaller can lines be?',
        options: ['About 1.2 times', 'About 1.7 times', 'About 3 times'],
        answer: 1,
        reveal: 'Line width scales with wavelength ÷ NA, so 0.55 ÷ 0.33 ≈ 1.67. ASML quotes features 1.7 times smaller.',
      },
      {
        prompt: 'If lines are 1.7 times smaller in both directions, how many more transistors fit in the same area?',
        options: ['About 1.7 times', 'About 2.9 times', 'About 5 times'],
        answer: 1,
        reveal: 'Area shrinks with the square: 1.67² ≈ 2.8. ASML quotes transistor densities 2.9 times higher.',
      },
    ],
    worked: {
      title: 'Rayleigh’s formula for both scanners',
      steps: [
        'Smallest printable line = k1 × wavelength ÷ NA.',
        'High-NA prints 8 nm with 13.5 nm light at NA 0.55, so k1 = 8 × 0.55 ÷ 13.5 ≈ 0.33.',
        'The same k1 at NA 0.33 gives 0.33 × 13.5 ÷ 0.33 ≈ 13.3 nm.',
        'Density gain = (0.55 ÷ 0.33)² ≈ 2.8, but each exposure covers half the area.',
      ],
      result: 'Finer lines come at the cost of a smaller field, which matters most for the biggest chips.',
    },
    established: [
      'ASML says High-NA raises numerical aperture from 0.33 to 0.55, uses 13.5 nm light, gives a critical dimension of 8 nm, raises transistor density 2.9 times, and demagnifies 4 times in one direction and 8 times in the other, so the exposure field is half the size of NXE systems.',
      'ASML says the EXE:5000 prints more than 185 wafers an hour, at a dose of 50 mJ per cm², with features 1.7 times smaller than NXE systems.',
      'ASML’s Rayleigh criterion page gives the resolution formula, line width = k1 × wavelength ÷ NA.',
    ],
    illustrative: [
      'Holding k1 the same on both scanners is a simplification for the comparison, so the 13.3 nm figure is worked here, not quoted by ASML.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: a telephoto lens shows finer detail of the crater rim, but each photo covers less of the mountain.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'The largest AI chips already fill a full exposure field. With half the field, designs either split into chiplets joined in a package or stitch two exposures together.',
        href: '/knowledge/processes/advanced-packaging-and-heterogeneous-integration',
        linkLabel: 'Advanced packaging',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Before any of this, the patterns have to be written onto the mask the scanner images.',
        href: '/knowledge/equipment/electron-beam-mask-writer',
        linkLabel: 'Mask writing',
      },
    ],
    sources: [
      {
        id: 'asml-5-things-high-na',
        title: '5 things you should know about High NA EUV lithography',
        publisher: 'ASML, 2024',
        url: 'https://www.asml.com/en/news/stories/2024/5-things-high-na-euv',
        supports: 'NA 0.33 to 0.55, 13.5 nm light, 8 nm critical dimension, 2.9 times density, anamorphic 4 times and 8 times demagnification, half-size field and throughput.',
      },
      {
        id: 'asml-exe-5000',
        title: 'TWINSCAN EXE:5000',
        publisher: 'ASML',
        url: 'https://www.asml.com/en/products/euv-lithography-systems/twinscan-exe-5000',
        supports: 'The 50 mJ per cm² dose, features 1.7 times smaller and the half-size exposure field.',
      },
      {
        id: 'asml-rayleigh-euv',
        title: 'Rayleigh criterion',
        publisher: 'ASML',
        url: 'https://www.asml.com/technology/lithography-principles/rayleigh-criterion',
        supports: 'The resolution formula.',
      },
    ],
  },
  {
    path: '/knowledge/concepts/semiconductor-metrology-and-defect-inspection',
    question: 'How precise must a tool be to check a chip feature?',
    shortAnswer:
      'Metrology tools measure the features a fab prints, such as line widths, to keep the process inside its limits. A tool’s own scatter adds to what it sees, so a noisy tool makes a good process look bad. The industry roadmap set the tool’s scatter at a fixed fraction of the allowed variation: one fifth for line widths. At that ratio the tool barely widens what it measures.',
    predictions: [
      {
        prompt: 'The 2001 roadmap allowed 6.5 nm of variation in transistor gate width and asked for a precision-to-tolerance ratio of 0.2. How precise did the measuring tool need to be?',
        options: ['6.5 nm', '1.3 nm', '0.13 nm'],
        answer: 1,
        reveal: '0.2 × 6.5 nm = 1.3 nm, the figure the roadmap gives for line-width tools that year.',
      },
      {
        prompt: 'The real gates vary by 6.5 nm and the tool adds 1.3 nm of its own scatter. How much wider does the measured spread look?',
        options: ['About 2% wider', 'About 20% wider', 'About 40% wider'],
        answer: 0,
        reveal: 'Independent scatter adds as squares: √(6.5² + 1.3²) ≈ 6.63 nm, only 2% wider. A tool as noisy as the process would make it look 41% wider.',
      },
    ],
    worked: {
      title: 'Tool scatter against process variation',
      steps: [
        'Precision-to-tolerance ratio = tool precision ÷ allowed variation, set at 0.2 for line widths.',
        '2001: 6.5 nm allowed, so the tool needs 1.3 nm. 2007: 2.5 nm allowed, so 0.5 nm.',
        'Measured spread = √(process² + tool²) = √(6.5² + 1.3²) ≈ 6.63 nm.',
        'With a tool as noisy as the process, √(6.5² + 6.5²) ≈ 9.19 nm, 41% wider than the truth.',
      ],
      result: 'Keeping the tool at a fifth of the budget means what the fab sees is almost what it makes.',
    },
    established: [
      'The 2001 International Technology Roadmap for Semiconductors metrology chapter defines the precision-to-tolerance ratio as relating a tool’s measurement variation to the product’s specification limits, and uses 0.2 for line-width tools and 0.1 for overlay.',
      'Its table gives gate width control of 6.5 nm and line-width tool precision of 1.3 nm (3 sigma) for 2001, falling to 2.5 nm and 0.5 nm by 2007.',
    ],
    illustrative: [
      'Adding the two as squares assumes the tool’s errors are independent of the real variation, the usual statistical simplification.',
      'The roadmap numbers are from 2001 and are used for the arithmetic, not as today’s specifications.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: a tiltmeter on a volcano must wobble far less than the swelling it watches for, or its own noise will look like the mountain moving.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Every yield chart and control limit behind an AI chip rests on measurements, so a noisy tool would trigger false alarms or hide real drift.',
        href: '/knowledge/concepts/yield-learning-and-statistical-process-control',
        linkLabel: 'Yield and process control',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Inspection tools look for defects rather than measuring sizes.',
        href: '/knowledge/equipment/optical-patterned-wafer-inspection-system',
        linkLabel: 'Wafer inspection',
      },
    ],
    sources: [
      {
        id: 'itrs-2001-metrology',
        title: 'International Technology Roadmap for Semiconductors 2001: Metrology',
        publisher: 'Semiconductor Industry Association, 2001',
        url: 'https://www.semiconductors.org/wp-content/uploads/2018/08/2001Met.pdf',
        supports: 'The precision-to-tolerance definition, the 0.2 and 0.1 ratios, and the gate control and tool precision figures for 2001 to 2007.',
      },
    ],
  },
  {
    path: '/knowledge/equipment/overlay-critical-dimension-and-film-metrology-system',
    question: 'Which chip measurement needs the finest tool?',
    shortAnswer:
      'Metrology tools check three things on every layer: how wide the lines are, how well each layer lines up with the one below, called overlay, and how thick the films are. Each has its own budget and its own precision target. The 2001 industry roadmap shows how far apart those targets sit: overlay tools had several nanometres to work with, while gate-oxide thickness had to be measured to a few thousandths of a nanometre.',
    predictions: [
      {
        prompt: 'In 2001 the roadmap allowed 65 nm of layer-to-layer misalignment and asked tools to scatter no more than a tenth of that. How precise did overlay tools need to be?',
        options: ['65 nm', '6.5 nm', '0.65 nm'],
        answer: 1,
        reveal: '0.1 × 65 nm = 6.5 nm, the figure in the roadmap’s table for 2001.',
      },
      {
        prompt: 'Which 2001 target was finest: overlay, line width, or gate-oxide thickness?',
        options: ['Overlay', 'Line width', 'Gate-oxide thickness'],
        answer: 2,
        reveal: 'Overlay needed 6.5 nm and line width 1.3 nm, but gate-oxide thickness needed 0.0052 nm, 250 times finer than the line-width tool.',
      },
    ],
    worked: {
      title: 'Three precision targets for 2001',
      steps: [
        'Overlay: 65 nm control × 0.1 = 6.5 nm tool precision. By 2007, 35 nm control needs 3.5 nm.',
        'Line width: 6.5 nm control × 0.2 = 1.3 nm tool precision.',
        'Gate-oxide thickness: the table gives 0.0052 nm, and 1.3 ÷ 0.0052 = 250.',
        'At a tenth of the budget, overlay tools widen the measured spread by about half a percent: √(65² + 6.5²) ≈ 65.3 nm.',
      ],
      result: 'Each measurement gets a tool matched to its own budget, and the thinnest films need by far the finest one.',
    },
    established: [
      'The 2001 International Technology Roadmap for Semiconductors metrology chapter lists wafer overlay control of 65 nm in 2001 falling to 35 nm in 2007, with overlay tool precision of 6.5 nm to 3.5 nm at a precision-to-tolerance ratio of 0.1, and printed gate lengths of 90 nm to 35 nm.',
      'Its line-width rows give 1.3 nm tool precision at a ratio of 0.2 for 2001, and its front-end table gives 0.0052 nm (3 sigma) precision for measuring high-performance gate-oxide thickness.',
    ],
    illustrative: [
      'The half-percent widening assumes tool scatter and real misalignment are independent, so their squares add.',
      'These are 2001 roadmap targets, used here for the arithmetic, not today’s specifications.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: survey teams use different instruments for where the summit is, how high it rises and how thick the ash lies, each matched to the size of change it must catch.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Each layer of an AI chip must line up with the one below it across the whole die, and overlay tools are how fabs check that before moving on.',
        href: '/knowledge/concepts/semiconductor-metrology-and-defect-inspection',
        linkLabel: 'How precise must tools be?',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Measured numbers feed the control charts that decide when a process has drifted.',
        href: '/knowledge/concepts/yield-learning-and-statistical-process-control',
        linkLabel: 'Yield and process control',
      },
    ],
    sources: [
      {
        id: 'itrs-2001-metrology-tools',
        title: 'International Technology Roadmap for Semiconductors 2001: Metrology',
        publisher: 'Semiconductor Industry Association, 2001',
        url: 'https://www.semiconductors.org/wp-content/uploads/2018/08/2001Met.pdf',
        supports: 'Overlay control and tool precision for 2001 to 2007, line-width tool precision, printed gate lengths, and gate-oxide thickness measurement precision.',
      },
    ],
  },
  {
    path: '/knowledge/nanotechnology/batch-to-batch-variability',
    question: 'Does a result from one batch of nanoparticles hold for the next?',
    shortAnswer:
      'Not reliably. A 2018 study made 46 batches of six common nanomaterials on purpose to measure this. Sizes stayed within a few-fold range, but the amount of reactive oxygen the particles produced in a cell test swung by up to twelve times between batches of the same material. A result from one batch describes that batch, so batch identity belongs in the record.',
    predictions: [
      {
        prompt: 'Across batches of Stöber silica in the 2018 study, how far apart were the lowest and highest reactive-oxygen readings?',
        options: ['Within 20%', 'About 2 times', 'About 12 times'],
        answer: 2,
        reveal: 'The readings ran from 2 to 24.2 times the control, and 24.2 ÷ 2 ≈ 12.',
      },
      {
        prompt: 'For flame-made silica, did light scattering in liquid and a size measurement in air give the same sizes?',
        options: ['Yes, within a few nanometres', 'No, the liquid readings were several times larger'],
        answer: 1,
        reveal: 'In liquid the particles read 200 to 380 nm, while in air they read 32 to 160 nm, because they clump together in liquid.',
      },
    ],
    worked: {
      title: 'How far each property moved between batches',
      steps: [
        'Stöber silica size measured in air: 33 to 118 nm, so 118 ÷ 33 ≈ 3.6 times.',
        'Stöber silica reactive-oxygen signal: 2 to 24.2 times the control, so about 12 times.',
        'Ceria reactive-oxygen signal: 2 to 12 times the control, so 6 times.',
        'Amine-coated polystyrene reactive-oxygen signal: 3.2 to 4.2 times the control, so about 1.3 times.',
      ],
      result: 'The same material name covered very different biological readings, and the spread depended on the material, so a single batch can’t stand in for the material.',
    },
    established: [
      'Mülhopt and colleagues (Nanomaterials, 2018) characterised 46 batches of silica, zinc oxide, titanium dioxide, amine-coated polystyrene and ceria made by several routes.',
      'They report Stöber silica sizes of 33 to 118 nm measured in air and reactive-oxygen readings of 2 to 24.2 times the control; ceria 2 to 12; amine-coated polystyrene 3.2 to 4.2; and flame silica at 200 to 380 nm in liquid against 32 to 160 nm in air.',
      'The authors found sizes reasonably well controlled, impurities varying between batches, and reactive-oxygen formation the most variable result.',
    ],
    illustrative: [
      'The ratios are taken from the reported ranges, which mix batches made in different ways, so they show the spread a reader could meet, not the spread of one fixed recipe.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: one volcano can erupt very differently from one year to the next, so a single eruption’s record describes that eruption, not the volcano.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Chip fabs track every lot and wafer for the same reason: a result travels with the batch it came from, and drift shows up only when batch identity is kept.',
        href: '/knowledge/concepts/yield-learning-and-statistical-process-control',
        linkLabel: 'Yield and process control',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Size is the first thing a batch report states, and surface area is why size matters so much at this scale.',
        href: '/knowledge/nanotechnology/surface-area-to-volume',
        linkLabel: 'Surface area to volume',
      },
    ],
    sources: [
      {
        id: 'mulhopt-2018-batch-variability',
        title: 'Characterization of Nanoparticle Batch-To-Batch Variability',
        publisher: 'Mülhopt et al., Nanomaterials 8(5):311, 2018',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5977325',
        supports: 'Batch counts, size and reactive-oxygen ranges per material, the liquid versus air size gap for flame silica, and the authors’ conclusions.',
      },
    ],
  },
  {
    path: '/knowledge/robotics/frames-and-units',
    question: 'What goes wrong when a robot number arrives without its frame and unit?',
    shortAnswer:
      'The number can be right and still point the robot the wrong way. In the ROS convention a robot body uses x forward, y left and z up, but a camera’s optical frame uses z forward, x right and y down. Read one as the other and a point 2 metres ahead becomes a point 2 metres up. Units fail the same way: NASA’s Mars Climate Orbiter was lost in 1999 when one program worked in pound-force and another assumed newtons.',
    predictions: [
      {
        prompt: 'A camera reports an object at optical-frame coordinates x = 0.3, y = 0.1, z = 2 (metres). Where is it relative to the robot body (x forward, y left, z up)?',
        options: ['2 m up', '2 m ahead, 0.3 m to the right, 0.1 m down', '0.3 m ahead'],
        answer: 1,
        reveal: 'Optical z is body forward, optical x is body right and optical y is body down, so the body coordinates are (2, −0.3, −0.1).',
      },
      {
        prompt: 'One pound-force is about 4.45 newtons. If software writes thrust figures in pound-force and the reader assumes newtons, how far off is every figure?',
        options: ['About 4.45 times too small', 'About 4.45 times too large', 'Off by a constant 4.45'],
        answer: 0,
        reveal: 'A figure of 10 in pound-force units means about 44.5 N, but a reader assuming newtons takes it as 10 N, so every figure reads about 4.45 times too small.',
      },
    ],
    worked: {
      title: 'One point, two frames; one figure, two units',
      steps: [
        'Optical point (0.3, 0.1, 2) m. Body x = optical z = 2. Body y = −optical x = −0.3. Body z = −optical y = −0.1.',
        'Read without conversion, the same numbers say 0.3 m forward, 0.1 m left and 2 m up.',
        'Units: 10 pound-force seconds ≈ 44.5 newton-seconds, so treating it as 10 newton-seconds understates the impulse by a factor of about 4.45.',
        'Mars Climate Orbiter was meant to pass 226 km above Mars and was later estimated to have come within about 57 km.',
      ],
      result: 'Attach the frame and unit to every value, and convert explicitly, before any two records are combined.',
    },
    established: [
      'ROS REP 103 sets SI units (metres, kilograms, seconds, radians, newtons) and body axes of x forward, y left and z up, with camera frames carrying an “_optical” suffix using z forward, x right and y down. It prefers quaternions for rotations and discourages Euler angles, which have 24 valid conventions.',
      'A NASA safety message on the Mars Climate Orbiter (lost September 23, 1999) states that ground navigation software calculated in pounds force, raising figures by a factor of 4.45, while other software assumed metric units, and that the planned 226 km insertion altitude became about 57 km.',
    ],
    illustrative: [
      'The camera point and the 10 pound-force-second impulse are made-up values chosen to show the arithmetic.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: a GPS station on the volcano reports ground movement east, north and up, and a tilt reading in another frame means nothing until the two are put on the same axes.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Robot learning models train on logs from many sensors, and a log whose frames or units were guessed teaches the model the wrong motion.',
        href: '/knowledge/physical-ai/simulation-and-domain-randomization',
        linkLabel: 'Simulation and domain randomization',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'Once frames and units agree, the next question is how the remaining measurement errors add up.',
        href: '/knowledge/mathematics/uncertainty-propagation',
        linkLabel: 'Uncertainty propagation',
      },
    ],
    sources: [
      {
        id: 'ros-rep-103',
        title: 'REP 103: Standard Units of Measure and Coordinate Conventions',
        publisher: 'ROS Enhancement Proposals',
        url: 'https://github.com/ros-infrastructure/rep/blob/master/rep-0103.rst',
        supports: 'SI units, body axes, camera optical axes and the preferred order for rotation representations.',
      },
      {
        id: 'nasa-mco-safety-message',
        title: 'The Mars Climate Orbiter Mishap',
        publisher: 'NASA Office of Safety and Mission Assurance, safety message, 2009',
        url: 'https://sma.nasa.gov/docs/default-source/safety-messages/safetymessage-2009-08-01-themarsclimateorbitermishap.pdf',
        supports: 'The pound-force versus newton mismatch, the factor of 4.45, the 226 km planned and about 57 km estimated altitude, and the date the signal was lost.',
      },
    ],
  },
  {
    path: '/knowledge/robotics/success-denominators',
    question: 'How good is a robot that succeeded 38 times?',
    shortAnswer:
      'You can’t tell until you know how many attempts were planned. 38 successes out of 40 recorded trials reads as 95%, but if 50 attempts were planned and 10 were dropped as setup problems or human-assisted runs, the honest figure is 38 out of 50, or 76%. Even a perfect run has limits: with 40 successes and no failures, a 95% upper bound on the failure rate is still about 3 in 40, or 7.5%.',
    predictions: [
      {
        prompt: 'A team planned 50 grasp attempts, dropped 10 as “setup issues”, and reports 38 of the remaining 40 as successes. What is the success rate over all planned attempts?',
        options: ['95%', '86%', '76%'],
        answer: 2,
        reveal: '38 ÷ 50 = 76%. The 95% figure only holds if the 10 dropped attempts are treated as if they never happened.',
      },
      {
        prompt: 'A robot succeeds 40 times in 40 tries. How high could its true failure rate plausibly be?',
        options: ['Zero, it never failed', 'About 1 in 400', 'About 7.5%'],
        answer: 2,
        reveal: 'With no failures in n trials, a quick 95% upper bound on the failure rate is 3/n, and 3 ÷ 40 = 7.5%. The exact figure is about 7.2%.',
      },
    ],
    worked: {
      title: 'The same results, three ways',
      steps: [
        'Recorded trials only: 38 ÷ 40 = 95%.',
        'All planned attempts: 38 ÷ 50 = 76%, a gap of 19 points.',
        'Assisted runs kept apart: if 4 of the 10 dropped attempts were completed with human help, report 38 autonomous, 4 assisted and 8 failed or missing out of 50.',
        'Zero failures in 40: the rule of three gives 3 ÷ 40 = 7.5%, and the exact 95% bound 1 − 0.05^(1/40) ≈ 7.2%.',
      ],
      result: 'Fix the denominator before the robot runs, keep failures and assisted runs in it, and remember that a short perfect streak still allows a real failure rate.',
    },
    established: [
      'Eypasch and colleagues (BMJ, 1995) give Hanley’s rule: when no adverse events are seen in n cases, the upper limit of the 95% confidence interval for the risk is 3/n, for n above 30.',
      'NIST’s performance assessment framework for robotic systems builds task-driven measures and test methods for perception, mobility, dexterity and safety, so that manufacturers can assess robot assembly performance.',
    ],
    illustrative: [
      'The 50 planned attempts, the 10 dropped ones and the 4 assisted runs are made-up numbers chosen to show the arithmetic.',
      'The 3/n bound assumes independent trials with the same chance of failure, which a real robot test rarely guarantees.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: a forecast that “called every eruption” means little until you also count the alarms that came to nothing and the eruptions it missed.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Robot AI models are often sold on success rates, and a rate is only as good as the list of attempts it was counted against.',
        href: '/knowledge/physical-ai/vision-language-action-models',
        linkLabel: 'Vision-language-action models',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'The 3/n bound is one case of turning a count into a probability; Bayesian updating shows how each new trial should move it.',
        href: '/knowledge/mathematics/bayesian-updating',
        linkLabel: 'Bayesian updating',
      },
    ],
    sources: [
      {
        id: 'eypasch-1995-rule-of-three',
        title: 'Probability of adverse events that have not yet occurred: a statistical reminder',
        publisher: 'Eypasch, Lefering, Kum and Troidl, BMJ 311:619, 1995',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2550668',
        supports: 'The 3/n upper limit of the 95% confidence interval when no events are seen in n cases, for n above 30.',
      },
      {
        id: 'nist-robot-performance-framework',
        title: 'Performance Assessment Framework for Robotic Systems',
        publisher: 'National Institute of Standards and Technology',
        url: 'https://www.nist.gov/programs-projects/performance-assessment-framework-robotic-systems',
        supports: 'NIST’s task-driven measures and test methods for robot perception, mobility, dexterity and safety.',
      },
    ],
  },
  {
    path: '/knowledge/robotics/mobility-and-localization',
    question: 'How far off can a wheeled robot get by counting wheel turns?',
    shortAnswer:
      'Further than most people expect, and the error grows without limit. Two wheels that differ in size by less than a tenth of a percent turn a 4-metre straight run into a gentle curve, about 20 mm off course. In a 1996 test, careful calibration cut one robot’s end-of-run error from 317 mm to 21 mm. That is why a mobility result needs to say which position estimate it used.',
    predictions: [
      {
        prompt: 'A robot’s right wheel is 0.084% larger than its left, and its wheels are 336 mm apart. After a 4 m straight run, roughly how far is its heading off?',
        options: ['Under 0.1°', 'About 0.6°', 'About 6°'],
        answer: 1,
        reveal: 'The heading error is about 0.00084 × 4000 ÷ 336 ≈ 0.010 radians, or about 0.57°, which leaves the robot about 20 mm to one side.',
      },
      {
        prompt: 'In the ROS conventions, which position estimate is allowed to jump suddenly: the odometry frame or the map frame?',
        options: ['The odometry frame', 'The map frame'],
        answer: 1,
        reveal: 'Odometry stays smooth but can drift without bound. The map frame stays anchored to the world over time, so it can jump when the robot relocates itself.',
      },
    ],
    worked: {
      title: 'Small wheel errors, large position errors',
      steps: [
        'Heading change from unequal wheels: Δθ ≈ ε × distance ÷ wheelbase = 0.00084 × 4000 ÷ 336.17 ≈ 0.0100 rad ≈ 0.57°.',
        'Sideways drift over that run: about distance × Δθ ÷ 2 = 4000 × 0.0100 ÷ 2 ≈ 20 mm.',
        'A 1% wheelbase error turns a commanded 90° corner into about 90.9°, and the errors pile up at every corner.',
        'Calibration in the 1996 study: 317 mm ÷ 21 mm ≈ 15 times smaller error at the end of a 4 m square.',
      ],
      result: 'Odometry is precise over a few metres and wrong over a building, so a mobility result should name its frame and say how drift was corrected.',
    },
    established: [
      'Borenstein and Feng (IEEE Transactions on Robotics and Automation, 1996) name unequal wheel diameters and uncertain wheelbase as the main systematic odometry errors. They note wheelbase uncertainty can be about 1% in commercial robots, test with a 4 m square run five times each way, and report calibration cutting one robot’s error from 317 mm to 21 mm by setting the wheel diameter ratio to 1.00084 and the wheelbase to 336.17 mm, with improvements of about 10 to 22 times across eight runs.',
      'ROS REP 105 says a robot’s pose in the odom frame is continuous but can drift without bound, making it an accurate short-term reference, while the map frame can jump at any time and serves as the long-term global reference.',
    ],
    illustrative: [
      'The drift formulas are small-angle approximations for a two-wheeled robot, using the study’s calibrated values only as example inputs.',
    ],
    connections: [
      {
        kind: 'mountain',
        title: 'On the mountain',
        text: 'A loose comparison: a hiker counting paces on the volcano drifts off line in fog, and a landmark or a GPS fix pulls the position back with a jump.',
      },
      {
        kind: 'ai-infrastructure',
        title: 'In AI infrastructure',
        text: 'Robots trained in simulation often have perfect position data there, and drift is one of the gaps that shows up only on real hardware.',
        href: '/knowledge/physical-ai/simulation-and-domain-randomization',
        linkLabel: 'Simulation and domain randomization',
      },
      {
        kind: 'next',
        title: 'Next lesson',
        text: 'A drift figure only means something if every run was counted, including the ones that went badly.',
        href: '/knowledge/robotics/success-denominators',
        linkLabel: 'Robot success rates',
      },
    ],
    sources: [
      {
        id: 'borenstein-feng-1996-umbmark',
        title: 'Measurement and Correction of Systematic Odometry Errors in Mobile Robots',
        publisher: 'Borenstein and Feng, IEEE Transactions on Robotics and Automation 12(5), 1996',
        url: 'https://cs.au.dk/~ocaprani/legolab/DigitalControl.dir/NXT/Lesson10.dir/paper58.pdf',
        supports: 'The two main systematic odometry errors, the 4 m square test, the 317 mm to 21 mm calibration result and the calibrated wheel values.',
      },
      {
        id: 'ros-rep-105',
        title: 'REP 105: Coordinate Frames for Mobile Platforms',
        publisher: 'ROS Enhancement Proposals',
        url: 'https://github.com/ros-infrastructure/rep/blob/master/rep-0105.rst',
        supports: 'The odom frame as continuous but drifting, and the map frame as a long-term reference that can jump.',
      },
    ],
  },
]

export function knowledgeLesson(path: string) {
  return KNOWLEDGE_LESSONS.find((lesson) => lesson.path === path)
}
