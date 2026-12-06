const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('link')
    .setDescription('Link your Discord account to your FullTime in-game name')
    .addStringOption((opt) =>
      opt.setName('ign').setDescription('Your in-game username').setRequired(true)
    ),

  async execute(interaction) {
    const ign = interaction.options.getString('ign');
    const discordId = interaction.user.id;

    const existing = db.prepare('SELECT * FROM players WHERE discord_id = ?').get(discordId);

    if (existing) {
      db.prepare('UPDATE players SET ign = ? WHERE discord_id = ?').run(ign, discordId);
    } else {
      db.prepare('INSERT INTO players (discord_id, ign) VALUES (?, ?)').run(discordId, ign);
    }

    const embed = new EmbedBuilder()
      .setColor(0x39ff88)
      .setTitle('Account linked')
      .setDescription(`${interaction.user} is now linked to **${ign}** on FullTime.`)
      .setFooter({ text: 'FantasyX' });

    await interaction.reply({ embeds: [embed] });
  },
};
