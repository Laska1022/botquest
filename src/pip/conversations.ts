import { pair as t } from '../strings'
import type { Lang, Local } from '../types'
import { total, type Profile } from '../progress'
import { guardians } from '../guardians'
import { tricks, type Act, type Trick } from './motion'

export const levels = [
  t('New friends', 'Знакомые'),
  t('Crewmates', 'Напарники'),
  t('Star pals', 'Звёздные друзья'),
  t('Co-captains', 'Два капитана'),
]
export const personalities = [
  t('Playful', 'Весёлая'),
  t('Brave', 'Смелая'),
  t('Curious', 'Любопытная'),
  t('Calm', 'Спокойная'),
]
export const greetings = [
  t('Do you think I can spin without getting dizzy?', 'Как думаешь, я могу кружиться без передышки?'),
  t('I’ll fly first. You give the signal!', 'Я полечу первой. Давай сигнал!'),
  t('What if a star is a sun with a very long commute?', 'А что, если звёзды тоже смотрят на нас?'),
  t('Let’s float here a little and watch the clouds.', 'Давай немного полетаем и посмотрим на облака.'),
]
export const acts: Act[] = ['laugh', 'launch', 'listen', 'love']
export const playNames: Record<Trick, Local> = {
  five: t('High five', 'Дай пять'),
  spin: t('Spin', 'Вираж'),
  laugh: t('Tickle', 'Щекотка'),
  sneeze: t('Space dust', 'Апчхи'),
  peek: t('Peekaboo', 'Ку-ку'),
  dance: t('Dance', 'Танец'),
}
export const names = [t('Bagel', 'Бублик'), t('Comet', 'Комета'), t('Pebble', 'Камушек')]
export const medals = [
  t('Mint heart', 'Мятное сердце'),
  t('Ruby heart', 'Рубиновое сердце'),
  t('Sun star', 'Солнечная звезда'),
  t('Star trail', 'Звёздный след'),
]
type Answer = [Local, Local, Act]
type Chat = { question: Local; options: [Answer, Answer] }
export const chats: Chat[] = [
  {
    question: t('I get butterflies before takeoff. Do you?', 'Перед стартом я немного волнуюсь. А ты?'),
    options: [
      [
        t('Me too', 'Я тоже'),
        t('Hold my hand. We can fly together.', 'Держи меня за руку. Полетим вместе!'),
        'five',
      ],
      [
        t('Ready to fly!', 'Можно лететь!'),
        t('Borrowing a little of your courage!', 'Возьму крошечку твоей храбрости!'),
        'launch',
      ],
    ],
  },
  {
    question: t('Which planet should we visit for lunch?', 'На какой планете пообедаем?'),
    options: [
      [
        t('Planet Pancake', 'Блинная'),
        t('A syrup sea! I packed a tiny boat.', 'Море варенья! А у меня есть лодочка.'),
        'surprise',
      ],
      [t('Moon Cheese', 'Сырная'), t('I can see the holes from here!', 'Отсюда даже дырочки видны!'), 'peek'],
    ],
  },
  {
    question: t('What do robots do when they get the hiccups?', 'Что делают роботы, когда икают?'),
    options: [
      [t('Reboot', 'Перезагрузка'), t('Beep. Boop. Hic! Still here.', 'Бип. Буп. Ик! Не помогло!'), 'laugh'],
      [
        t('Stretch', 'Потягиваются'),
        t('All the way to the stars… hic!', 'Тянусь до самых звёзд… ик!'),
        'launch',
      ],
    ],
  },
  {
    question: t('What should our secret greeting be?', 'Как будем тайно здороваться?'),
    options: [
      [
        t('A wink', 'Подмигнём'),
        t('One eye for you. One for the controls!', 'Один глаз для тебя, второй для приборов!'),
        'wave',
      ],
      [
        t('A little dance', 'Станцуем'),
        t('Left, right, wiggle, repeat!', 'Влево, вправо, хвостиком и повторить!'),
        'dance',
      ],
    ],
  },
  {
    question: t('A comet dropped a package! What’s inside?', 'С кометы упала посылка! Что в ней?'),
    options: [
      [
        t('A tiny sun', 'Солнышко'),
        t('Perfect for growing moonflowers.', 'Как раз для наших лунных цветов.'),
        'spark',
      ],
      [
        t('Rocket socks', 'Ракетные носки'),
        t('Now all I need is feet.', 'Осталось раздобыть ноги.'),
        'laugh',
      ],
    ],
  },
  {
    question: t('If we were invisible for a minute…', 'Если бы на минуту стать невидимками…'),
    options: [
      [
        t('Hide and seek', 'Сыграем в прятки'),
        t('I’m hiding! Can you see my antenna?', 'Я спряталась! Антенну не видно?'),
        'peek',
      ],
      [
        t('Watch aliens', 'Понаблюдаем'),
        t('Look! They brush all six of their teeth.', 'Смотри! Они чистят все шесть зубов.'),
        'listen',
      ],
    ],
  },
  {
    question: t('What does a sleepy robot count?', 'Что считает робот перед сном?'),
    options: [
      [
        t('Robot sheep', 'Робоовечек'),
        t('One sheep, two sheep… beep… zzz.', 'Одна, вторая… бип… хр-р-р.'),
        'sleep',
      ],
      [
        t('Loose screws', 'Винтики'),
        t('Five, six… wait! That one’s mine!', 'Пять, шесть… ой! Это же мой винтик!'),
        'surprise',
      ],
    ],
  },
  {
    question: t('I found a rainbow. Where should I put it?', 'Я нашла радугу. Куда её повесить?'),
    options: [
      [
        t('On the ship', 'На корабль'),
        t('The shiniest ship in the galaxy!', 'Самый яркий корабль в галактике!'),
        'spin',
      ],
      [
        t('In your pocket', 'В кармашек'),
        t('A tiny rainbow for a rainy day.', 'Карманная радуга на случай дождя.'),
        'love',
      ],
    ],
  },
  {
    question: t('Our map is upside down. Any ideas?', 'Карта вверх ногами. Что делать?'),
    options: [
      [
        t('Turn it around', 'Повернём её'),
        t('Oh! My shortcut was the long way.', 'Ой! Мой короткий путь оказался длинным.'),
        'nod',
      ],
      [
        t('Spin the ship', 'Развернём корабль'),
        t('Wheee! Which way is up now?', 'Ух ты! И где у нас теперь верх?'),
        'spin',
      ],
    ],
  },
  {
    question: t('A little light keeps blinking at us…', 'Нам мигает маленький огонёк…'),
    options: [
      [
        t('Blink back', 'Подмигнём'),
        t('It’s copying us. A new friend!', 'Он за нами повторяет. Новый друг!'),
        'wave',
      ],
      [t('Look closer', 'Приглядимся'), t('A firefly in a space helmet!', 'Светлячок в скафандре!'), 'scan'],
    ],
  },
  {
    question: t('What if the stars were buttons?', 'А вдруг звёзды — это кнопки?'),
    options: [
      [
        t('Press the blue one', 'Нажать синюю'),
        t('Snow in the cockpit! My poor nose…', 'Снег в кабине! Ой, мой нос…'),
        'sneeze',
      ],
      [
        t('Press the gold one', 'Нажать золотую'),
        t('Look at all that stardust!', 'Сколько звёздных искр!'),
        'dance',
      ],
    ],
  },
  {
    question: t('How should we end a perfect flight?', 'Как закончим отличный полёт?'),
    options: [
      [t('Team high five', 'Дадим пять'), t('Our best landing yet!', 'Лучшая посадка!'), 'five'],
      [
        t('A quiet sunset', 'Посмотрим закат'),
        t('Two suns. Shall we pick one each?', 'Два солнца. По одному на каждого?'),
        'love',
      ],
    ],
  },
]
export function memories(p: Profile, lang: Lang) {
  const { crew } = p,
    f = crew.friend
  const ru = lang === 'ru'
  const facts: { text: string; act: Act }[] = []
  if (f.mission) {
    const w = Math.ceil(f.mission / 15),
      n = ((f.mission - 1) % 15) + 1
    facts.push({
      text:
        (ru ? 'Мир ' + w + ', задание ' + n : 'World ' + w + ', mission ' + n) +
        (f.comeback
          ? ru
            ? '! Мы нашли ошибку и всё починили!'
            : '! We found the bug and fixed it!'
          : ru
            ? '! Помнишь нашу победу?'
            : '! Remember our win?'),
      act: f.comeback ? 'five' : 'nod',
    })
  }
  if (f.chapter >= 4)
    facts.push({
      text: ru
        ? 'У нас новый друг! Имя — ' + names[f.petName].ru + '.'
        : 'We found ' + names[f.petName].en + ' under the engine!',
      act: 'love',
    })
  if (f.recent) {
    const chat = chats[f.recent - 1],
      option = chat.options[(f.answers >> (f.recent - 1)) & 1]
    facts.push({
      text: ru
        ? 'Помню наш разговор. «' + option[0].ru + '»!'
        : 'I remember your answer. “' + option[0].en + '”!',
      act: option[2],
    })
  }
  if (f.favorite)
    facts.push({
      text:
        (ru ? 'Наш последний трюк — ' : 'Our last trick was ') +
        playNames[tricks[f.favorite - 1]][lang] +
        '!',
      act: tricks[f.favorite - 1],
    })
  if (crew.buddy)
    facts.push({
      text: guardians[crew.buddy - 1].name[lang] + (ru ? ' теперь в нашей команде!' : ' joined our crew!'),
      act: 'wave',
    })
  if (crew.plant === 3)
    facts.push({
      text: ru ? 'Помнишь тот росток? Теперь он цветёт!' : 'Remember that sprout? It’s blooming now!',
      act: 'spark',
    })
  const count = total(p).done
  if (count)
    facts.push({
      text: ru
        ? 'Детали корабля, которые мы нашли вместе — ' + count + '!'
        : 'Look how many ship parts we found together. ' + count + '!',
      act: 'five',
    })
  return facts
}
