# Claude Planner

A comprehensive daily productivity system for Claude Code that integrates with Notion for task management, reflection, and knowledge journaling.

## Features

- `/daily-plan` - Morning planning assistant that fetches tasks from Notion and provides execution recommendations
- `/daily-review` - Evening reflection with 7 structured questions, generates insights and saves to Notion
- `/weekly-summary` - Weekly retrospective analyzing 7 days of tasks and reflections
- `/monthly-summary` - Monthly review with long-term pattern analysis and goal setting

## Installation

### Option 1: Plugin Marketplace (Recommended)

```bash
/plugin marketplace add aquahsu/claude-planner
```

### Option 2: Manual Installation

1. Clone this repository
2. Copy contents to your project's `.claude/` directory:
   ```bash
   cp -r commands/ ~/.claude/commands/
   cp -r agents/ ~/.claude/agents/
   cp -r scripts/ ~/.claude/scripts/
   ```

## Setup

### Step 1: Create Notion Integration

1. Go to [Notion Integrations](https://www.notion.so/my-integrations)
2. Click "+ New integration"
3. Name it (e.g., "Claude Planner")
4. Select your workspace
5. Copy the "Internal Integration Token" (starts with `secret_`)

### Step 2: Get Your Database ID

1. Open your Notion database in browser
2. Copy the URL
3. Extract the database ID:
   ```
   https://www.notion.so/{workspace}/{DATABASE_ID}?v=...
                                      ^^^^^^^^^^^
   ```

### Step 3: Share Database with Integration

1. Open your Notion database
2. Click "..." (top right) > "Connections"
3. Search for your integration name
4. Click "Invite"

### Step 4: Create Configuration File

Create `~/.claude/config/notion.json`:

```json
{
  "notionToken": "secret_your_integration_token_here",
  "databaseId": "your-database-id-here",
  "fields": {
    "finished": "finished",
    "name": "Content name",
    "status": "Status",
    "date": "date",
    "contentType": "Content type"
  }
}
```

**Important**: Adjust `fields` to match your Notion database property names.

### Step 5: Verify Setup

Run the schema helper to see your database properties:

```bash
node ~/.claude/scripts/get_notion_schema.js
```

## Database Requirements

Your Notion database should have these properties:

| Property | Type | Description |
|----------|------|-------------|
| `finished` | Checkbox | Task completion status |
| `Content name` | Title | Task name |
| `date` | Date | Task date |
| `Content type` | Select | Category (e.g., Work, Learning, Personal) |
| `Status` | Select/Status | Optional task status |

### Recommended Content Types

- Work
- Learning
- Personal
- Health
- (Auto-created by agents:)
- Review (Daily reflection)
- Weekly Summary
- Monthly Summary

## Usage

### Morning Planning

```
/daily-plan
```

The agent will:
1. Fetch today's tasks from Notion
2. Ask about your energy level and available time
3. Provide prioritized execution recommendations
4. Help create new tasks if none exist

### Evening Reflection

```
/daily-review
```

The agent will:
1. Show today's completion statistics
2. Guide you through 7 reflection questions
3. Generate insights and improvement suggestions
4. Save the reflection to Notion

### Weekly Review

```
/weekly-summary
```

Run at the end of each week to:
- Analyze 7 days of task data
- Identify productivity patterns
- Reflect on achievements and challenges
- Create a weekly report in Notion

### Monthly Review

```
/monthly-summary
```

Run at the end of each month to:
- Analyze 30 days of all records
- Track long-term growth trajectory
- Set goals for the next month
- Create a comprehensive monthly report

## Recommended Daily Workflow

| Time | Action |
|------|--------|
| Morning | Run `/daily-plan` |
| Throughout day | Mark tasks complete in Notion |
| Evening | Run `/daily-review` |
| Sunday | Run `/weekly-summary` |
| Last day of month | Run `/monthly-summary` |

## Troubleshooting

### "Configuration not found"

- Ensure `~/.claude/config/notion.json` exists
- Check JSON syntax is valid

### "Unauthorized" / Invalid token

- Verify your Notion token is correct
- Token should start with `secret_`
- Regenerate token if needed

### "Database not found"

- Check your database ID is correct
- Ensure database is shared with integration

### "Property not found"

- Run `node ~/.claude/scripts/get_notion_schema.js` to see available properties
- Update field names in `notion.json` to match

### No tasks showing

- Verify the `date` field name matches your database
- Check that database is shared with integration

## Privacy & Security

- Configuration is stored locally on your machine
- All data stays in your Notion workspace
- Never commit `notion.json` with real tokens to Git
- Scripts only communicate with Notion API

## Contributing

Issues and pull requests are welcome!

## License

MIT
