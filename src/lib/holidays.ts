/** NIT Manipur Holiday List 2027 (circular NITM.3/(3-Acad)/Notice/2025/446). */
import type { CalendarEvent } from './scholar-data';

/** [MM-DD, name, true when the date depends on the moon]. Gazetted and local holidays: no classes. */
const HOLIDAYS: [string, string, boolean?][] = [
  ['01-26', 'Republic Day'],
  ['03-10', 'Id-ul-Fitr', true],
  ['03-23', 'Holi'],
  ['03-26', 'Good Friday'],
  ['04-07', 'Shajibu Nongmapanba (Cheiraoba)'],
  ['04-19', 'Mahavir Jayanti'],
  ['05-17', 'Idu’l Zuha (Bakrid)', true],
  ['05-20', 'Buddha Purnima'],
  ['06-16', 'Muharram', true],
  ['07-05', 'Kang (Rath Yatra)'],
  ['08-15', 'Independence Day'],
  ['08-15', 'Milad-un-Nabi (Id-e-Milad)', true],
  ['10-02', 'Mahatma Gandhi’s Birthday'],
  ['10-09', 'Dussehra (Vijay Dashmi)'],
  ['10-29', 'Diwali (Deepavali)'],
  ['11-14', 'Guru Nanak’s Birthday'],
  ['12-25', 'Christmas Day'],
];

/** Annexure I. Optional leave, so classes still run. */
const RESTRICTED: [string, string][] = [
  ['01-01', 'New Year’s Day'],
  ['01-14', 'Makar Sankranti / Magha Bihu'],
  ['01-15', 'Pongal, Guru Govind Singh’s Birthday'],
  ['01-19', 'Imoinu'],
  ['01-20', 'Gaan-Ngai'],
  ['02-11', 'Sri Panchami, Basant Panchami'],
  ['02-15', 'Lui Ngai Ni'],
  ['02-20', 'Guru Ravi Das’s Birthday'],
  ['03-02', 'Swami Dayananda Saraswati’s Birthday'],
  ['03-06', 'Maha Shivaratri'],
  ['03-22', 'Yaosang / Holi (Holika Dahan, Dolyatra)'],
  ['03-28', 'Easter Sunday'],
  ['04-14', 'Cheiraoba'],
  ['04-15', 'Vaisakhadi / Bahag Bihu'],
  ['04-23', 'Khongjom Day'],
  ['05-01', 'May Day'],
  ['05-09', 'Guru Rabindranath Tagore’s Birthday'],
  ['07-13', 'Kanglen'],
  ['08-13', 'Patriots Day'],
  ['08-17', 'Raksha Bandhan'],
  ['09-04', 'Ganesh Chaturthi'],
  ['09-12', 'Onam'],
  ['09-30', 'Jananeta Irawat Birthday'],
  ['10-01', 'Mera Chaoren Haoba'],
  ['10-06', 'Dussehra (Saptami)'],
  ['10-07', 'Dussehra (Mahashtami)'],
  ['10-08', 'Dussehra (Mahanavami)'],
  ['10-15', 'Maharishi Valmiki’s Birthday / Mera Houchongba'],
  ['10-18', 'Karaka Chaturthi (Karwa Chauth)'],
  ['10-28', 'Naraka Chaturdasi'],
  ['10-30', 'Govardhan Puja'],
  ['10-31', 'Ningol Chakkouba'],
  ['11-01', 'Kut'],
  ['12-12', 'Nupi Lal'],
  ['12-24', 'Christmas Eve'],
];

const event = (id: string, date: string, chipLabel: string, detail: string): CalendarEvent => ({
  id,
  date: `2027-${date}`,
  title: detail,
  chipLabel,
  type: 'holiday',
  detail,
});

export const HOLIDAY_EVENTS: CalendarEvent[] = HOLIDAYS.map(([date, name, moon], i) =>
  event(`nitm-hol-${i}`, date, name, moon ? `${name} (may shift with moon sighting)` : name)
);

export const RESTRICTED_EVENTS: CalendarEvent[] = RESTRICTED.map(([date, name], i) => ({
  ...event(`nitm-rh-${i}`, date, `RH: ${name}`, `Restricted holiday (optional): ${name}`),
  optional: true,
}));

const NO_CLASS_DAYS = new Set(HOLIDAY_EVENTS.map((ev) => ev.date));

export const isHoliday = (key: string) => NO_CLASS_DAYS.has(key);
