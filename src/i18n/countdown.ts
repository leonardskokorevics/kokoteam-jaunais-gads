import type { Dict, PluralForms } from './index';

/** Atpakaļskaitīšana līdz Jaunajam gadam */
const lv = {
  happyBefore: 'Laimīgu Jauno ',
  happyYear: '2027.',
  happyAfter: ' gadu, KokoTeam!',
  label: 'Līdz Jaunajam 2027. gadam',
  aria: (d: number, h: number, m: number) => `Līdz Jaunajam gadam: ${d} dienas, ${h} stundas, ${m} minūtes`,
  days: { lv: ['diena', 'dienas'], ru: ['день', 'дня', 'дней'] } as PluralForms,
  hours: { lv: ['stunda', 'stundas'], ru: ['час', 'часа', 'часов'] } as PluralForms,
  minutes: { lv: ['minūte', 'minūtes'], ru: ['минута', 'минуты', 'минут'] } as PluralForms,
  seconds: { lv: ['sekunde', 'sekundes'], ru: ['секунда', 'секунды', 'секунд'] } as PluralForms,
};
const ru: typeof lv = {
  ...lv,
  happyBefore: 'С Новым ',
  happyYear: '2027',
  happyAfter: ' годом, KokoTeam!',
  label: 'До Нового 2027 года',
  aria: (d, h, m) =>
    `До Нового года: ${d} ${pl(d, lv.days)}, ${h} ${pl(h, lv.hours)}, ${m} ${pl(m, lv.minutes)}`,
};
function pl(n: number, f: PluralForms) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return f.ru[0];
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return f.ru[1];
  return f.ru[2];
}
const dict: Dict<typeof lv> = { lv, ru };
export default dict;
