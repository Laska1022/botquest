import { expect, test } from 'vitest'
import { blockCount } from './guide'

test('Russian block counts in goals and hints', () => {
  expect([1, 2, 3, 5, 11, 12, 21, 22].map(blockCount)).toEqual([
    '1 блок', '2 блока', '3 блока', '5 блоков', '11 блоков', '12 блоков', '21 блок', '22 блока',
  ])
})
