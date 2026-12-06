const { readSession } = require('../../lib/session');
const { getAccount } = require('../../lib/db');

module.exports = async function handler(req, res) {
  const session = readSession(req);
  if (!session) {
    res.statusCode = 401;
    return res.json ? res.json({ error: 'Not signed in' }) : res.end(JSON.stringify({ error: 'Not signed in' }));
  }

  const account = await getAccount(session.discordId);
  const payload = { discordId: session.discordId, username: session.username, account };
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
};
