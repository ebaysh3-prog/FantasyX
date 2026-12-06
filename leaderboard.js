const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../database');

const STAT_COLUMNS = {
  rating: 'rating',
  goals: 'goals',
  assists: 'assists',
  value: 'market_value',
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Top FullTime players by stat')
    .addStringOption((opt) =>
      opt
        .setName('stat')
        .setDescription('Which stat to rank by')
        .addChoices(
          { name: 'Rating', value: 'rating' },
          { name: 'Goals', value: 'goals' },
          { name: 'Assists', value: 'assists' },
          { name: 'Market Value', value: 'value' }
        )
        .setRequired(false)
    ),

  async execute(interaction) {
    const stat = interaction.options.getString('stat') ?? 'rating';
    const column = STAT_COLUMNS[stat];

    const rows = db
      .prepare(
        `SELECT players.ign, players.${column} as value, clubs.name as club_name
         FROM players LEFT JOIN clubs ON players.club_id = clubs.id
         ORDER BY players.${column} DESC
         LIMIT 10`
      )
      .all();

    if (rows.length === 0) {
      return interaction.reply('No players tracked yet.');
    }

    const lines = rows.map((r, i) => {
      const medal = ['🥇', '🥈', '🥉'][i] ?? `${i + 1}.`;
      const displayValue = stat === 'value' ? `£${Number(r.value).toLocaleString()}` : r.value;
      return `${medal} **${r.ign}** ${r.club_name ? `(${r.club_name})` : ''} — ${displayValue}`;
    });

    const statLabel = { rating: 'Rating', goals: 'Goals', assists: 'Assists', value: 'Market Value' }[stat];

    const embed = new EmbedBuilder()
      .setColor(0x39ff88)
      .setTitle(`FantasyX Leaderboard — ${statLabel}`)
      .setDescription(lines.join('\n'))
      .setFooter({ text: 'FantasyX · FullTime' });

    await interaction.reply({ embeds: [embed] });
  },
};
