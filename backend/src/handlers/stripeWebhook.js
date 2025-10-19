/**
 * @fileoverview Stripe webhook handler for payment completion
 */

import Stripe from 'stripe';
import { v4 as uuidv4 } from 'uuid';
import { getAllItems, getItem, putItem } from '../utils/dynamoUtils.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const TABLES = {
  USERS: 'dev-wishful-users',
  CHORES: 'dev-wishful-chores',
  TRANSACTIONS: 'dev-wishful-transactions'
};

/**
 * Handles Stripe webhook events
 */
export const handleStripeWebhook = async (event, context) => {
  try {
    const sig = event.headers['stripe-signature'];
    let stripeEvent;

    try {
      stripeEvent = stripe.webhooks.constructEvent(
        event.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error('Webhook signature verification failed:', err.message);
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Invalid signature' })
      };
    }

    if (stripeEvent.type === 'checkout.session.completed') {
      const session = stripeEvent.data.object;
      const { chore_id, child_id, amount } = session.metadata;

      // Update chore status
      const chore = await getItem(TABLES.CHORES, 'chore_id', chore_id);
      if (chore) {
        chore.status = 'approved';
        chore.approved_at = new Date().toISOString();
        await putItem(TABLES.CHORES, chore);
      }

      // Update balances
      const child = await getItem(TABLES.USERS, 'user_id', child_id);
      const parent = await getItem(TABLES.USERS, 'user_id', chore.parent_id);

      if (child) {
        child.balance = (child.balance || 0) + parseFloat(amount);
        await putItem(TABLES.USERS, child);
      }

      if (parent) {
        parent.balance = (parent.balance || 127) - parseFloat(amount);
        await putItem(TABLES.USERS, parent);
      }

      // Log transaction
      const transaction = {
        transaction_id: uuidv4(),
        chore_id: chore_id,
        parent_id: chore.parent_id,
        child_id: child_id,
        amount: parseFloat(amount),
        type: 'chore_payment',
        status: 'completed',
        stripe_session_id: session.id,
        created_at: new Date().toISOString()
      };
      await putItem(TABLES.TRANSACTIONS, transaction);

      console.log('✅ Payment processed successfully');
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ received: true })
    };
  } catch (error) {
    console.error('Webhook processing error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Webhook processing failed' })
    };
  }
};