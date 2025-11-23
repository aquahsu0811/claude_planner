/**
 * Fetch today's unfinished tasks from Notion
 *
 * This script reads configuration from ~/.claude/config/notion.json
 * and queries the Notion API for today's incomplete tasks.
 *
 * Usage: node fetch_notion_tasks.js
 */

const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Load configuration from ~/.claude/config/notion.json
const configPath = path.join(os.homedir(), '.claude', 'config', 'notion.json');

let config;
try {
  const configContent = fs.readFileSync(configPath, 'utf8');
  config = JSON.parse(configContent);
} catch (error) {
  console.error('Error: Cannot read configuration file');
  console.error(`Expected config at: ${configPath}`);
  console.error('');
  console.error('Please create the config file with the following structure:');
  console.error(JSON.stringify({
    notionToken: "secret_your_token_here",
    databaseId: "your-database-id",
    fields: {
      finished: "finished",
      name: "Content name",
      status: "Status",
      date: "date",
      contentType: "Content type"
    }
  }, null, 2));
  process.exit(1);
}

const { notionToken, databaseId, fields } = config;

// Validate required fields
if (!notionToken || !databaseId || !fields) {
  console.error('Error: Missing required configuration');
  console.error('Required: notionToken, databaseId, fields');
  process.exit(1);
}

// Get today's date in YYYY-MM-DD format
const today = new Date().toISOString().split('T')[0];

const postData = JSON.stringify({
  filter: {
    and: [
      {
        property: fields.date,
        date: { equals: today }
      },
      {
        property: fields.finished,
        checkbox: { equals: false }
      }
    ]
  }
});

const options = {
  hostname: 'api.notion.com',
  port: 443,
  path: `/v1/databases/${databaseId}/query`,
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${notionToken}`,
    'Notion-Version': '2022-06-28',
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = https.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    if (res.statusCode === 200) {
      const response = JSON.parse(data);
      console.log(JSON.stringify(response, null, 2));
    } else if (res.statusCode === 401) {
      console.error('Error: Unauthorized - Invalid Notion token');
      console.error('Please check your notionToken in ~/.claude/config/notion.json');
      console.error('Get a token at: https://www.notion.so/my-integrations');
      process.exit(1);
    } else if (res.statusCode === 404) {
      console.error('Error: Database not found');
      console.error('Please check your databaseId in ~/.claude/config/notion.json');
      console.error('Make sure the database is shared with your integration');
      process.exit(1);
    } else {
      console.error(`Error: ${res.statusCode}`);
      console.error(data);
      process.exit(1);
    }
  });
});

req.on('error', (error) => {
  console.error('Request failed:', error.message);
  process.exit(1);
});

req.write(postData);
req.end();
