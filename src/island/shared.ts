import type { LoftProps } from '../pip/Observatory'
import type { Island } from './save'
import { pair } from '../strings'
import { useLayoutEffect } from 'react'

// On short screens the previous menu may be scrolled several rows down.
export function usePanelStart(index: number) {
  useLayoutEffect(() => {
    const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')
    if (!dialog) return
    dialog.scrollTop = 0
    dialog.querySelector<HTMLElement>('.tripBoard')?.focus({ preventScroll: true })
    if (!dialog.querySelector('.tripBoard'))
      dialog.querySelector<HTMLElement>('.shipHeading')?.focus({ preventScroll: true })
  }, [index])
}
export const district = [
  pair('Expeditions', 'Экспедиции'),
  pair('Arcade', 'Аркада'),
  pair('Art studio', 'Рисовалка'),
  pair('Hatchery', 'Ясли'),
  pair('Bot school', 'Школа'),
  pair('Festival', 'Фестиваль'),
  pair('Field guide', 'Мой альбом'),
  pair('My island', 'Мой остров'),
]
export type PortProps = LoftProps & {
  v: Island
  save: (delta: Partial<Island>) => void
  t: (en: string, ru: string) => string
  home: () => void
  visit: (id: number, item?: number) => void
  selection?: number
  meet: () => void
}
export const has = (bits: number, id: number) => !!(bits & (1 << id))
export const checked = (bits: number, id: number) => bits | (1 << id)
export const steps = (n: number) => Array.from({ length: n }, (_, i) => i)
export const labels = (t: PortProps['t']) => [
  t('Up', 'Вверх'),
  t('Right', 'Вправо'),
  t('Down', 'Вниз'),
  t('Left', 'Влево'),
  t('Wait', 'Ждать'),
]
