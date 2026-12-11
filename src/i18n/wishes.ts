import type { Dict } from './index';

/** Vēlējumu siena */
const lv = {
  pinned: 'Vēlējums piesprausts pie sienas! 💌',
  delTitle: 'Dzēst vēlējumu?',
  del: 'Dzēst',
  eyebrow: '✦ Visai ģimenei ✦',
  title1: 'Vēlējumu ',
  title2: 'siena',
  lead: 'Uzraksti siltu vēlējumu visai KokoTeam ģimenei Jaunajam 2027. gadam.',
  photoAlt: 'Koka siena ar virtenēm un piespraustām kartītēm',
  writes: 'Raksta ',
  yourWish: 'Tavs vēlējums',
  placeholder: 'Lai 2027. gadā…',
  pinning: 'Piesprauž…',
  pin: 'Piespraust vēlējumu →',
  loginText: 'Lai uzrakstītu vēlējumu, ieej savā profilā vai reģistrējies.',
  login: 'Ieiet',
  register: 'Reģistrēties',
  empty: 'Siena vēl ir tukša. Uzraksti pirmo vēlējumu!',
  delAria: 'Dzēst vēlējumu',
  elfGen: 'rūķa',
  elf: 'Rūķis',
};
const ru: typeof lv = {
  pinned: 'Пожелание приколото к стене! 💌',
  delTitle: 'Удалить пожелание?',
  del: 'Удалить',
  eyebrow: '✦ Для всей семьи ✦',
  title1: 'Стена ',
  title2: 'пожеланий',
  lead: 'Напиши тёплое пожелание всей семье KokoTeam на Новый 2027 год.',
  photoAlt: 'Деревянная стена с гирляндами и приколотыми открытками',
  writes: 'Пишет ',
  yourWish: 'Твоё пожелание',
  placeholder: 'Пусть в 2027 году…',
  pinning: 'Прикалываем…',
  pin: 'Приколоть пожелание →',
  loginText: 'Чтобы написать пожелание, войди в свой профиль или зарегистрируйся.',
  login: 'Войти',
  register: 'Зарегистрироваться',
  empty: 'Стена пока пуста. Напиши первое пожелание!',
  delAria: 'Удалить пожелание',
  elfGen: 'эльфа',
  elf: 'Эльф',
};
const dict: Dict<typeof lv> = { lv, ru };
export default dict;
