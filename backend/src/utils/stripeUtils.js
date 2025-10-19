/**
 * @fileoverview Stripe payment utilities
 */

import Stripe from 'stripe';
import { v4 as uuidv4 } from 'uuid';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/**
 * Creates a Stripe checkout session for chore payment
 * @param {number} amount - Amount in dollars
 * @param {string} childId - Child user ID
 * @param {string} choreId - Chore ID
 * @returns {string} Checkout session URL
 */
export const createCheckoutSession = async (amount, childId, choreId) => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Chore Payment',
              description: `Payment for completed chore`,
            },
            unit_amount: Math.round(amount * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:3002'}/?page=payment&session_id={CHECKOUT_SESSION_ID}&chore_id=${choreId}`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:3002'}/?page=parent`,
      metadata: {
        chore_id: choreId,
        child_id: childId,
        amount: amount.toString(),
      },
    });

    return session.url;
  } catch (error) {
    console.error('Stripe session creation error:', error);
    throw new Error('Failed to create payment session');
  }
};

/**
 * Verifies a Stripe payment session
 * @param {string} sessionId - Stripe session ID
 * @returns {object} Session data
 */
export const verifyPaymentSession = async (sessionId) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return {
      success: session.payment_status === 'paid',
      metadata: session.metadata,
      amount: session.amount_total / 100, // Convert from cents
    };
  } catch (error) {
    console.error('Stripe session verification error:', error);
    throw new Error('Failed to verify payment');
  }
};