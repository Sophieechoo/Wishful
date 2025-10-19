/**
 * @fileoverview Transaction model definition for payment tracking
 */

/**
 * Transaction data structure
 * @typedef {Object} Transaction
 * @property {string} transaction_id - Unique identifier for the transaction
 * @property {string} parent_id - ID of the parent making the payment
 * @property {string} child_id - ID of the child receiving the payment
 * @property {number} amount - Amount transferred in coins
 * @property {string} status - Transaction status (pending, completed, failed)
 * @property {string} payment_method - Method used for payment (stripe, visa)
 * @property {string} timestamp - ISO timestamp when transaction occurred
 */