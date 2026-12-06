const db = require('../database');

function isAdmin(interaction) {
  const adminRole = process.env.ADMIN_ROLE_ID;
  if (!adminRole) return interaction.memberPermissions?.has('Administrator') ?? false;
  return (
    interaction.member?.roles?.cache?.has(adminRole) ||
    interaction.memberPermissions?.has('Administrator')
  );
}

function getOrCreateClub(name) {
  const existing = db.prepare('SELECT * FROM clubs WHERE name = ?').get(name);
  if (existing) return existing;
  const info = db.prepare('INSERT INTO clubs (name) VALUES (?)').run(name);
  return db.prepare('SELECT * FROM clubs WHERE id = ?').get(info.lastInsertRowid);
}

function getPlayerByDiscordId(discordId) {
  return db.prepare('SELECT * FROM players WHERE discord_id = ?').get(discordId);
}

module.exports = { isAdmin, getOrCreateClub, getPlayerByDiscordId };
