/**
 * @fileoverview Wishlist item model definition for reward tracking
 */

/**
 * Wishlist item data structure
 * @typedef {Object} WishlistItem
 * @property {string} item_id - Unique identifier for the wishlist item
 * @property {string} child_id - ID of the child who owns this item
 * @property {string} name - Name/description of the desired item
 * @property {number} cost_coins - Cost in coins to redeem this item
 * @property {string} status - Current status (unredeemed, redeemed)
 */