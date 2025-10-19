/**
 * @fileoverview Stripe utilities for payment processing
 */

import Stripe from "stripe";
import dotenv from "dotenv";

dotenv.config();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_dummy_key_for_local_dev");

/**
 * Creates a Stripe checkout session
 * @param {number} amount - Amount in dollars
 * @param {string} child_id - Child ID
 * @returns {string} Checkout session URL
 */
export const createCheckoutSession = async (amount, child_id) => {
  try {
    if (!amount || !child_id) {
      throw new Error("Amount and child_id are required");
    }

    // Return mock URL if no real Stripe key
    if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === "sk_test_dummy_key_for_local_dev") {
      return "https://checkout.stripe.com/mock-session-url";
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name: `Wishful Reward for ${child_id}` },
            unit_amount: amount * 100,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      metadata: {
        child_id: child_id,
        reward_amount: amount.toString()
      },
      success_url: process.env.SUCCESS_URL || "https://example.com/success",
      cancel_url: process.env.CANCEL_URL || "https://example.com/cancel",
    });

    return session.url;
  } catch (error) {
    console.error("Stripe checkout session creation failed:", error);
    throw new Error("Failed to create payment session");
  }
};