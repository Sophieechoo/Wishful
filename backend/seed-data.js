/**
 * @fileoverview Script to seed DynamoDB with initial data
 */

import { putItem } from './src/utils/dynamoUtils.js';

const TABLES = {
  USERS: 'dev-wishful-users',
  CHORES: 'dev-wishful-chores',
  WISHLIST: 'dev-wishful-wishlist'
};

/**
 * Seeds initial data into DynamoDB
 */
async function seedData() {
  console.log('🌱 Seeding DynamoDB with initial data...');

  // Seed users
  const users = [
    {
      user_id: 'parent_001',
      name: 'Mom',
      role: 'parent',
      balance: 0
    },
    {
      user_id: 'child_001',
      name: 'Sophie',
      role: 'child',
      balance: 20
    }
  ];

  for (const user of users) {
    await putItem(TABLES.USERS, user);
    console.log(`✅ Added user: ${user.name}`);
  }

  // Seed chores
  const chores = [
    {
      chore_id: '98c2ae74-0d86-445a-b9b6-a13c72c9ec43',
      parent_id: 'parent_001',
      child_id: 'child_001',
      title: 'Clean room',
      reward_coins: 50,
      status: 'pending',
      created_at: new Date().toISOString()
    }
  ];

  for (const chore of chores) {
    await putItem(TABLES.CHORES, chore);
    console.log(`✅ Added chore: ${chore.title}`);
  }

  // Seed wishlist
  const wishlistItems = [
    {
      item_id: 'ff8898f2-66be-4235-85b1-f5a9a6f41c09',
      child_id: 'child_001',
      name: 'Robux Gift Card',
      cost_coins: 30,
      status: 'unredeemed',
      created_at: new Date().toISOString()
    }
  ];

  for (const item of wishlistItems) {
    await putItem(TABLES.WISHLIST, item);
    console.log(`✅ Added wishlist item: ${item.name}`);
  }

  console.log('🎉 Data seeding complete!');
}

seedData().catch(console.error);