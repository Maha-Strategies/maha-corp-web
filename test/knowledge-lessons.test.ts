import assert from 'node:assert/strict'
import test from 'node:test'
import { KNOWLEDGE_LESSONS, knowledgeLesson } from '../lib/knowledge-lessons.ts'
import { SEARCH_CLICK_PILOT, searchClickCopy } from '../lib/search-click-pilot.ts'
import { mayonPlayLink } from '../lib/mayon-app-links.ts'

test('every lesson has the full Mayon lesson shape', () => {
  for (const lesson of KNOWLEDGE_LESSONS) {
    assert.ok(lesson.predictions.length >= 1, lesson.path)
    for (const p of lesson.predictions) {
      assert.ok(p.options.length >= 2 && p.answer >= 0 && p.answer < p.options.length, p.prompt)
      assert.equal(new Set(p.options).size, p.options.length)
    }
    assert.ok(lesson.worked.steps.length >= 2)
    assert.ok(lesson.established.length >= 1 && lesson.illustrative.length >= 1)
    assert.ok(lesson.sources.length >= 1)
    for (const s of lesson.sources) assert.match(s.url, /^https:\/\//)
    assert.ok(lesson.connections.some((c) => c.kind === 'ai-infrastructure'), `${lesson.path} needs a path to AI infrastructure`)
  }
})

test('every lesson can name its own Play campaign for app installs', () => {
  for (const lesson of KNOWLEDGE_LESSONS) {
    const campaign = `lesson-${lesson.path.split('/').pop()}`
    assert.match(mayonPlayLink(campaign), /referrer=utm_source%3Dmahastrategies%26utm_campaign%3Dlesson-/, lesson.path)
  }
})

test('each lesson page has search copy and resolves by exact path only', () => {
  for (const lesson of KNOWLEDGE_LESSONS) {
    const copy = searchClickCopy(lesson.path)
    assert.ok(copy, lesson.path)
    // Copy written for stage two keeps to 60 and 160 characters; October pilot copy is left as it was measured.
    if (Object.keys(SEARCH_CLICK_PILOT).indexOf(lesson.path) >= 10) assert.ok(copy.title.length <= 60 && copy.description.length <= 160, lesson.path)
    assert.equal(knowledgeLesson(`${lesson.path}/`), undefined)
  }
})

test('worked figures in the lessons are right', () => {
  let sum = 0
  const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1))
  for (let n = 0; n < 7; n++) sum += ((-1) ** n) / (fact(n) * (2 * n + 1))
  assert.equal((sum * 2 / Math.sqrt(Math.PI)).toFixed(4), '0.8427')
  assert.equal(Math.sqrt(18).toFixed(1), '4.2')
  assert.equal((Math.hypot(1, 2) / 100 * 50).toFixed(1), '1.1')
  assert.equal(Math.round(Math.hypot(12.5, 10)), 16)
  assert.equal((Math.sqrt(0.82 * 0.18 / 500) * 100).toFixed(1), '1.7')
  assert.equal((9 + 100) % 24, 13)
  assert.equal(7n ** 100n % 10n, 1n)
  assert.equal((7n ** 100n).toString().length, 85)
  // Batch two
  assert.equal((Math.sqrt(Math.PI) * 0.5 * 1.5 * 2.5 * 3.5).toFixed(3), '11.632')
  assert.equal((Math.PI ** 5 / 120).toFixed(2), '2.55')
  assert.equal((Math.PI ** 10 / fact(10)).toFixed(3), '0.026')
  assert.equal((1 - Math.exp(-1)).toFixed(3), '0.632')
  assert.equal(Math.round(3 * Math.exp(-2) * 100), 41)
  assert.equal(Math.round(Math.exp(-2) * 100), 14)
  assert.equal((1 - 4 * Math.exp(-3)).toFixed(3), '0.801')
  const poissonCdf5 = [0, 1, 2, 3, 4, 5].reduce((acc, k) => acc + Math.exp(-3) * 3 ** k / fact(k), 0)
  assert.equal(Math.round((1 - poissonCdf5) * 100), 8)
  assert.equal(Math.round(6 / (4e6 * 1e-7)), 15)
  assert.equal(Math.round(6 / (4e6 * 1e-8)), 150)
  // Batch three
  assert.equal(Math.round(0.009 / (0.009 + 0.99 * 0.05) * 100), 15)
  assert.equal((4 / 6).toFixed(2), '0.67')
  assert.equal((0.06 / (0.06 + 0.09)).toFixed(2), '0.40')
  assert.equal((100 * 2 + 200 * 5 + 300 * 5) / 600, 4.5)
  assert.equal((5 / Math.sqrt(10)).toFixed(1), '1.6')
  assert.equal((4 / (5 / Math.sqrt(10))).toFixed(1), '2.5')
  let cusum = 0
  const path = [104, 103, 105, 104, 106, 104].map((x) => (cusum = Math.max(0, cusum + x - 102.5)))
  assert.deepEqual(path, [1.5, 2, 4.5, 6, 9.5, 11])
  assert.equal(((-450 % 360) + 360) % 360, 270)
  // Batch four
  assert.equal((0.99 ** 100).toFixed(2), '0.37')
  assert.equal(1000 * 0.06, 60)
  assert.equal(Math.round(6 / 1e-5 / 1e4), 60)
  assert.equal((10 * 0.8 ** 3).toFixed(1), '5.1')
  let level = 100
  const levels = [110, 104, 120].map((y) => (level = 0.3 * y + 0.7 * level))
  assert.deepEqual(levels.map((l) => l.toFixed(2)), ['103.00', '103.30', '108.31'])
  assert.equal((24 / 12.42).toFixed(2), '1.93')
  assert.equal((3 / 12) * 360, 90)
  assert.equal(2 * Math.sin((2 * Math.PI * 6) / 24), 2)
  // batch 5
  assert.equal((Math.exp(-5) / 5).toFixed(5), '0.00135')
  assert.equal((-0.57722 + Math.log(10) + 0.1 - 0.0025 + 0.001 / 18).toFixed(4), '1.8229')
  assert.equal((1 + 0.5 + 1 / 6 + 1 / 24 + 1 / 120).toFixed(5), '1.71667')
  assert.equal((Math.E - 1).toFixed(5), '1.71828')
  assert.equal(1 - 2 * 3 + 9 / 2, -0.5)
  let a = 1
  let g = Math.SQRT1_2
  for (let i = 0; i < 3; i++) [a, g] = [(a + g) / 2, Math.sqrt(a * g)]
  const K = Math.PI / (2 * a)
  assert.equal(K.toFixed(5), '1.85407')
  assert.equal(((2 * K) / Math.PI).toFixed(3), '1.180')
  assert.equal(((Math.PI * 3) / 9.688).toFixed(2), '0.97')
  const ai0 = 1 / (3 ** (2 / 3) * 1.35412)
  const aip0 = -1 / (3 ** (1 / 3) * 2.67894)
  assert.equal(ai0.toFixed(5), '0.35503')
  assert.equal(aip0.toFixed(5), '-0.25882')
  assert.equal((ai0 * (1 + 0.001 / 6) + aip0 * (0.1 + 0.0001 / 12)).toFixed(5), '0.32920')
  // batch 6
  let f = 0
  for (let n = 0; n < 8; n++) f += 0.5 ** n / (n + 1)
  assert.equal(f.toFixed(5), '1.38550')
  assert.equal((2 * Math.LN2).toFixed(5), '1.38629')
  const j0 = 1 - 0.25 + 0.0625 / 4 - 0.5 ** 6 / 36 + 0.5 ** 8 / 576
  assert.equal(j0.toFixed(5), '0.76520')
  const p2 = (3 * 0.5 * 0.5 - 1) / 2
  assert.equal(p2, -0.125)
  assert.equal((5 * 0.5 * p2 - 2 * 0.5) / 3, -0.4375)
  assert.equal((2 * (1 / Math.sqrt(3)) ** 2).toFixed(10), (2 / 3).toFixed(10))
  const s5 = 1 + 1 / 4 + 1 / 9 + 1 / 16 + 1 / 25
  assert.equal(s5.toFixed(5), '1.46361')
  assert.equal((s5 + 0.2 - 0.02 + 1 / 750).toFixed(4), ((Math.PI ** 2) / 6).toFixed(4))
  let h = 0
  for (let n = 1; n <= 100; n++) h += 1 / n
  assert.equal(h.toFixed(2), '5.19')
  // batch 7
  assert.equal((4 / 3 - 2).toFixed(6), (-2 / 3).toFixed(6))
  assert.equal(((9 * 2) / 5 - (6 * 2) / 3 + 2) / 4, 0.4)
  assert.equal((2 / (2 * 2 + 1)).toFixed(6), '0.400000')
  const box = (L: number) => (6.62607015e-34 ** 2 / (8 * 9.1093837e-31 * (L * 1e-9) ** 2)) / 1.602176634e-19
  assert.equal(box(1).toFixed(3), '0.376')
  assert.equal(box(5).toFixed(3), '0.015')
  assert.equal(box(2.5).toFixed(3), '0.060')
  assert.equal(((12.5 / 4.5) ** 2).toFixed(1), '7.7')
  assert.equal(Math.round(266 / (2 * 0.9)), 148)
  assert.equal(2000 * 0.05, 100)
  assert.equal(40 * 0.05, 2)
  assert.equal(Math.round(40 * 0.2), 8)
  assert.equal(26 * 33, 858)
  assert.equal(Math.floor((Math.PI * 150 ** 2) / 858), 82)
  assert.equal(40 * 4, 160)
  // batch 8
  assert.equal((0.95 ** 8).toFixed(3), '0.663')
  assert.equal((0.995 ** 8).toFixed(3), '0.961')
  assert.equal(Math.round((819.2 * 8) / 6.4), 1024)
  assert.equal(Math.round(819.2 * 8), 6554)
  assert.equal((64 * 6.4) / 8, 51.2)
  assert.equal(((819.2 * 6) / 1000).toFixed(1), '4.9')
  assert.equal(1024 / 64, 16)
  // batch 9
  assert.equal(Math.round((1 - 0.9 ** 0.01) * 1e6), 1053)
  assert.equal(Math.round((1 - 0.9 ** 0.001) * 1e6), 105)
  assert.equal(((40 * 1.35) / 193).toFixed(2), '0.28')
  assert.equal(((0.25 * 193) / 1.35).toFixed(1), '35.7')
  assert.equal((193 / 13.5).toFixed(1), '14.3')
  assert.equal(((1000 / (4184 * 10)) * 60).toFixed(2), '1.43')
  assert.equal(((1000 / (4184 * 5)) * 60).toFixed(2), '2.87')
  // batch 10
  const af = (h: number) => Math.exp(h * 11605 * (1 / 298.16 - 1 / 398.16))
  assert.equal(Math.round(af(0.5)), 133)
  assert.equal(Math.round(af(1.0)), 17597)
  assert.equal(Math.round((48 * af(0.5)) / 10) * 10, 6370)
  assert.equal(((48 * af(0.5)) / 730).toFixed(1), '8.7')
  assert.equal(Math.exp(-1).toFixed(3), '0.368')
  assert.equal(Math.exp(-0.5).toFixed(3), '0.607')
  assert.equal((3 ** -0.5).toFixed(2), '0.58')
  assert.equal(Math.round(193 / 1.44), 134)
  assert.equal(Math.round((0.28 * 193) / 1.0), 54)
  assert.equal(Math.round((0.28 * 193) / 1.35), 40)
  assert.equal(Math.round((1 - 1 / 1.35) * 100), 26)
  // batch 11
  assert.equal(3520000 / 3520, 1000)
  assert.equal(((20 / 3520) * 1000).toFixed(1), '5.7')
  assert.equal((20 / 35).toFixed(2), '0.57')
  assert.equal(Math.round(1e9 / 100 / 8766), 1141)
  assert.equal((10000 * 100) / 1e9, 0.001)
  assert.equal(Math.round(1000 / 24), 42)
  // batch 12
  const st = Math.sqrt(20 * Math.PI) * (10 / Math.E) ** 10
  assert.equal(Math.round(st), 3598696)
  assert.equal((((3628800 - st) / 3628800) * 100).toFixed(2), '0.83')
  assert.equal(Math.round(st * (1 + 1 / 120)), 3628685)
  assert.equal(Math.round(st * (1 + 1 / 120 + 1 / 28800)), 3628810)
  assert.ok(Number.isFinite(7.257415615307999e306) && 7.257415615307999e306 * 171 === Infinity)
  assert.equal((1e15 * 1.602e-19).toExponential(1), '1.6e-4')
  assert.equal(Math.round(Math.PI * 15 ** 2), 707)
  assert.equal(((Math.PI * 225 * 1e15 * 1.602e-19) / 0.01).toFixed(0), '11')
  // batch 13
  assert.equal(6000 / 100, 60)
  assert.equal(6 / 4, 1.5)
  assert.equal((0.1 + 1 + 1).toFixed(1), '2.1')
  assert.equal((112 / 42).toFixed(1), '2.7')
  assert.equal((500 / 112).toFixed(1), '4.5')
  assert.equal((500 / 224).toFixed(1), '2.2')
  assert.equal(10 / 0.1, 100)
  assert.equal(1.5 / 0.5, 3)
  assert.equal(1.5 / 0.3, 5)
  // batch 14
  assert.equal(Math.exp(-0.1).toFixed(3), '0.905')
  assert.equal(Math.exp(-0.4).toFixed(3), '0.670')
  assert.equal(Math.exp(-0.2).toFixed(3), '0.819')
  assert.equal(Math.exp(-0.8).toFixed(3), '0.449')
  assert.equal(22 * 33, 726)
  assert.equal((726 / 600).toFixed(2), '1.21')
  assert.equal(2 * (22 + 33), 110)
  assert.equal((726 / 110).toFixed(1), '6.6')
  assert.equal(160 / 360, 4 / 9)
  // batch 15
  assert.equal(64 * 14 * 24, 21504)
  assert.equal((1 / 6).toFixed(3), '0.167')
  assert.equal((0.5 / 6).toFixed(2), '0.08')
  assert.equal(Math.round(0.014 * 7e9 / 1e6), 98)
  assert.equal(((15 / 21500) * 100).toFixed(2), '0.07')
  // batch 16
  assert.equal(20 / 1.0, 20)
  assert.equal((0.015 + 8 + 0.015 + 8).toFixed(2), '16.03')
  assert.equal(Math.round(20 * 16.03), 321)
  assert.equal(Math.round((20 * 6.03) / 60), 2)
  assert.equal((1000 / 40) ** 2, 625)
  assert.equal((1000 / 10) ** 2, 10000)
  assert.equal((1000 / 2) ** 2, 250000)
  assert.equal(10000 / 625, 16)
  // batch 17
  {
    const kT = 8.617333e-5 * 1273.15
    const B = 386 * Math.exp(-0.78 / kT)
    const BA = (1.63e8 * Math.exp(-2.05 / kT)) / 1.68
    const A = B / BA
    assert.equal(B.toFixed(2), '0.32')
    assert.equal(BA.toFixed(2), '0.74')
    assert.equal(A.toFixed(2), '0.42')
    assert.equal(Math.round(((0.01 + A * 0.1) / B) * 60), 10)
    assert.equal(Math.round(((0.04 + A * 0.2) / B) * 60), 24)
    assert.equal(((1 + A) / B).toFixed(1), '4.5')
    const Bd = 772 * Math.exp(-1.23 / kT)
    const Ad = Bd / ((6.23e6 * Math.exp(-2.0 / kT)) / 1.68)
    assert.equal(((0.01 + Ad * 0.1) / Bd).toFixed(1), '3.2')
  }
  // batch 18
  assert.equal((4 * 5000) / 160, 125)
  assert.equal(Math.floor((4 * 5000) / 120), 166)
  assert.equal(Math.floor(5000 / 160) ** 2, 961)
  assert.equal((961 / 125).toFixed(1), '7.7')
  assert.equal((4 * 10000) / 160, 250)
  assert.equal(Math.floor(10000 / 160) ** 2, 3844)
  assert.equal(Math.round(3844 / 250), 15)
  // batch 19
  {
    const gross = (side: number, streetUm: number) => {
      const S = (side + streetUm / 1000) ** 2
      return (Math.PI * 150 ** 2) / S - (Math.PI * 300) / Math.sqrt(2 * S)
    }
    assert.equal(Math.round(gross(10, 0)), 640)
    assert.equal(Math.round((Math.PI * 150 ** 2) / 100), 707)
    assert.equal(Math.round(gross(10, 80)), 630)
    assert.equal(Math.round(gross(10, 20)), 638)
    assert.equal(Math.round(gross(1, 80)), 59985)
    assert.equal(Math.round(gross(1, 20)), 67288)
    assert.equal((((gross(1, 20) - gross(1, 80)) / gross(1, 80)) * 100).toFixed(0), '12')
    assert.equal((((gross(10, 20) - gross(10, 80)) / gross(10, 80)) * 100).toFixed(1), '1.3')
  }
  // batch 20
  {
    const mse = (t1: number, tn: number, n: number) => (1 - (tn - t1) / ((n - 1) * t1)) * 100
    assert.equal(mse(4, 6, 4).toFixed(1), '83.3')
    assert.equal(mse(5, 7, 4).toFixed(1), '86.7')
    assert.equal((4 * 3600) / 6, 2400)
    assert.equal(Math.round((4 * 3600) / 7), 2057)
    assert.equal(3600 / 4, 900)
    assert.equal((2400 / 900).toFixed(1), '2.7')
    assert.equal((5 / 8) * 100, 62.5)
    const shrink = (ppm: number) => 20000 * ppm * 1e-6 * 150
    assert.equal(shrink(12).toFixed(1), '36.0')
    assert.equal(shrink(2.8).toFixed(1), '8.4')
    assert.equal((shrink(12) - shrink(2.8)).toFixed(1), '27.6')
    assert.equal((shrink(7) - shrink(2.8)).toFixed(1), '12.6')
    assert.equal(((1 - 12.6 / 27.6) * 100).toFixed(0), '54')
  }
  // batch 21
  assert.equal(300 - 100 - 80, 120)
  assert.equal(400 - 100 - 80, 220)
  assert.equal(250 - 100 - 80, 70)
  assert.equal(((220 - 120) / 120 * 100).toFixed(0), '83')
  assert.equal(10 - 2 - 5 - 2, 1)
  // batch 22
  {
    const strain = (dMm: number) => (1 * dMm * (17 - 2.8) * 1e-6 * 100) / (2 * 0.1)
    assert.equal((strain(5) * 100).toFixed(2), '3.55')
    assert.equal((strain(10) * 100).toFixed(1), '7.1')
    assert.equal((strain(10) / strain(5)).toFixed(0), '2')
  }
  // batch 23
  {
    const k1 = (8 * 0.55) / 13.5
    assert.equal(k1.toFixed(2), '0.33')
    assert.equal(((k1 * 13.5) / 0.33).toFixed(1), '13.3')
    assert.equal((0.55 / 0.33).toFixed(2), '1.67')
    assert.equal(((0.55 / 0.33) ** 2).toFixed(1), '2.8')
  }
  // batch 24
  assert.equal((0.2 * 6.5).toFixed(1), '1.3')
  assert.equal((0.2 * 2.5).toFixed(1), '0.5')
  assert.equal(Math.hypot(6.5, 1.3).toFixed(2), '6.63')
  assert.equal(((Math.hypot(6.5, 1.3) / 6.5 - 1) * 100).toFixed(0), '2')
  assert.equal(Math.hypot(6.5, 6.5).toFixed(2), '9.19')
  assert.equal(((Math.hypot(6.5, 6.5) / 6.5 - 1) * 100).toFixed(0), '41')
  // batch 25
  assert.equal((65 * 0.1).toFixed(1), '6.5')
  assert.equal((35 * 0.1).toFixed(1), '3.5')
  assert.equal(Math.round(1.3 / 0.0052), 250)
  assert.equal(Math.hypot(65, 6.5).toFixed(1), '65.3')
  assert.equal(((Math.hypot(65, 6.5) / 65 - 1) * 100).toFixed(1), '0.5')
  // batch 26
  assert.equal((24.2 / 2).toFixed(1), '12.1')
  assert.equal((118 / 33).toFixed(1), '3.6')
  assert.equal(12 / 2, 6)
  assert.equal((4.2 / 3.2).toFixed(1), '1.3')
  // batch 27
  const optical = { x: 0.3, y: 0.1, z: 2 }
  assert.deepEqual([optical.z, -optical.x, -optical.y], [2, -0.3, -0.1])
  assert.equal((10 * 4.448).toFixed(1), '44.5')
  assert.ok(knowledgeLesson('/knowledge/robotics/frames-and-units'))
  // batch 28
  assert.equal(38 / 40, 0.95)
  assert.equal(38 / 50, 0.76)
  assert.equal(3 / 40, 0.075)
  assert.equal((1 - 0.05 ** (1 / 40)).toFixed(3), '0.072')
  // batch 29
  const heading = (0.00084 * 4000) / 336.17
  assert.equal(heading.toFixed(4), '0.0100')
  assert.equal(((heading * 180) / Math.PI).toFixed(2), '0.57')
  assert.equal(Math.round((4000 * heading) / 2), 20)
  assert.equal(Math.round(317 / 21), 15)
})
