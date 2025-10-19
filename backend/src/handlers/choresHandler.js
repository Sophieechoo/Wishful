/**
 * @fileoverview Chore management handlers for AWS Lambda
 */

import { getAllItems, getItem, putItem, queryByIndex } from "../utils/dynamoUtils.js";
import { v4 as uuidv4 } from "uuid";
import { createCheckoutSession } from "../utils/stripeUtils.js";

const TABLES = {
  USERS: process.env.USERS_TABLE || 'dev-wishful-users',
  CHORES: process.env.CHORES_TABLE || 'dev-wishful-chores'
};

/**
 * Gets chores for a user (parent sees all, child sees only theirs)
 */
export const getChores = async (event, context) => {
  try {
    const { user_id } = event.queryStringParameters || {};
    
    if (!user_id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "user_id is required" })
      };
    }

    const user = await getItem(TABLES.USERS, 'user_id', user_id);
    if (!user) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: "User not found" })
      };
    }

    let chores;
    if (user.role === "parent") {
      chores = await queryByIndex(TABLES.CHORES, 'parent-index', 'parent_id', user_id);
    } else {
      chores = await queryByIndex(TABLES.CHORES, 'child-index', 'child_id', user_id);
    }

    return {
      statusCode: 200,
      body: JSON.stringify(chores)
    };
  } catch (error) {
    console.error('Get chores error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to get chores" })
    };
  }
};

/**
 * Creates a new chore
 */
export const createChore = async (event, context) => {
  try {
    const { parent_id, child_id, title, reward_coins } = JSON.parse(event.body);
    
    if (!parent_id || !child_id || !title || !reward_coins) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing required fields" })
      };
    }

    const newChore = {
      chore_id: uuidv4(),
      parent_id,
      child_id,
      title,
      reward_coins,
      status: "pending",
      created_at: new Date().toISOString()
    };

    await putItem(TABLES.CHORES, newChore);

    return {
      statusCode: 200,
      body: JSON.stringify({ message: "Chore created!", chore: newChore })
    };
  } catch (error) {
    console.error('Create chore error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to create chore" })
    };
  }
};

/**
 * Approves a chore and creates Stripe payment
 */
export const approveChore = async (event, context) => {
  try {
    const { chore_id, parent_id } = JSON.parse(event.body);
    
    if (!chore_id || !parent_id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing required fields" })
      };
    }

    const chore = await getItem(TABLES.CHORES, 'chore_id', chore_id);
    if (!chore) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: "Chore not found" })
      };
    }

    if (chore.parent_id !== parent_id) {
      return {
        statusCode: 403,
        body: JSON.stringify({ error: "Not authorized" })
      };
    }

    if (chore.status !== "completed") {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Chore must be completed first" })
      };
    }

    const paymentUrl = await createCheckoutSession(chore.reward_coins, chore.child_id);

    chore.status = "approved";
    chore.approved_at = new Date().toISOString();
    await putItem(TABLES.CHORES, chore);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Chore approved — complete payment via Stripe",
        payment_url: paymentUrl
      })
    };
  } catch (error) {
    console.error('Approve chore error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to approve chore" })
    };
  }
};

/**
 * Completes a chore
 */
export const completeChore = async (event, context) => {
  try {
    const { chore_id, child_id } = JSON.parse(event.body);

    if (!chore_id || !child_id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing required fields" })
      };
    }

    const chore = await getItem(TABLES.CHORES, 'chore_id', chore_id);
    if (!chore) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: "Chore not found" })
      };
    }

    if (chore.child_id !== child_id) {
      return {
        statusCode: 403,
        body: JSON.stringify({ error: "Not your chore" })
      };
    }

    chore.status = "completed";
    chore.completed_at = new Date().toISOString();
    await putItem(TABLES.CHORES, chore);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Chore completed successfully!",
        chore
      })
    };
  } catch (error) {
    console.error('Complete chore error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to complete chore" })
    };
  }
};