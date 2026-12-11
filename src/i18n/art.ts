import type { Dict } from './index';

/** Ilustrāciju un salūta teksti */
const lv = {
  sign: 'Laimīgu Jauno gadu!',
  fireworks: 'Salūts',
  fwBefore: 'Laimīgu Jauno ',
  fwAfter: ' gadu, KokoTeam!',
  fwClose: 'Pieskaries, lai aizvērtu',
};
const ru: typeof lv = {
  sign: 'С Новым годом!',
  fireworks: 'Салют',
  fwBefore: 'С Новым ',
  fwAfter: ' годом, KokoTeam!',
  fwClose: 'Коснись, чтобы закрыть',
};
const dict: Dict<typeof lv> = { lv, ru };
export default dict;
