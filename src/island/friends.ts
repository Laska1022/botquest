import { pair as t } from '../strings'
import { names as baby } from '../pip/conversations'
import type { Friendship } from '../pip/friend'
export const names = (f: Friendship) => [
  baby[f.petName],
  t('Flare', 'Огонёк'),
  t('Jelly', 'Желе'),
  t('Quill', 'Пёрышко'),
  t('Fin', 'Плавничок'),
  t('Sunny', 'Лучик'),
]
export const trickLabel = [
  t('Dance party', 'Танцы'),
  t('Loop the loop', 'Вираж'),
  t('Peekaboo', 'Ку-ку'),
  t('Space dust', 'Космопыль'),
  t('High five', 'Дай пять'),
  t('Tickle', 'Щекотка'),
]
