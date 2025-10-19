#!/bin/bash

echo "🚀 Deploying Wishful Backend to AWS..."

# Install AWS dependencies
echo "📦 Installing AWS dependencies..."
npm install @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb stripe uuid

# Build with SAM
echo "🏗️ Building with SAM..."
sam build

# Deploy to AWS
echo "🚀 Deploying to AWS..."
sam deploy \
  --guided \
  --stack-name wishful-backend-dev \
  --capabilities CAPABILITY_IAM \
  --region us-west-2

echo "✅ Deployment complete!"
echo "💡 Your API URL is shown above"
echo "🔗 Test with: curl https://YOUR_API_URL/chores?user_id=test"