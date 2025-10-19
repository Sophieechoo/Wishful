/**
 * @fileoverview Stripe webhook handler for secure payment verification
 */

import { getData, saveData } from "../utils/dbUtils.js";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

/**
 * Handles Stripe webhook events for payment verification
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
export const handleStripeWebhook = (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    
    /**
     * Extract child_id from session metadata or product name
     */
    const childId = session.metadata?.child_id || 
                   session.display_items?.[0]?.custom?.description?.match(/for (\w+)/)?.[1];
    
    if (childId) {
      const users = getData("users");
      const child = users.find(u => u.user_id === childId);
      
      if (child) {
        /** Convert amount from cents to dollars */
        const amount = session.amount_total / 100;
        child.balance = (child.balance || 0) + amount;
        saveData("users", users);
        
        console.log(`✅ Payment verified: ${amount} coins added to ${childId}`);
      }
    }
  }

  res.json({ received: true });
};