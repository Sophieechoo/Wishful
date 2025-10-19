/**
 * @fileoverview Chore model definition for task management
 */

/**
 * Chore data structure
 * @typedef {Object} Chore
 * @property {string} chore_id - Unique identifier for the chore
 * @property {string} parent_id - ID of the parent who created the chore
 * @property {string} child_id - ID of the child assigned to the chore
 * @property {string} title - Description of the chore task
 * @property {number} reward_coins - Coin reward for completing the chore
 * @property {string} status - Current status (pending, completed, approved)
 * @property {string} created_at - ISO timestamp when chore was created
 * @property {string} completed_at - ISO timestamp when chore was completed
 * @property {string} approved_at - ISO timestamp when chore was approved
 */