import { ASSETS } from './assets';

// ---------------------------------------------------------------------------
// HERO DATA
//  file        internal Dota name, as in npc_dota_hero_<file>_png.png
//  cooldowns   base ultimate cooldown in seconds for [L1, L2, L3]; heroes with passive, charge or toggle ultimates are not listed
//  extra       listed only when Settings > Hero list is "All"
//  hasScepter  set to true to show the Aghanim's Scepter marker on the card
// ---------------------------------------------------------------------------
// Base portraits only: persona, alt and carnival variants are left out.
const portraits = require.context(
  '../assets/Images/hero portrait/panorama/images/heroes',
  false,
  /^\.\/npc_dota_hero_(?!.*(persona|_alt|carnival)).*_png\.png$/,
);
const portraitPaths = new Set(portraits.keys());

const getPortrait = (file) => {
  const path = `./npc_dota_hero_${file}_png.png`;
  return portraitPaths.has(path) ? portraits(path) : null;
};

const HERO_LIST = [
  { id: 'abaddon', name: 'Abaddon', file: 'abaddon', cooldowns: [85, 75, 65] },
  { id: 'alchemist', name: 'Alchemist', file: 'alchemist', cooldowns: [60, 60, 60] },
  { id: 'ancient_apparition', name: 'Ancient Apparition', file: 'ancient_apparition', cooldowns: [50, 45, 40], extra: true },
  { id: 'anti_mage', name: 'Anti-Mage', file: 'antimage', cooldowns: [100, 85, 70], extra: true },
  { id: 'arc_warden', name: 'Arc Warden', file: 'arc_warden', cooldowns: [60, 55, 50], extra: true },
  { id: 'axe', name: 'Axe', file: 'axe', cooldowns: [80, 75, 70], extra: true },
  { id: 'bane', name: 'Bane', file: 'bane', cooldowns: [125, 110, 95] },
  { id: 'batrider', name: 'Batrider', file: 'batrider', cooldowns: [90, 75, 60] },
  { id: 'beastmaster', name: 'Beastmaster', file: 'beastmaster', cooldowns: [90, 75, 60] },
  { id: 'bex_bogg', name: 'Bex & Bogg', file: 'bex', cooldowns: [110, 100, 90] },
  { id: 'bloodseeker', name: 'Bloodseeker', file: 'bloodseeker', cooldowns: [75, 70, 65] },
  { id: 'bounty_hunter', name: 'Bounty Hunter', file: 'bounty_hunter', cooldowns: [6, 5, 4], extra: true },
  { id: 'brewmaster', name: 'Brewmaster', file: 'brewmaster', cooldowns: [140, 130, 120] },
  { id: 'broodmother', name: 'Broodmother', file: 'broodmother', cooldowns: [45, 40, 35] },
  { id: 'centaur_warrunner', name: 'Centaur Warrunner', file: 'centaur', cooldowns: [100, 95, 90] },
  { id: 'chaos_knight', name: 'Chaos Knight', file: 'chaos_knight', cooldowns: [85, 80, 75], extra: true },
  { id: 'chen', name: 'Chen', file: 'chen', cooldowns: [150, 130, 110] },
  { id: 'clinkz', name: 'Clinkz', file: 'clinkz', cooldowns: [70, 70, 70] },
  { id: 'clockwerk', name: 'Clockwerk', file: 'rattletrap', cooldowns: [60, 45, 30], extra: true },
  { id: 'crystal_maiden', name: 'Crystal Maiden', file: 'crystal_maiden', cooldowns: [110, 100, 90] },
  { id: 'dark_seer', name: 'Dark Seer', file: 'dark_seer', cooldowns: [80, 80, 80], extra: true },
  { id: 'dark_willow', name: 'Dark Willow', file: 'dark_willow', cooldowns: [100, 90, 80], extra: true },
  { id: 'dawnbreaker', name: 'Dawnbreaker', file: 'dawnbreaker', cooldowns: [110, 100, 90] },
  { id: 'dazzle', name: 'Dazzle', file: 'dazzle', cooldowns: [70, 60, 50], extra: true },
  { id: 'death_prophet', name: 'Death Prophet', file: 'death_prophet', cooldowns: [145, 135, 125] },
  { id: 'disruptor', name: 'Disruptor', file: 'disruptor', cooldowns: [100, 85, 70] },
  { id: 'doom', name: 'Doom', file: 'doom_bringer', cooldowns: [140, 130, 120] },
  { id: 'dragon_knight', name: 'Dragon Knight', file: 'dragon_knight', cooldowns: [100, 100, 100], extra: true },
  { id: 'earth_spirit', name: 'Earth Spirit', file: 'earth_spirit', cooldowns: [100, 90, 80] },
  { id: 'earthshaker', name: 'Earthshaker', file: 'earthshaker', cooldowns: [125, 115, 105] },
  { id: 'elder_titan', name: 'Elder Titan', file: 'elder_titan', cooldowns: [100, 95, 90] },
  { id: 'enchantress', name: 'Enchantress', file: 'enchantress', cooldowns: [20, 20, 20] },
  { id: 'enigma', name: 'Enigma', file: 'enigma', cooldowns: [180, 170, 160] },
  { id: 'faceless_void', name: 'Faceless Void', file: 'faceless_void', cooldowns: [155, 145, 135] },
  { id: 'grimstroke', name: 'Grimstroke', file: 'grimstroke', cooldowns: [70, 65, 60] },
  { id: 'gyrocopter', name: 'Gyrocopter', file: 'gyrocopter', cooldowns: [75, 65, 55] },
  { id: 'hoodwink', name: 'Hoodwink', file: 'hoodwink', cooldowns: [45, 45, 45], extra: true },
  { id: 'huskar', name: 'Huskar', file: 'huskar', cooldowns: [15, 13, 11], extra: true },
  { id: 'io', name: 'Io', file: 'wisp', cooldowns: [90, 80, 70] },
  { id: 'jakiro', name: 'Jakiro', file: 'jakiro', cooldowns: [90, 80, 70] },
  { id: 'juggernaut', name: 'Juggernaut', file: 'juggernaut', cooldowns: [120, 120, 120] },
  { id: 'keeper_of_the_light', name: 'Keeper of the Light', file: 'keeper_of_the_light', cooldowns: [85, 80, 75], extra: true },
  { id: 'kez', name: 'Kez', file: 'kez', cooldowns: [40, 35, 30], extra: true },
  { id: 'kunkka', name: 'Kunkka', file: 'kunkka', cooldowns: [90, 80, 70] },
  { id: 'legion_commander', name: 'Legion Commander', file: 'legion_commander', cooldowns: [60, 55, 50], extra: true },
  { id: 'lich', name: 'Lich', file: 'lich', cooldowns: [100, 80, 60] },
  { id: 'lifestealer', name: 'Lifestealer', file: 'life_stealer', cooldowns: [80, 65, 50], extra: true },
  { id: 'lina', name: 'Lina', file: 'lina', cooldowns: [70, 60, 50], extra: true },
  { id: 'lion', name: 'Lion', file: 'lion', cooldowns: [110, 70, 30] },
  { id: 'lone_druid', name: 'Lone Druid', file: 'lone_druid', cooldowns: [60, 55, 50] },
  { id: 'luna', name: 'Luna', file: 'luna', cooldowns: [105, 105, 105] },
  { id: 'lycan', name: 'Lycan', file: 'lycan', cooldowns: [105, 95, 85] },
  { id: 'magnus', name: 'Magnus', file: 'magnataur', cooldowns: [115, 115, 115] },
  { id: 'marci', name: 'Marci', file: 'marci', cooldowns: [80, 70, 60] },
  { id: 'mars', name: 'Mars', file: 'mars', cooldowns: [105, 95, 85] },
  { id: 'medusa', name: 'Medusa', file: 'medusa', cooldowns: [90, 90, 90] },
  { id: 'mirana', name: 'Mirana', file: 'mirana', cooldowns: [120, 110, 100] },
  { id: 'monkey_king', name: 'Monkey King', file: 'monkey_king', cooldowns: [100, 90, 80] },
  { id: 'morphling', name: 'Morphling', file: 'morphling', cooldowns: [125, 90, 55] },
  { id: 'muerta', name: 'Muerta', file: 'muerta', cooldowns: [75, 60, 45], extra: true },
  { id: 'naga_siren', name: 'Naga Siren', file: 'naga_siren', cooldowns: [160, 130, 100] },
  { id: 'nature_s_prophet', name: "Nature's Prophet", file: 'furion', cooldowns: [85, 85, 85], extra: true },
  { id: 'necrophos', name: 'Necrophos', file: 'necrolyte', cooldowns: [95, 95, 95], extra: true },
  { id: 'night_stalker', name: 'Night Stalker', file: 'night_stalker', cooldowns: [140, 135, 130] },
  { id: 'nyx_assassin', name: 'Nyx Assassin', file: 'nyx_assassin', cooldowns: [80, 70, 60], extra: true },
  { id: 'omniknight', name: 'Omniknight', file: 'omniknight', cooldowns: [100, 90, 80] },
  { id: 'oracle', name: 'Oracle', file: 'oracle', cooldowns: [110, 85, 60] },
  { id: 'outworld_destroyer', name: 'Outworld Destroyer', file: 'obsidian_destroyer', cooldowns: [140, 130, 120] },
  { id: 'pangolier', name: 'Pangolier', file: 'pangolier', cooldowns: [100, 90, 80] },
  { id: 'phoenix', name: 'Phoenix', file: 'phoenix', cooldowns: [120, 120, 120] },
  { id: 'primal_beast', name: 'Primal Beast', file: 'primal_beast', cooldowns: [45, 40, 35], extra: true },
  { id: 'puck', name: 'Puck', file: 'puck', cooldowns: [80, 75, 70] },
  { id: 'pudge', name: 'Pudge', file: 'pudge', cooldowns: [30, 25, 20], extra: true },
  { id: 'pugna', name: 'Pugna', file: 'pugna', cooldowns: [7, 7, 7] },
  { id: 'queen_of_pain', name: 'Queen of Pain', file: 'queenofpain', cooldowns: [105, 90, 75] },
  { id: 'razor', name: 'Razor', file: 'razor', cooldowns: [80, 70, 60] },
  { id: 'ringmaster', name: 'Ringmaster', file: 'ringmaster', cooldowns: [90, 80, 70] },
  { id: 'rubick', name: 'Rubick', file: 'rubick', cooldowns: [16, 10, 4], extra: true },
  { id: 'sand_king', name: 'Sand King', file: 'sand_king', cooldowns: [120, 110, 100] },
  { id: 'shadow_demon', name: 'Shadow Demon', file: 'shadow_demon', cooldowns: [70, 65, 60] },
  { id: 'shadow_fiend', name: 'Shadow Fiend', file: 'nevermore', cooldowns: [120, 110, 100] },
  { id: 'shadow_shaman', name: 'Shadow Shaman', file: 'shadow_shaman', cooldowns: [110, 110, 110] },
  { id: 'silencer', name: 'Silencer', file: 'silencer', cooldowns: [120, 120, 120] },
  { id: 'skywrath_mage', name: 'Skywrath Mage', file: 'skywrath_mage', cooldowns: [55, 35, 15], extra: true },
  { id: 'slardar', name: 'Slardar', file: 'slardar', cooldowns: [5, 5, 5], extra: true },
  { id: 'slark', name: 'Slark', file: 'slark', cooldowns: [50, 40, 30], extra: true },
  { id: 'snapfire', name: 'Snapfire', file: 'snapfire', cooldowns: [120, 110, 100] },
  { id: 'sniper', name: 'Sniper', file: 'sniper', cooldowns: [20, 15, 10], extra: true },
  { id: 'spectre', name: 'Spectre', file: 'spectre', cooldowns: [160, 150, 140] },
  { id: 'spirit_breaker', name: 'Spirit Breaker', file: 'spirit_breaker', cooldowns: [75, 55, 35], extra: true },
  { id: 'sven', name: 'Sven', file: 'sven', cooldowns: [110, 105, 100] },
  { id: 'templar_assassin', name: 'Templar Assassin', file: 'templar_assassin', cooldowns: [11, 8, 5], extra: true },
  { id: 'terrorblade', name: 'Terrorblade', file: 'terrorblade', cooldowns: [110, 75, 40] },
  { id: 'tidehunter', name: 'Tidehunter', file: 'tidehunter', cooldowns: [150, 145, 140] },
  { id: 'timbersaw', name: 'Timbersaw', file: 'shredder', cooldowns: [8, 8, 8] },
  { id: 'tinker', name: 'Tinker', file: 'tinker', cooldowns: [5.5, 5, 4.5] },
  { id: 'treant_protector', name: 'Treant Protector', file: 'treant', cooldowns: [110, 100, 90] },
  { id: 'troll_warlord', name: 'Troll Warlord', file: 'troll_warlord', cooldowns: [90, 80, 70] },
  { id: 'tusk', name: 'Tusk', file: 'tusk', cooldowns: [16, 13, 10], extra: true },
  { id: 'underlord', name: 'Underlord', file: 'abyssal_underlord', cooldowns: [115, 105, 95] },
  { id: 'undying', name: 'Undying', file: 'undying', cooldowns: [140, 140, 140] },
  { id: 'ursa', name: 'Ursa', file: 'ursa', cooldowns: [60, 45, 30], extra: true },
  { id: 'vengeful_spirit', name: 'Vengeful Spirit', file: 'vengefulspirit', cooldowns: [46, 38, 30], extra: true },
  { id: 'venomancer', name: 'Venomancer', file: 'venomancer', cooldowns: [100, 90, 80] },
  { id: 'viper', name: 'Viper', file: 'viper', cooldowns: [50, 40, 30], extra: true },
  { id: 'visage', name: 'Visage', file: 'visage', cooldowns: [120, 110, 100] },
  { id: 'warlock', name: 'Warlock', file: 'warlock', cooldowns: [165, 165, 165] },
  { id: 'weaver', name: 'Weaver', file: 'weaver', cooldowns: [70, 55, 40], extra: true },
  { id: 'windranger', name: 'Windranger', file: 'windrunner', cooldowns: [50, 40, 30], extra: true },
  { id: 'winter_wyvern', name: 'Winter Wyvern', file: 'winter_wyvern', cooldowns: [100, 90, 80] },
  { id: 'witch_doctor', name: 'Witch Doctor', file: 'witch_doctor', cooldowns: [100, 90, 80] },
  { id: 'wraith_king', name: 'Wraith King', file: 'skeleton_king', cooldowns: [180, 150, 120] },
  { id: 'zeus', name: 'Zeus', file: 'zuus', cooldowns: [130, 130, 130] },
];

export const HEROES = HERO_LIST.map((hero) => ({ hasScepter: false, ...hero, image: getPortrait(hero.file) }));

// Small marker images next to the L1/L2/L3 buttons. Replace with the real icons.
export const AGHANIMS_IMAGE = ASSETS.shrineOfWisdom;
export const OCTARINE_IMAGE = ASSETS.healingLotus;

export const MAX_HEROES = 5;

// Cooldown (seconds) used for the countdown. `items` = { agh: boolean, octarine: boolean }.
// Write the real Aghanim's / Octarine formulas here.
export const getHeroCooldown = (hero, levelIndex, items) => {
  const base = hero.cooldowns?.[levelIndex] ?? 0;
  // TODO: apply items.agh and items.octarine here.
  return base;
};
