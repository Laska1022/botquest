import { useState } from 'react'
import { Biko } from '../Biko'
import { asset } from '../asset'
import { label } from '../editorStrings'
import { initial } from '../engine'
import { Icon } from '../Icon'
import { translate } from '../strings'
import type { Board, Lang, Result } from '../types'

// A slider can inspect the complete trace even with motion turned off.
export function LabBoard({ board, lang, result }: { board: Board; lang: Lang; result?: Result }) {
  const t = translate(lang)
  const frames = result?.frames ?? []
  const [step, seek] = useState(frames.length)
  const current = frames[step - 1]
  const s = current?.state ?? initial(board)
  const last = step === frames.length
  const columns = s.grid[0].length
  const direction = t((['north', 'east', 'south', 'west'] as const)[s.dir])
  const position = (x: number, y: number) => `${x + 1} / ${y + 1}`
  const cells = s.grid.flatMap((row, y) => [...row].map((tile, x) => ({ tile, x, y })))
  const station = lang === 'ru' ? 'Зарядная станция' : 'Charging station'
  const readout =
    board.counterGoal !== undefined
      ? t('counter') + ' ' + s.counter + ' / ' + board.counterGoal
      : board.grid.some((row) => row.includes('E'))
        ? t('energy') + ' ' + s.energy + ' / ' + board.energy
        : ''
  const description = [
    t('here') + ' ' + position(s.x, s.y) + ', ' + direction,
    t('star') + ' ' + position(board.goal.x, board.goal.y),
    ...cells
      .filter(({ tile }) => tile !== '.')
      .map(
        ({ tile, x, y }) =>
          (tile === 'C' ? t('gems') : tile === 'E' ? station : lang === 'ru' ? 'Камень' : 'Rock') +
          ' ' +
          position(x, y),
      ),
  ].join('. ')
  const action = current ? label(current.block.op, lang) : t('start')
  return (
    <div className="bql-space">
      <div
        className="bql-level"
        role="img"
        aria-label={description}
        style={{
          gridTemplateColumns: `repeat(${columns}, 1fr)`,
          maxWidth: columns * (s.grid.length === 3 ? 65 : 87),
        }}
      >
        {cells.map(({ x, y, tile }) => {
          const here = x === s.x && y === s.y
          const goal = x === board.goal.x && y === board.goal.y
          return (
            <div className="bql-tile" key={y * columns + x} data-goal={goal} data-rock={tile === '#'}>
              {tile === '#' && <img src={asset('rock0.webp')} alt="" />}
              {goal && !here && <Icon name="star" />}
              {(tile === 'C' || tile === 'E') && (
                <span className={here ? 'bql-under' : ''} data-station={tile === 'E'}>
                  <Icon name={tile === 'E' ? 'bolt' : 'crystal'} />
                </span>
              )}
              {here && (
                <>
                  <Biko
                    dir={s.dir}
                    mood={last && result?.win ? 'happy' : current?.error ? 'puzzled' : 'curious'}
                  />
                  <span className="bql-direction" style={{ transform: `rotate(${(s.dir - 1) * 90}deg)` }}>
                    <Icon name="next" />
                  </span>
                </>
              )}
            </div>
          )
        })}
      </div>
      {readout && <strong className="bql-readout">{readout}</strong>}
      {frames.length > 0 && (
        <label className="bql-trace">
          <span>
            {action} · {step} / {frames.length}
          </span>
          <input
            type="range"
            min={0}
            max={frames.length}
            value={step}
            aria-label={lang === 'ru' ? 'Шаг программы' : 'Program step'}
            aria-valuetext={
              step + ' / ' + frames.length + ' · ' + action + '. ' + description + '. ' + readout
            }
            onChange={(e) => seek(e.target.valueAsNumber)}
          />
        </label>
      )}
    </div>
  )
}
