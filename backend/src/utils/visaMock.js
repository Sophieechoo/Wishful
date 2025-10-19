/**
 * @fileoverview Mock implementation of Visa sandbox API for payment simulation
 */

import { randomUUID } from 'crypto';

/**
 * Simulates a Visa payment transaction between parent and child
 * @param {string} parent_id - ID of the parent making the payment
 * @param {string} child_id - ID of the child receiving the payment
 * @param {number} amount - Amount to transfer in coins
 * @returns {Object} Mock transaction response with ID, status, amount, and timestamp
 */
export const simulateVisaPayment = (parent_id, child_id, amount) => {
    if (!parent_id || typeof parent_id !== 'string') {
      throw new Error('parent_id must be a non-empty string');
    }
    if (!child_id || typeof child_id !== 'string') {
      throw new Error('child_id must be a non-empty string');
    }
    if (!amount || typeof amount !== 'number' || amount <= 0) {
      throw new Error('amount must be a positive number');
    }

    console.log(`💳 Simulating Visa payment: ${parent_id} → ${child_id} for ${amount} coins`);
    
    return {
      transaction_id: `txn_${randomUUID()}`,
      status: "success",
      amount,
      timestamp: new Date().toISOString()
    };
  };
  