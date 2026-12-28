import { useEffect, useRef, useState } from 'react'
import { Icon } from '../Icon'
import { steps, type PortProps } from './shared'
import {
  drawTrack,
  tools,
  palette,
  maxBlocks,
  maxLoops,
  presets,
  decode,
  encode,
  limit,
  type Sketch,
} from './studio'

// One surface, one clock. Every run starts with a finite list of pen movements.
// The 'tap' event starts at the end of 'start', never alongside another clock.
function paint(c: CanvasRenderingContext2D, sketch: Sketch, tap: boolean, amount: number) {
  const { strokes, scale } = drawTrack(sketch, tap)
  c.setTransform(2, 0, 0, 2, 360, 360)
  c.clearRect(-180, -180, 360, 360)
  c.lineCap = 'round'
  for (let arm = 0; arm < sketch.arms; arm++) {
    c.save()
    c.rotate((2 * Math.PI * arm) / sketch.arms)
    let x = 0,
      y = 0,
      angle = 0
    for (let j = 0; j < Math.min(amount, strokes.length); j++) {
      const s = strokes[j],
        type = tools[s.op]
      const blend = Math.min(1, amount - j)
      x = scale * (s.x + (s.nx - s.x) * blend)
      y = scale * (s.y + (s.ny - s.y) * blend)
      angle = s.angle
      c.strokeStyle = c.fillStyle = palette[(s.color + arm) % palette.length]
      if (type === 'draw') {
        c.lineWidth = Math.min(4.2, Math.max(1.35, scale * 0.14))
        c.beginPath()
        c.moveTo(scale * s.x, scale * s.y)
        c.lineTo(x, y)
        c.stroke()
      }
      if (type === 'star' || type === 'bloom') {
        const size = Math.max(4, Math.min(12, scale * 0.44)) * blend
        c.save()
        c.translate(x, y)
        c.rotate((angle * Math.PI) / 4)
        c.beginPath()
        for (let m = 0; m < 10; m++) {
          const a = (m * Math.PI) / 5,
            r = size * (m % 2 ? 0.42 : 1)
          if (type === 'bloom') {
            c.moveTo(0.72 * size * Math.cos(a), 0.72 * size * Math.sin(a))
            c.arc(0.72 * size * Math.cos(a), 0.72 * size * Math.sin(a), size * 0.28, 0, Math.PI * 2)
          } else c.lineTo(r * Math.cos(a), r * Math.sin(a))
        }
        c.fill()
        if (type === 'bloom') {
          c.fillStyle = '#fff7b8'
          c.beginPath()
          c.arc(0, 0, size * 0.48, 0, Math.PI * 2)
          c.fill()
        }
        c.restore()
      }
    }
    c.translate(x, y)
    c.rotate((angle * Math.PI) / 4)
    c.lineWidth = 1.6
    c.strokeStyle = '#142257'
    c.fillStyle = '#ffffff'
    c.beginPath()
    c.moveTo(10, 0)
    c.lineTo(-5, -7)
    c.lineTo(-3, 0)
    c.lineTo(-5, 7)
    c.closePath()
    c.fill()
    c.stroke()
    c.fillStyle = '#11afa9'
    c.beginPath()
    c.arc(0, 0, 2, 0, 2 * Math.PI)
    c.fill()
    c.restore()
  }
}

export function Studio({ v, t, save, reduce }: PortProps) {
  const s = v.sketch
  const [tap, trigger] = useState(false)
  const [message, tell] = useState('')
  const [running, setRunning] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const clock = useRef(0),
    revision = useRef(0)
  const lane = tap ? 'tap' : 'start'
  const track = s[lane]
  const command = [
    t('Draw', 'Линия'),
    t('Turn 45° right', 'Вправо на 45°'),
    t('Turn 45° left', 'Влево на 45°'),
    t('Next color', 'Другой цвет'),
    t('Skip', 'Прыжок'),
    t('Star', 'Звезда'),
    t('Flower', 'Цветок'),
    t('Turn around', 'Разворот'),
  ]
  const icon = ['✎', '↷', '↶', '◉', '→', '★', '✿', '↺']
  const demos = [t('Kite', 'Змей'), t('Bloom', 'Букет'), t('Loop', 'Узор'), t('Blank', 'С нуля')]
  function stop() {
    cancelAnimationFrame(clock.current)
    setRunning(false)
  }
  function update(delta: Partial<Sketch>) {
    revision.current++
    stop()
    tell('')
    save({ sketch: { ...s, ...delta } })
  }
  function edit(a: number[]) {
    update({ [lane]: a })
  }
  useEffect(
    () => () => {
      revision.current++
    },
    [],
  )
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (ctx) paint(ctx, s, tap, Infinity)
    return () => cancelAnimationFrame(clock.current)
  }, [s, tap, reduce])
  function run(event: boolean) {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    stop()
    const { strokes, opening } = drawTrack(s, event)
    const from = event ? opening : 0
    if (strokes.length === from) {
      trigger(event)
      tell(t('Add a block for this event.', 'Добавь команду к этому событию.'))
      return
    }
    const completed = () => {
      setRunning(false)
      save({ sketches: v.sketches | (event ? 2 : 1) })
    }
    tell(event ? t('Tap program', 'По касанию') : t('Start program', 'При старте'))
    if (reduce) {
      paint(ctx, s, event, Infinity)
      completed()
      return
    }
    const start = performance.now(),
      ms = Math.min(240, 9500 / (strokes.length - from))
    setRunning(true)
    function draw(now: number) {
      const at = from + (now - start) / ms
      paint(ctx!, s, event, at)
      if (at < strokes.length) clock.current = requestAnimationFrame(draw)
      else completed()
    }
    draw(start)
  }
  const download = () => {
    const url = URL.createObjectURL(new Blob([encode(s)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.download = 'botquest-art.json'
    link.href = url
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 2500)
  }
  async function load(file: File) {
    const now = ++revision.current
    try {
      if (file.size > limit) throw Error()
      const next = decode(await file.text())
      if (now !== revision.current) return
      update(next)
      trigger(false)
      tell(t('Drawing opened.', 'Рисунок открыт.'))
    } catch {
      if (now === revision.current)
        tell(
          t(
            'I couldn’t read that drawing. Yours is safe.',
            'Не удалось открыть рисунок. Твой рисунок на месте.',
          ),
        )
    }
  }
  return (
    <div className="skySplit penRoom">
      <div className="penStage">
        <button
          className="penCanvas"
          onClick={() => run(true)}
          aria-label={t('Tap the stars', 'Коснись звёзд')}
        >
          <canvas width={720} height={720} ref={canvas} />
        </button>
        <p role="status">
          {message ||
            t(
              'Press Start. Then tap the picture for a surprise!',
              'Нажми «Старт», а затем коснись картинки!',
            )}
        </p>
        <div className="skyLine">
          <button className="skyAction sunshine" onClick={() => run(false)}>
            <Icon name="play" />
            {t('Start', 'Старт')}
          </button>
          {running && (
            <button
              className="skyAction"
              onClick={() => {
                stop()
                tell(t('Paused', 'Пауза'))
              }}
            >
              {t('Stop', 'Стоп')}
            </button>
          )}
          <button className="skyAction" onClick={() => run(true)}>
            <Icon name="hand" />
            {t('Tap', 'Касание')}
          </button>
        </div>
      </div>
      <div className="tripDeck">
        <div className="skyLine demos">
          {presets.map((preset, i) => (
            <button
              className="skyQuiet"
              onClick={() => {
                trigger(false)
                update(preset)
              }}
              key={i}
            >
              {demos[i]}
            </button>
          ))}
        </div>
        <div className="skySwitch">
          {[t('At start', 'При старте'), t('On tap', 'При касании')].map((text, i) => (
            <button
              key={i}
              onClick={() => {
                stop()
                trigger(!!i)
                tell('')
              }}
              aria-pressed={tap === !!i}
            >
              {text}
            </button>
          ))}
        </div>
        <div className="tripCode artCode">
          {!track.length && <span>{t('Add blocks below', 'Добавь блоки снизу')}</span>}
          {track.map((op, i) => (
            <button
              aria-label={t('Remove ', 'Удалить ') + command[op] + ' ' + (i + 1)}
              key={i}
              onClick={() => edit(track.filter((_, j) => i !== j))}
            >
              {icon[op]}
            </button>
          ))}
        </div>
        <div className="penKeys">
          {tools.map((tool, i) => (
            <button
              key={tool}
              disabled={track.length >= maxBlocks}
              aria-label={command[i]}
              title={command[i]}
              onClick={() => edit([...track, i])}
            >
              <b>{icon[i]}</b>
              {[1, 2].includes(i) ? '45°' : command[i]}
            </button>
          ))}
        </div>
        <div className="skyLine penOptions">
          <label>
            {t('Repeat', 'Повтор')}
            <select value={s.repeat} onChange={(e) => update({ repeat: +e.target.value })}>
              {steps(maxLoops).map((j) => (
                <option key={j}>{j + 1}</option>
              ))}
            </select>
          </label>
          <label>
            {t('Robots', 'Роботы')}
            <select value={s.arms} onChange={(e) => update({ arms: +e.target.value })}>
              {[1, 3, 6].map((j) => (
                <option key={j}>{j}</option>
              ))}
            </select>
          </label>
          <button
            className="skyBack"
            disabled={!track.length}
            aria-label={t('Undo', 'Отменить')}
            onClick={() => edit(track.slice(0, -1))}
          >
            <Icon name="back" />
          </button>
        </div>
        <div className="skyLine">
          <button className="skyQuiet" onClick={download}>
            {t('Save drawing', 'Скачать рисунок')}
          </button>
          <button className="skyQuiet" onClick={() => input.current?.click()}>
            {t('Open drawing', 'Открыть рисунок')}
          </button>
          <input
            hidden
            ref={input}
            accept=".json,application/json"
            type="file"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) void load(f)
              e.target.value = ''
            }}
          />
        </div>
      </div>
    </div>
  )
}
