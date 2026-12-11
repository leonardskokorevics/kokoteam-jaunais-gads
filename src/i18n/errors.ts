import type { Dict } from './index';

/** Kļūdu paziņojumi (src/lib/data.ts → errorText) */
const lv = {
  network: 'Neizdevās sazināties ar serveri. Pārbaudi interneta savienojumu un mēģini vēlreiz.',
  avatarTaken: 'Šo rūķi tikko izvēlējās kāds cits. Izvēlies citu!',
  avatarInvalid: 'Izvēlies kādu no gatavajiem rūķiem.',
  duplicate: 'Kāds rūķis bija ātrāks!',
  giftLimit: '15 vēlmes ir maksimums, pat rūķiem ir robežas!',
  notAdmin: 'Šo var darīt tikai administrators.',
  memberTaken: 'Šis vārds jau ir aizņemts. Izvēlies citu vai prasi administratoram.',
  alreadyBound: 'Šis konts jau ir piesaistīts citam vārdam.',
  noSelfVote: 'Par sevi balsot nevar. 😉',
  votingClosed: 'Balsošana ir slēgta.',
  notFamily: 'Tavs konts vēl nav piesaistīts ģimenes sarakstam. Prasi administratoram.',
  nameExists: 'Šāds vārds sarakstā jau ir.',
  badLogin: 'Rūķa vārds vai parole nav pareizi. Ja esi aizmirsis, prasi administratoram.',
  elfTaken: 'Šāds rūķa vārds jau ir aizņemts. Izdomā citu!',
  rateLimit: 'Pārāk daudz mēģinājumu. Pagaidi minūti un mēģini vēlreiz.',
  forbidden: 'Tev nav atļaujas to darīt.',
  session: 'Sesija beigusies. Lūdzu, pieslēdzies vēlreiz.',
  generic: 'Kaut kas nogāja greizi: ',
};
const ru: typeof lv = {
  network: 'Не удалось связаться с сервером. Проверь интернет и попробуй ещё раз.',
  avatarTaken: 'Этого эльфа только что выбрал кто-то другой. Выбери другого!',
  avatarInvalid: 'Выбери одного из готовых эльфов.',
  duplicate: 'Другой эльф оказался быстрее!',
  giftLimit: '15 желаний — это максимум, даже у эльфов есть границы!',
  notAdmin: 'Это может сделать только администратор.',
  memberTaken: 'Это имя уже занято. Выбери другое или обратись к администратору.',
  alreadyBound: 'Этот аккаунт уже привязан к другому имени.',
  noSelfVote: 'За себя голосовать нельзя. 😉',
  votingClosed: 'Голосование закрыто.',
  notFamily: 'Твой аккаунт ещё не привязан к семейному списку. Обратись к администратору.',
  nameExists: 'Такое имя в списке уже есть.',
  badLogin: 'Неверное имя эльфа или пароль. Если не помнишь, обратись к администратору.',
  elfTaken: 'Такое имя эльфа уже занято. Придумай другое!',
  rateLimit: 'Слишком много попыток. Подожди минуту и попробуй снова.',
  forbidden: 'У тебя нет прав на это действие.',
  session: 'Сеанс истёк. Пожалуйста, войди снова.',
  generic: 'Что-то пошло не так: ',
};
const dict: Dict<typeof lv> = { lv, ru };
export default dict;
