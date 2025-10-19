/**
 * @fileoverview User management handlers for AWS Lambda
 */

import { getItem } from "../utils/dynamoUtils.js";

const TABLES = {
  USERS: process.env.USERS_TABLE || 'dev-wishful-users'
};

/**
 * Gets user balance
 */
export const getUserBalance = async (event, context) => {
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

    return {
      statusCode: 200,
      body: JSON.stringify({
        user_id: user.user_id,
        name: user.name,
        balance: user.balance || 0
      })
    };
  } catch (error) {
    console.error('Get user balance error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Failed to get user balance" })
    };
  }
};