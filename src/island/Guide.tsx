import { useState } from 'react'
import { Icon } from '../Icon'
import { countBits } from '../crew'
import { Biko } from '../Biko'
import { worlds } from './worlds'
import { careBits } from './save'
import { names } from './friends'
import { has, steps, district, type PortProps } from './shared'
import { Badge, Professor, Planet } from './Art'
import { lessons } from './logic'

export function Guide({ v, t, lang, crew, visit, home }: PortProps) {
  const [tab, choose] = useState(0)
  const pets = names(crew.friend)
  const achievements = [
    ['box', t('Town builder', 'Строитель'), countBits(v.built), 6, 7],
    ['orbit', t('Compass keeper', 'Хранитель компаса'), countBits(v.visits), 10, 0],
    ['egg', t('Stellar family', 'Звёздная семья'), countBits(v.buddies), 6, 3],
    ['star', t('Treasure hunter', 'Кладоискатель'), countBits(v.treasures), 3, 7],
    ['game', t('Arcade ace', 'Ас аркады'), countBits(v.arcade), 8, 1],
    ['sprout', t('Bot teacher', 'Учитель роботов'), countBits(v.students), 5, 4],
    ['candy', t('Event artist', 'Художник'), countBits(v.sketches), 2, 2],
    ['sun', t('All seasons', 'Все сезоны'), countBits(v.festival), 4, 5],
  ] as const
  const n = achievements.filter((a) => a[2] === a[3]).length
  return (
    <div className="skyList guide">
      <div className="skySwitch">
        {[t('Badges', 'Значки'), t('Treasures', 'Сувениры'), t('Crew', 'Команда')].map((a, i) => (
          <button key={i} aria-pressed={i === tab} onClick={() => choose(i)}>
            {a}
          </button>
        ))}
      </div>
      {tab === 0 && (
        <>
          <h3>
            {n}/8 · {t('Island badges', 'Значки острова')}
          </h3>
          <div className="skyTiles">
            {achievements.map(([icon, name, score, max, site], i) => (
              <button key={i} onClick={() => (site === 7 ? home() : visit(site))}>
                <Badge icon={icon} />
                {name}
                <small>
                  {score} / {max}
                </small>
                {score === max && (
                  <i>
                    <Icon name="check" size={17} />
                  </i>
                )}
              </button>
            ))}
          </div>
        </>
      )}
      {tab === 1 && (
        <>
          <div className="skyIntro">
            <Professor happy={v.visits === 1023} />
            <p>
              {v.visits === 1023
                ? t(
                    'My compass is whole again. It points to my new home. Your island!',
                    'Компас снова цел и показывает мой новый дом. Твой остров!',
                  )
                : t(
                    'Find a compass piece and choose what to build.',
                    'Найди часть компаса и реши, что создать.',
                  )}
            </p>
          </div>
          <div className="skyTiles planets">
            {worlds.map(({ title, reward }, i) => (
              <button key={i} onClick={() => visit(0, i)}>
                {has(v.visits, i) ? <Planet id={i} /> : <Badge icon="orbit" />}
                {title[lang]}
                <small>{has(v.visits, i) ? reward[has(v.choice, i) ? 1 : 0][lang] : '?'}</small>
              </button>
            ))}
          </div>
        </>
      )}
      {tab === 2 && (
        <>
          <h3>
            {district[3][lang]} · {countBits(v.buddies)}/6
          </h3>
          <div className="skyTiles friends">
            {pets.map((name, i) => (
              <button key={i} onClick={() => visit(3, i)}>
                <Badge icon={has(v.buddies, i) ? 'star' : 'egg'} />
                {name[lang]}
                <small>{countBits(careBits(v, i))} / 3</small>
              </button>
            ))}
          </div>
          <h3>
            {t('Graduates', 'Выпускники')} · {countBits(v.students)}/5
          </h3>
          <div className="skyTiles planets">
            {steps(5).map((i) => (
              <button key={i} onClick={() => visit(4, i)}>
                <Biko face paint={i} mood={has(v.students, i) ? 'celebrate' : 'thinking'} />
                {lessons[i].pupil[lang]}
                {has(v.students, i) && (
                  <i>
                    <Icon name="check" size={17} />
                  </i>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
