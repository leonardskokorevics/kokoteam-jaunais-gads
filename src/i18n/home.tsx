import type { ReactNode } from 'react';
import type { Dict } from './index';

/** Sākumlapa: varonis, dāvanu saraksti, slepenā rūķa šūna */
const lv = {
  eyebrow: '✦ Ģimenes vēlmju saraksti · 2027 ✦',
  titleBefore: 'Jaunais gads ar ',
  titleAfter: '',
  step1: (
    <>
      <strong>Ieraksti vēlmes</strong> — ko tu šogad sapņo saņemt
    </>
  ) as ReactNode,
  step2: (
    <>
      <strong>Izvēlies</strong>, kam būsi slepenais rūķis
    </>
  ) as ReactNode,
  step3: (
    <>
      <strong>Klusē kā rūķis</strong> līdz Jaunajam gadam 🤫
    </>
  ) as ReactNode,
  editWishes: 'Labot savas vēlmes',
  addWishes: 'Pievieno savas vēlmes',
  addWishesArrow: 'Pievieno savas vēlmes →',
  viewLists: 'Skatīt sarakstus',
  elfAlt: 'Slepenais rūķis ar pirkstu pie lūpām',
  listsTitle1: 'Dāvanu ',
  listsTitle2: 'saraksti',
  introIn: 'Pie citu vēlmēm vari kļūt par slepeno rūķi. Pie savām rūķus neredzēsi — lai paliek pārsteigums!',
  introOut: 'Lai kļūtu par slepeno rūķi, reģistrējies vai ieej savā profilā.',
  retry: 'Mēģināt vēlreiz',
  empty: 'Vēl neviens nav ierakstījis savas vēlmes. Esi pirmais!',
  loadingLists: 'Ielādē dāvanu sarakstus…',
  yourList: 'Tavs saraksts',
  noName: 'Bez vārda',
  dreams: 'šajā gadā sapņo Jaunajā gadā saņemt:',
  colGift: 'Dāvana',
  colImage: 'Bilde',
  colWhere: 'Kur iegādāties / padoms',
  colWhereShort: 'Kur iegādāties',
  colElf: 'Slepenais rūķis',
  enlarge: (title: string) => `Palielināt bildi: ${title}`,
  noImage: 'Nav bildes',
  claimTitle: 'Kļūt par slepeno rūķi?',
  claimText: (owner: string, gift: string): ReactNode => (
    <>
      Tu apņemies sagādāt <strong>{owner}</strong> dāvanu „{gift}”. Pārējie redzēs tavu rūķa vārdu, bet {owner} — ne. 🤫
    </>
  ),
  claimConfirm: 'Jā, es būšu rūķis!',
  claimed: 'Lieliski! Dāvana ir tavā pirkšanas sarakstā. 🎁',
  faster: 'Kāds rūķis bija ātrāks! 🏃',
  unclaimTitle: 'Atteikties no dāvanas?',
  unclaimText: (gift: string): ReactNode => <>Dāvana „{gift}” atkal būs brīva visiem rūķiem.</>,
  unclaim: 'Atteikties',
  unclaimed: 'Tu vairs neesi šīs dāvanas rūķis.',
  claimBtn: 'Kļūt par slepeno rūķi',
  elf: 'Rūķis',
  you: ' (tu)',
};
const ru: typeof lv = {
  eyebrow: '✦ Семейные списки желаний · 2027 ✦',
  titleBefore: 'Новый год с ',
  titleAfter: '',
  step1: (
    <>
      <strong>Запиши желания</strong> — о чём ты мечтаешь в этом году
    </>
  ),
  step2: (
    <>
      <strong>Выбери</strong>, для кого станешь тайным эльфом
    </>
  ),
  step3: (
    <>
      <strong>Молчи, как эльф</strong>, до самого Нового года 🤫
    </>
  ),
  editWishes: 'Изменить мои желания',
  addWishes: 'Добавить свои желания',
  addWishesArrow: 'Добавить свои желания →',
  viewLists: 'Смотреть списки',
  elfAlt: 'Тайный эльф прижал палец к губам',
  listsTitle1: 'Списки ',
  listsTitle2: 'подарков',
  introIn: 'У чужих желаний ты можешь стать тайным эльфом. У своих эльфов не увидишь — пусть останется сюрприз!',
  introOut: 'Чтобы стать тайным эльфом, зарегистрируйся или войди в свой профиль.',
  retry: 'Попробовать ещё раз',
  empty: 'Пока никто не записал свои желания. Будь первым!',
  loadingLists: 'Загружаем списки подарков…',
  yourList: 'Твой список',
  noName: 'Без имени',
  dreams: 'в этом году мечтает получить:',
  colGift: 'Подарок',
  colImage: 'Фото',
  colWhere: 'Где купить / подсказка',
  colWhereShort: 'Где купить',
  colElf: 'Тайный эльф',
  enlarge: (title: string) => `Увеличить фото: ${title}`,
  noImage: 'Нет фото',
  claimTitle: 'Стать тайным эльфом?',
  claimText: (owner: string, gift: string) => (
    <>
      Ты берёшься подготовить подарок «{gift}» — его ждёт <strong>{owner}</strong>. Остальные увидят имя твоего эльфа, а {owner} — нет. 🤫
    </>
  ),
  claimConfirm: 'Да, я буду эльфом!',
  claimed: 'Отлично! Подарок теперь в твоём списке покупок. 🎁',
  faster: 'Другой эльф оказался быстрее! 🏃',
  unclaimTitle: 'Отказаться от подарка?',
  unclaimText: (gift: string) => <>Подарок «{gift}» снова станет свободным для всех эльфов.</>,
  unclaim: 'Отказаться',
  unclaimed: 'Ты больше не эльф этого подарка.',
  claimBtn: 'Стать тайным эльфом',
  elf: 'Эльф',
  you: ' (ты)',
};
const dict: Dict<typeof lv> = { lv, ru };
export default dict;
