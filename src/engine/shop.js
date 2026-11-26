// G4 Protein shop: spend coins (never Sweat, never money) on avatar outfits and town decorations. Cosmetic only.
// Owned: db.game.owned (outfit keys), db.decor (decoration kinds, also from weekly chests), db.game.decor (placed ones).
export const OUTFITS = {
  shirt: [['lime', 0, 0x8fd14f], ['orange', 60, 0xff8a3d], ['sky', 60, 0x5bb8f0], ['pink', 80, 0xf28cb1], ['black', 80, 0x2b2e33]],
  shorts: [['green', 0, 0x0f5c45], ['navy', 50, 0x24365c], ['gray', 50, 0x6b7280]],
  band: [['none', 0, null], ['lime', 40, 0xa6e07a], ['red', 40, 0xe0563a], ['gold', 120, 0xf2c14e]],
};
export const DECOR_SHOP = { flowers: 40, bench: 60, lamp: 60, flag: 80, fountain: 120, statue: 150 };
export const SHOP_ID = 'shop';

export const outfitColor = (slot, name) => (OUTFITS[slot].find(([n]) => n === name) || OUTFITS[slot][0])[2];
export const owns = (game, slot, name) => OUTFITS[slot].find(([n]) => n === name)?.[1] === 0 || (game.owned || []).includes(`${slot}:${name}`);

// Why it can't be bought now, or null.
export function whyNotBuy(game, coins, price, { shopBuilt }) {
  if (!shopBuilt) return 'Build the Protein shop first (it unlocks at level 4).';
  if (coins < price) return `Needs ${price} coins, you have ${coins}. Check in, rest honestly and finish quests to earn more.`;
  return null;
}
export const spendCoins = (game, price) => ({ ...game, spent: { ...game.spent, coins: (game.spent.coins || 0) + price } });

// Decorations not placed yet: owned kinds minus placed ones.
export function unplaced(owned = [], placed = []) {
  const left = [...owned];
  for (const p of placed) { const i = left.indexOf(p.kind); if (i >= 0) left.splice(i, 1); }
  return left;
}
