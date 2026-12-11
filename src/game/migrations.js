// One-time migrations from the pre-RPG economy (coins, gems, loot boxes).
// Each migration is recorded in `state.migrations` under a versioned key so it
// runs at most once, no matter how often the app loads.

const nonNegativeInt = (value) => (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);

export const LEGACY_CURRENCY_MIGRATION = 'legacyCurrencyToGold.v1';
export const DEFAULT_LEGACY_GEM_RATE = 10;

/**
 * Converts legacy coins to Gold 1:1. Gems are retired and converted at the
 * coin price the user paid for them (`gemRate` coins per gem).
 * `legacy` is { coins, gems, gemRate } read from the old user profile.
 */
export function migrateLegacyCurrency(state, legacy, { now = new Date() } = {}) {
  if (state.migrations?.[LEGACY_CURRENCY_MIGRATION]) return { state, migrated: false };

  const coins = nonNegativeInt(legacy?.coins);
  const gems = nonNegativeInt(legacy?.gems);
  const gemRate = nonNegativeInt(legacy?.gemRate) || DEFAULT_LEGACY_GEM_RATE;
  const gold = coins + gems * gemRate;

  const record = { appliedAt: now.toISOString(), coins, gems, gemRate, gold };
  const next = { ...state, migrations: { ...state.migrations, [LEGACY_CURRENCY_MIGRATION]: record } };
  if (state.character) {
    next.character = { ...state.character, gold: state.character.gold + gold };
  } else {
    next.pendingGold = (state.pendingGold || 0) + gold;
  }
  return { state: next, migrated: true, gold };
}

/**
 * Prices every shop item in Gold and retires loot boxes. Items priced in gems
 * are converted at `gemRate`. Already-migrated items are left unchanged, so
 * running this repeatedly is safe.
 */
export function migrateShopItems(items, gemRate = DEFAULT_LEGACY_GEM_RATE) {
  const rate = nonNegativeInt(gemRate) || DEFAULT_LEGACY_GEM_RATE;
  const kept = [];
  const retiredLootBoxes = [];
  for (const item of Array.isArray(items) ? items : []) {
    if (!item || typeof item !== 'object') continue;
    if (item.type === 'lootbox') {
      retiredLootBoxes.push(item);
      continue;
    }
    if (item.currency === 'gold') {
      kept.push(item);
      continue;
    }
    const price = nonNegativeInt(Number(item.price));
    kept.push({
      ...item,
      type: 'normal',
      currency: 'gold',
      price: item.currency === 'gems' ? price * rate : price,
    });
  }
  return { items: kept, retiredLootBoxes };
}
