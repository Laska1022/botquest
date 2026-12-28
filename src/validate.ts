import { strict as assert } from 'node:assert'
import { adapt, campaign, generate, worlds } from './levels'
import { learningModes, verify } from './campaign/check'
import { guardianLevel } from './guardians'

for (let i = 1; i <= 10; i++) verify(guardianLevel(i))
console.log('10 Guardian challenges verified with blocks and Python.')
assert.equal(worlds.length, 10)
assert.equal(campaign.length, 150)
assert.equal(new Set(campaign.map((l) => l.id)).size, campaign.length)
for (const mode of learningModes) {
  const levels = campaign.map((l) => adapt(l, mode))
  const programs = new Set<string>()
  levels.forEach((l, i) => {
    assert.equal(l.id, `${Math.floor(i / 15) + 1}-${(i % 15) + 1}`)
    if (mode === 'explorer') assert.ok(l.grid.length <= 5, l.id + ' large map')
    const signature = JSON.stringify(l.solution)
    assert.ok(!programs.has(signature), mode + ' duplicate reference ' + l.id)
    programs.add(signature)
    verify(l)
  })
  for (let w = 1; w <= 10; w++) {
    for (let seed = 1; seed <= 20; seed++) verify(generate(w, seed, mode))
  }
  console.log(mode + ': all 150 campaign missions, 15 broken starters and 200 generated puzzles verified.')
}
