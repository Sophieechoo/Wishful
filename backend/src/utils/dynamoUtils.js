/**
 * @fileoverview DynamoDB utilities for AWS deployment
 */

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, ScanCommand, UpdateCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "us-west-2" });
const docClient = DynamoDBDocumentClient.from(client);

/**
 * Gets all items from a DynamoDB table
 * @param {string} tableName - Name of the table
 * @returns {Array} Array of items
 */
export const getAllItems = async (tableName) => {
  try {
    const command = new ScanCommand({ TableName: tableName });
    const response = await docClient.send(command);
    return response.Items || [];
  } catch (error) {
    console.error(`Error getting items from ${tableName}:`, error);
    return [];
  }
};

/**
 * Gets a single item by ID
 * @param {string} tableName - Name of the table
 * @param {string} keyName - Primary key name
 * @param {string} keyValue - Primary key value
 * @returns {Object|null} Item or null if not found
 */
export const getItem = async (tableName, keyName, keyValue) => {
  try {
    const command = new GetCommand({
      TableName: tableName,
      Key: { [keyName]: keyValue }
    });
    const response = await docClient.send(command);
    return response.Item || null;
  } catch (error) {
    console.error(`Error getting item from ${tableName}:`, error);
    return null;
  }
};

/**
 * Puts an item into DynamoDB table
 * @param {string} tableName - Name of the table
 * @param {Object} item - Item to put
 * @returns {boolean} Success status
 */
export const putItem = async (tableName, item) => {
  try {
    const command = new PutCommand({
      TableName: tableName,
      Item: item
    });
    await docClient.send(command);
    return true;
  } catch (error) {
    console.error(`Error putting item to ${tableName}:`, error);
    return false;
  }
};

/**
 * Queries items by GSI
 * @param {string} tableName - Name of the table
 * @param {string} indexName - GSI name
 * @param {string} keyName - Key name to query
 * @param {string} keyValue - Key value to query
 * @returns {Array} Array of matching items
 */
export const queryByIndex = async (tableName, indexName, keyName, keyValue) => {
  try {
    const command = new QueryCommand({
      TableName: tableName,
      IndexName: indexName,
      KeyConditionExpression: `${keyName} = :keyValue`,
      ExpressionAttributeValues: {
        ':keyValue': keyValue
      }
    });
    const response = await docClient.send(command);
    return response.Items || [];
  } catch (error) {
    console.error(`Error querying items from ${tableName}:`, error);
    return [];
  }
};