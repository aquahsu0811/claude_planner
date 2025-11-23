/**
 * Get Notion database schema/properties
 *
 * This script reads configuration from ~/.claude/config/notion.json
 * and retrieves the database schema to help users configure field names.
 *
 * Usage: node get_notion_schema.js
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

const { notionToken, databaseId } = config;

// Validate required fields
if (!notionToken || !databaseId) {
  console.error('Error: Missing required configuration');
  console.error('Required: notionToken, databaseId');
  process.exit(1);
}

const options = {
  hostname: 'api.notion.com',
  port: 443,
  path: `/v1/databases/${databaseId}`,
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${notionToken}`,
    'Notion-Version': '2022-06-28'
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
      console.log('='.repeat(50));
      console.log('Notion Database Properties');
      console.log('='.repeat(50));
      console.log('');
      console.log('Use these property names in your ~/.claude/config/notion.json');
      console.log('');

      for (const [name, prop] of Object.entries(response.properties)) {
        console.log(`  "${name}" (${prop.type})`);
      }

      console.log('');
      console.log('='.repeat(50));
      console.log('');
      console.log('Raw properties (for debugging):');
      console.log(JSON.stringify(response.properties, null, 2));
    } else if (res.statusCode === 401) {
      console.error('Error: Unauthorized - Invalid Notion token');
      console.error('Please check your notionToken in ~/.claude/config/notion.json');
      process.exit(1);
    } else if (res.statusCode === 404) {
      console.error('Error: Database not found');
      console.error('Please check your databaseId in ~/.claude/config/notion.json');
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

req.end();
