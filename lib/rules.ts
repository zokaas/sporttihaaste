// Monsterijahti – pelisäännöt puhtaina funktioina.
// Kaikki pelitila lasketaan aina uudelleen kirjauksista, joten myöhästyneet
// kirjaukset ja korjaukset menevät automaattisesti oikein.

import { BOSS_WEEK, MONSTER_WEEKS } from './season.ts';
export { BOSS_WEEK, MONSTER_WEEKS };

export type Category = 'Kestävyys' | 'Voimailu' | 'Palloilu' | 'Muu';

export type Sport = { name: string; value: number; category: Category };
export const CATEGORIES: Category[] = ['Kestävyys', 'Voimailu', 'Palloilu', 'Muu'];
export const SPORT_VALUES = [50, 100, 200] as const;

/** Kauden alun lajit. Ylläpito voi lisätä lajeja (taulu sports, migraatio 023); tätä listaa käytetään, jos taulua ei vielä ole. */
export const SPORTS: Sport[] = [
  { name: 'Sali', value: 100, category: 'Voimailu' },
  { name: 'Crossfit', value: 100, category: 'Voimailu' },
  { name: 'Pump', value: 100, category: 'Voimailu' },
  { name: 'Kehonpainotreeni', value: 100, category: 'Voimailu' },
  { name: 'Kiipeily/boulderointi', value: 100, category: 'Voimailu' },
  { name: 'Pilates', value: 100, category: 'Voimailu' },
  { name: 'Juoksu', value: 100, category: 'Kestävyys' },
  { name: 'Pyöräily', value: 100, category: 'Kestävyys' },
  { name: 'Hiihto', value: 100, category: 'Kestävyys' },
  { name: 'Uinti', value: 200, category: 'Kestävyys' },
  { name: 'HIIT', value: 100, category: 'Kestävyys' },
  { name: 'Spinning', value: 100, category: 'Kestävyys' },
  { name: 'Soutu', value: 100, category: 'Kestävyys' },
  { name: 'Porrastreeni', value: 100, category: 'Kestävyys' },
  { name: 'Tanssi', value: 100, category: 'Kestävyys' },
  { name: 'Vaellus (syke ylös)', value: 100, category: 'Kestävyys' },
  { name: 'Tennis', value: 100, category: 'Palloilu' },
  { name: 'Padel', value: 100, category: 'Palloilu' },
  { name: 'Squash', value: 100, category: 'Palloilu' },
  { name: 'Sulkapallo', value: 100, category: 'Palloilu' },
  { name: 'Jalkapallo', value: 100, category: 'Palloilu' },
  { name: 'Jääkiekko', value: 100, category: 'Palloilu' },
  { name: 'Salibandy', value: 100, category: 'Palloilu' },
  { name: 'Koripallo', value: 100, category: 'Palloilu' },
  { name: 'Lentopallo', value: 100, category: 'Palloilu' },
  { name: 'Kamppailulaji', value: 100, category: 'Muu' },
  { name: 'Jooga', value: 50, category: 'Muu' },
  { name: 'Liikkuvuus', value: 50, category: 'Muu' },
  { name: 'Golf', value: 50, category: 'Muu' },
  { name: 'Laskettelu', value: 50, category: 'Muu' },
];

export const PARTICIPANTS = 10;
export const STEP_GOAL = 10000; // askelta päivässä, jotta päivän voi kuitata
export const STEP_DAY_DAMAGE = 50;
export const PATROL_DAY_DAMAGE = 250;
export const PLEDGE_BONUS = 100;
export const BONUS_CAP_PCT = 200;
export const STEPS_WEEKLY_ESTIMATE = 2750; // 10 × 5 pv × 50 + 1 megamarssi

// ---------- Yksittäinen isku ----------

export interface HitInput {
  minutes: number;
  sportValue: number; // 50 / 100 / 200 per tunti
  category: Category;
  groupSize: number; // kirjaaja + merkityt seuralaiset
  celebration: boolean; // nimi- tai syntymäpäivä jollakulla
  /** Viikon monsterin heikkous: lajiryhmä (esim. "Kestävyys") tai yksittäinen laji (esim. "Uinti"). Moniosaisella useampi. */
  weakness: Weakness | Weakness[] | null;
  participants?: number; // ilmoittautuneiden määrä ("kaikki yhdessä"), oletus 10
  sport?: string; // lajin nimi: osuuko yksittäisen lajin heikkouteen
  special?: string | null; // kirjaajan merkitsemä erikoisheikkous (SPECIAL_WEAKNESSES)
}

/** Heikkous on lajiryhmä, yksittäisen lajin nimi tai erikoisheikkous (SPECIAL_WEAKNESSES). */
export type Weakness = Category | string;

/**
 * Erikoisheikkoudet: mikä tahansa laji käy, ja kirjaaja merkitsee itse, että ehto täyttyi.
 * Avain on heikkouden nimi (näkyy monsterilla), check on kirjauksen valinnan teksti ja log iskulistan merkintä.
 */
export const SPECIAL_WEAKNESSES: Record<string, { check: string; log: string }> = {
  'Urheilu mamun tai lapsen kanssa': { check: 'Urheilin mamun tai lapsen kanssa', log: 'mamun tai lapsen kanssa' },
  // Olemisen ja kanssa liikkumisen heikkoudet: jokainen pääsee mukaan, mutta teema säilyy
  // (Leijonan kaatavat naaraat, Pökäleen isä). Nainen tai isä saa bonuksen myös yksin treenatessaan.
  'Nainen tai urheilu naisen kanssa': { check: 'Olen nainen tai urheilin naisen kanssa', log: 'nainen tai naisen kanssa' },
  'Isä tai urheilu isän kanssa': { check: 'Olen isä tai urheilin isän kanssa', log: 'isä tai isän kanssa' },
};
/** Vanhat nimet, jotka voivat olla tallessa monstereilla ja iskuilla (ennen 20.11.2026): luetaan uusina. */
const SPECIAL_ALIASES: Record<string, string> = {
  'Urheilija on nainen': 'Nainen tai urheilu naisen kanssa',
  'Urheilu kenen tahansa isän kanssa': 'Isä tai urheilu isän kanssa',
};
/** Heikkouden nykyinen nimi (vanha erikoisheikkous → uusi). */
export function normalizeWeakness<T extends string | null | undefined>(w: T): T {
  return (w && SPECIAL_ALIASES[w] ? SPECIAL_ALIASES[w] : w) as T;
}
export const FAMILY_WEAKNESS = 'Urheilu mamun tai lapsen kanssa';
/** Heikkous, johon jokainen laji osuu (esim. loppupomo): jokainen isku saa +50 %. */
export const ALL_SPORTS = 'Kaikki lajit';
/** Viikon erikoisheikkous, jos sellainen on (moniosaisella ensimmäinen). */
export const specialOf = (weaknesses: Weakness[]) => weaknesses.find((w) => w in SPECIAL_WEAKNESSES) ?? null;

/** Osuuko isku heikkouteen: juuri tämä laji, sen lajiryhmä tai kirjaajan merkitsemä erikoisheikkous. Palauttaa osuman nimen. */
export function weaknessHit(weaknesses: Weakness[], category: Category, sport?: string, special?: string | null) {
  if (weaknesses.includes(ALL_SPORTS)) return ALL_SPORTS;
  if (sport && weaknesses.includes(sport)) return sport;
  if (weaknesses.includes(category)) return category;
  return special && special in SPECIAL_WEAKNESSES && weaknesses.includes(special) ? special : null;
}

export function hitDamage(h: HitInput) {
  const base = Math.round((h.minutes / 60) * h.sportValue);
  const bonuses: { label: string; pct: number }[] = [];
  const all = h.participants ?? PARTICIPANTS;
  if (h.groupSize >= all && all >= 3) bonuses.push({ label: 'Koko porukka yhdessä', pct: 100 });
  else if (h.groupSize >= 3) bonuses.push({ label: `Yhdessä (${h.groupSize} henkeä)`, pct: 50 });
  if (h.celebration) bonuses.push({ label: 'Juhlapäivä', pct: 50 });
  const weaknesses = Array.isArray(h.weakness) ? h.weakness : h.weakness ? [h.weakness] : [];
  const hit = weaknessHit(weaknesses, h.category, h.sport, h.special);
  if (hit) bonuses.push({ label: `Heikkous: ${hit}`, pct: 50 });
  const pct = Math.min(BONUS_CAP_PCT, bonuses.reduce((a, b) => a + b.pct, 0));
  return { base, bonuses, pct, damage: Math.round(base * (1 + pct / 100)) };
}

/**
 * Tallennetun iskun bonusten erittely lokiin. Koko porukka, yhdessä ja heikkous tulevat iskun tiedoista;
 * juhlapäivä on se, mitä bonusprosentista jää yli (kattoa ei voi ylittää: enintään 100 + 50 + 50).
 */
export function hitBonusLabels(h: { bonus_pct: number; all_together: boolean; companions: string[]; weakness_hit?: boolean | null }) {
  const out: { label: string; pct: number }[] = [];
  if (h.all_together) out.push({ label: 'Koko porukka', pct: 100 });
  else if (h.companions.length + 1 >= 3) out.push({ label: 'Yhdessä', pct: 50 });
  if (h.weakness_hit) out.push({ label: 'Heikkous', pct: 50 });
  const rest = h.bonus_pct - out.reduce((a, b) => a + b.pct, 0);
  if (rest > 0) out.push({ label: h.weakness_hit == null && rest >= 100 ? 'Heikkous + juhlapäivä' : h.weakness_hit == null ? 'Heikkous tai juhlapäivä' : 'Juhlapäivä', pct: rest });
  return out;
}

/** Bonukset yhtenä tekstinä, esim. "Yhdessä +50 % · Heikkous +50 %" (tyhjä, jos bonuksia ei ole). */
export const hitBonusText = (h: Parameters<typeof hitBonusLabels>[0]) => hitBonusLabels(h).map((b) => `${b.label} +${b.pct} %`).join(' · ');

/** Lupaukseen kertyvät tunnit: vahinko ilman bonuksia / 100. */
export function pledgeHours(minutes: number, sportValue: number) {
  return ((minutes / 60) * sportValue) / 100;
}

/** Iskun lupausosuus tekstinä, esim. "0,13 h lupaukseen · kevyt laji ½" (lajin arvo 50 = puolet ajasta, 200 = tuplasti). */
export function pledgeNote(minutes: number, sportValue: number) {
  const hours = String(Math.round(pledgeHours(minutes, sportValue) * 100) / 100).replace('.', ',');
  const kind = sportValue < 100 ? ' · kevyt laji ½' : sportValue > 100 ? ' · raskas laji ×2' : '';
  return `${hours} h lupaukseen${kind}`;
}

/** Sairauden suhteuttama lupaus, pyöristettynä lähimpään puoleen tuntiin. */
export function adjustedPledge(pledge: number, sickDays: number) {
  const healthy = Math.max(0, 7 - Math.min(7, sickDays));
  return Math.round(((pledge * healthy) / 7) * 2) / 2;
}

// ---------- Tavoite ja HP ----------

const round500 = (x: number) => Math.round(x / 500) * 500;

/** Viikkovauhti: täytetyt lupaukset ilman bonuksia + arvioidut askeleet. */
export function weeklyPace(totalPledgeHours: number) {
  return totalPledgeHours * 100 + STEPS_WEEKLY_ESTIMATE;
}

/**
 * HP viikoille 1–11 ja loppupomolle (viikko 12). Pelkät lupaukset ja askeleet eivät riitä:
 * viikko 1 kestää vain to–su (4 pv), joten sen HP on 4/7 × 1,2 × vauhti: kaatuu, kun porukka pitää lupauksensa
 * ja tekee vähän päälle, eikä jää roikkumaan rästiksi toiselle viikolle.
 * Viikot 2–11 kasvavat 1,05 → 1,15 × vauhti, loppupomo 1,5 × vauhti (koko potti vähentää sitä).
 */
export function seasonHp(totalPledgeHours: number) {
  const pace = weeklyPace(totalPledgeHours);
  const monsters: number[] = [round500((4 / 7) * 1.2 * pace)];
  for (let i = 0; i < MONSTER_WEEKS - 1; i++) monsters.push(round500(pace * (1.05 + (0.1 * i) / (MONSTER_WEEKS - 2))));
  const boss = round500(1.5 * pace);
  return { pace: Math.round(pace), monsters, boss };
}

// ---------- Kauden kirjanpito ----------

export interface LedgerEvent {
  week: number; // 1–12
  at: number; // kirjaushetki (ms), määrää järjestyksen
  userId: string;
  damage: number;
  isTraining: boolean; // askeleet ja megamarssit eivät täytä sinettiä
  allTogether?: boolean; // koko porukka yhdessä (vain tilastoihin)
  part?: number | null; // valittu osa moniosaisessa monsterissa (kohteen valinta); tyhjä = etummainen elossa oleva
  ref?: string; // tunniste näkymiä varten: mihin monsteriin isku osui (ledger.landed)
}

export interface LedgerInput {
  monsterHp: number[]; // viikot 1–11
  bossHp: number;
  events: LedgerEvent[];
  requiredByWeek: Record<number, string[]>; // terveet osallistujat viikolla
  pledgeBonusesByWeek: Record<number, number>; // pidettyjen lupausten määrä
  startPot?: number; // portinvartijan ylijäämä, joka on jo potissa kauden alkaessa
  /** Kohteen valinta: viikon moniosaisen monsterin osien HP:t (summa = viikon HP). Muilla viikoilla osat kaatuvat järjestyksessä. */
  partsByWeek?: Record<number, number[]>;
}

interface Fighter { week: number; hp: number; hitters: Set<string>; killedAt?: number; boss?: boolean; sealed?: boolean; parts?: number[]; partDead?: boolean[] }

/** Osan kaatuminen kohteen valinnassa (ilmoituksia ja näkymiä varten). */
export type PartFall = { week: number; part: number; at: number };

/**
 * Laskee kauden tilanteen viikon uptoWeek loppuun. Jos weekOpen on tosi, viimeinen viikko on vielä
 * kesken: sunnuntain käsittely (padotun vahingon menetys ja lupausbonukset) jätetään tekemättä.
 */
export function computeLedger(input: LedgerInput, uptoWeek = BOSS_WEEK, weekOpen = false) {
  const queue: Fighter[] = [];
  const done: Fighter[] = [];
  let pot = input.startPot ?? 0; // portinvartijan ylijäämä
  let lostToSeal = 0;
  const partFalls: PartFall[] = [];
  // Mihin monsteriin (viikko) kukin isku osui ensimmäisenä: rästissä vanhimpaan. Kaatuneen viikon iskut menevät ensi-iskuun.
  const landed: Record<string, number> = {};

  /**
   * Vahinko taistelijaan. Kohteen valinnassa isku osuu valittuun elossa olevaan osaan (muuten etummaiseen).
   * Osan kaatava isku: ylijäämä palautetaan (ensi-iskuun), seuraavaan osaan se ei mene. Viimeinen elossa oleva osa
   * toimii kuten tavallinen monsteri (kaatuu vasta sinetin täytyttyä). Palauttaa osan kaatumisen ylijäämän.
   */
  const hitFighter = (f: Fighter, dmg: number, part: number | null | undefined, at: number) => {
    if (!f.parts || !f.partDead) { f.hp -= dmg; return 0; }
    const alive = f.parts.map((_, j) => j).filter((j) => !f.partDead![j]);
    const t = part != null && alive.includes(part) ? part : alive[0];
    f.parts[t] -= dmg;
    let over = 0;
    if (alive.length > 1 && f.parts[t] <= 0) {
      over = -f.parts[t];
      f.parts[t] = 0;
      f.partDead[t] = true;
      partFalls.push({ week: f.week, part: t, at });
    }
    f.hp = f.parts.reduce((a, h, j) => a + (f.partDead![j] ? 0 : h), 0);
    return over;
  };

  const sealFull = (f: Fighter, week: number) =>
    (input.requiredByWeek[week] ?? []).every((u) => f.hitters.has(u));

  // Kerran täyttynyt sinetti pysyy täynnä: rästiin jäänyt monsteri ei vaadi seuraavan viikon uusia lyöjiä.
  const tryKill = (f: Fighter, week: number, at: number) => {
    if (!f.sealed && sealFull(f, week)) f.sealed = true;
    if (f.hp > 0) return false;
    if (!f.sealed) return false;
    f.killedAt = at;
    return true;
  };

  for (let w = 1; w <= Math.min(uptoWeek, BOSS_WEEK); w++) {
    if (w <= MONSTER_WEEKS) {
      const parts = input.partsByWeek?.[w];
      queue.push({ week: w, hp: input.monsterHp[w - 1], hitters: new Set(), ...(parts?.length ? { parts: [...parts], partDead: parts.map(() => false) } : {}) });
    }
    else {
      // Koko potti iskee loppupomoon sen herätessä; kattoa ei ole. Jos potti ylittää HP:n, loput odottaa sinettiä.
      const boss: Fighter = { week: BOSS_WEEK, hp: input.bossHp - pot, hitters: new Set(), boss: true };
      pot = 0;
      queue.push(boss);
    }

    const events = input.events.filter((e) => e.week === w).sort((a, b) => a.at - b.at);
    for (const e of events) {
      let dmg = e.damage;
      let i = 0;
      // Valittu osa viittaa iskuhetken etummaiseen taistelijaan (rästi ensin). Ylijäämä seuraavaan osuu sen etummaiseen osaan.
      const aimed = queue[0]?.week;
      if (e.ref && aimed != null) landed[e.ref] = aimed;
      const partFor = (f: Fighter) => (f.week === aimed ? e.part : null);
      while (dmg > 0 && i < queue.length) {
        const f = queue[i];
        if (e.isTraining) f.hitters.add(e.userId);
        const over = hitFighter(f, dmg, partFor(f), e.at);
        dmg = 0;
        if (over > 0) {
          // Osa kaatui: ylijäämä ensi-iskuun (loppupomon viikolla potti on jo käytetty, joten seuraavaan taistelijaan).
          if (w <= MONSTER_WEEKS) pot += over;
          else dmg = over;
          i++;
          continue;
        }
        if (tryKill(f, w, e.at)) {
          dmg = -f.hp; // ylijäämä jatkaa seuraavaan
          f.hp = 0;
          done.push(f);
          queue.splice(i, 1);
        } else {
          i++;
        }
      }
      // Sinetti voi täyttyä myös pienellä iskulla, kun HP on jo nollassa.
      for (let j = 0; j < queue.length; j++) {
        const f = queue[j];
        if (e.isTraining) f.hitters.add(e.userId);
        if (tryKill(f, w, e.at)) {
          const overflow = -f.hp;
          f.hp = 0;
          done.push(f);
          queue.splice(j, 1);
          j--;
          if (overflow > 0) {
            if (queue.length) {
              const over = hitFighter(queue[0], overflow, partFor(queue[0]), e.at);
              if (over > 0 && w <= MONSTER_WEEKS) pot += over;
            } else if (w <= MONSTER_WEEKS) pot += overflow;
          }
        }
      }
      if (dmg > 0 && w <= MONSTER_WEEKS) pot += dmg; // viikon monsteri kaatunut → pottiin
    }

    if (weekOpen && w === uptoWeek) break;

    // Sunnuntai: padottu vahinko menetetään, eloon jääneet jatkavat 1 HP:lla.
    for (const f of queue) {
      if (f.hp <= 0) {
        lostToSeal += -f.hp;
        f.hp = 1;
        // Kohteen valinnassa viimeinen elossa oleva osa jatkaa 1 HP:lla.
        if (f.parts && f.partDead) f.parts[f.partDead.findIndex((d) => !d)] = 1;
      }
    }
    if (w <= MONSTER_WEEKS) pot += (input.pledgeBonusesByWeek[w] ?? 0) * PLEDGE_BONUS;
  }

  return {
    pot,
    lostToSeal,
    // Sinetöidyllä kaikki viikon vaaditut lasketaan lyöneiksi, joten näkymissä ei näy puuttuvia.
    alive: queue.map((f) => ({
      week: f.week,
      hp: Math.max(1, f.hp),
      padded: f.hp <= 0 ? -f.hp : 0,
      hitters: f.sealed ? [...new Set([...f.hitters, ...(input.requiredByWeek[Math.min(uptoWeek, BOSS_WEEK)] ?? [])])] : [...f.hitters],
      sealed: Boolean(f.sealed),
      // Kohteen valinta: osien jäljellä oleva HP (kaatunut 0; viimeinen elossa oleva vähintään 1, pato näkyy padded-kentässä).
      ...(f.parts && f.partDead ? { parts: f.parts.map((h, j) => ({ hp: f.partDead![j] ? 0 : Math.max(1, h), dead: f.partDead![j] })) } : {}),
    })),
    killed: done.map((f) => ({ week: f.week, killedAt: f.killedAt })),
    partFalls,
    landed,
  };
}

/** Ensi-iskun (potin) erittely: portinvartijan ylijäämä, pidetyt lupaukset ja kaatuneiden monstereiden ylijäämä. */
export function potParts(pot: number, gate: number, pledgesKept: number) {
  const pledges = pledgesKept * PLEDGE_BONUS;
  return [
    { label: 'Ylijäämävoima', value: pot - pledges - gate },
    { label: 'Lupaukset', value: pledges },
    { label: 'Portinvartija', value: gate },
  ].filter((x) => x.value > 0);
}

// ---------- Sinettiraja (näyttö) ----------

/** Monsterin HP ei näy nollana, kun sinetti on kesken: jokainen puuttuva sankari pitää sille 10 HP. */
export const SEAL_FLOOR_HP = 10;

/**
 * Näytettävä HP ja pato. Sinetin ollessa kesken HP pysyy vähintään sinettirajassa
 * (10 HP × puuttuvat), ja rajan alle mennyt vahinko näkyy patona. Kirjanpito ei muutu.
 */
export function sealView(f: { hp: number; padded: number; hitters: string[] }, required: string[]) {
  const missing = required.filter((id) => !f.hitters.includes(id)).length;
  const trueHp = f.padded > 0 ? -f.padded : f.hp;
  const floor = SEAL_FLOOR_HP * missing;
  if (missing === 0) return { hp: Math.max(0, trueHp), dam: Math.max(0, -trueHp), missing, floor };
  return { hp: Math.max(trueHp, floor), dam: Math.max(0, floor - trueHp), missing, floor };
}
