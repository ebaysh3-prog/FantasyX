const { createClient } = require('@libsql/client');

let client;
function getClient() {
  if (!client) {
    client = createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return client;
}

let schemaReady = false;
async function ensureSchema() {
  if (schemaReady) return;
  await getClient().execute(`
    CREATE TABLE IF NOT EXISTS accounts (
      discord_id TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      avatar TEXT,
      created_at INTEGER NOT NULL,
      last_login INTEGER NOT NULL
    )
  `);
  schemaReady = true;
}

async function upsertAccount({ discordId, username, avatar }) {
  await ensureSchema();
  const now = Date.now();
  await getClient().execute({
    sql: `INSERT INTO accounts (discord_id, username, avatar, created_at, last_login)
          VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(discord_id) DO UPDATE SET
            username = excluded.username,
            avatar = excluded.avatar,
            last_login = excluded.last_login`,
    args: [discordId, username, avatar ?? null, now, now],
  });
}

async function getAccount(discordId) {
  await ensureSchema();
  const result = await getClient().execute({
    sql: 'SELECT * FROM accounts WHERE discord_id = ?',
    args: [discordId],
  });
  return result.rows[0] ?? null;
}

module.exports = { upsertAccount, getAccount };
