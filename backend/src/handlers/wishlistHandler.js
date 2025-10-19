/**
 * @fileoverview Wishlist management handlers for AWS Lambda
 */

import { getItem, putItem, queryByIndex } from "../utils/dynamoUtils.js";
import { v4 as uuidv4 } from "uuid";

const TABLES = {
  USERS: process.env.USERS_TABLE,
  WISHLIST: process.env.WISHLIST_TABLE
};

/**
 * Adds item to wishlist
 */
export const addWishlistItem = async (event, context) => {
  try {
    const { child_id, name, cost_coins } = JSON.parse(event.body);

    if (!child_id || !name || !cost_coins) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing required fields" })
      };
    }

    const newItem = {
      item_id: uuidv4(),
      child_id,
      name,
      cost_coins,
      status: "unredeemed",
      created_at: new Date().toISOString()
    };

    await putItem(TABLES.WISHLIST, newItem);

    return {
      statusCode: 200,
      body: JSON.stringify({ message: "Item added to wishlist!", item: newItem })
    };
  } catch (error) {
    console.error('Add wishlist item error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to add wishlist item" })
    };
  }
};

/**
 * Gets wishlist for a child - updated for DynamoDB
 */
export const getWishlist = async (event, context) => {
  try {
    const { child_id } = event.queryStringParameters || {};

    if (!child_id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "child_id is required" })
      };
    }

    const wishlist = await queryByIndex(TABLES.WISHLIST, 'child-index', 'child_id', child_id) || [];

    return {
      statusCode: 200,
      body: JSON.stringify(wishlist)
    };
  } catch (error) {
    console.error('Get wishlist error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to get wishlist" })
    };
  }
};

/**
 * Redeems a wishlist item
 */
export const redeemItem = async (event, context) => {
  try {
    const { child_id, item_id } = JSON.parse(event.body);

    if (!child_id || !item_id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Missing required fields" })
      };
    }

    const [item, child] = await Promise.all([
      getItem(TABLES.WISHLIST, 'item_id', item_id),
      getItem(TABLES.USERS, 'user_id', child_id)
    ]);

    if (!item) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: "Item not found" })
      };
    }

    if (!child || child.balance < item.cost_coins) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Not enough coins" })
      };
    }

    if (item.status === "redeemed") {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Item already redeemed" })
      };
    }

    child.balance -= item.cost_coins;
    item.status = "redeemed";
    item.redeemed_at = new Date().toISOString();

    await Promise.all([
      putItem(TABLES.USERS, child),
      putItem(TABLES.WISHLIST, item)
    ]);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `Item '${item.name}' redeemed successfully!`,
        remaining_balance: child.balance
      })
    };
  } catch (error) {
    console.error('Redeem item error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to redeem item" })
    };
  }
};