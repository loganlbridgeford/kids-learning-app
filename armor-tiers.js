export const ARMOR_TIERS = {
  1: { blockWindowSec: 0.55, blockStrength: 4 }
};

export const ACTIVE_ARMOR_TIER = 1;

export function armorTier(tier = ACTIVE_ARMOR_TIER) {
  return ARMOR_TIERS[tier];
}
