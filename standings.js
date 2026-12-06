const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('standings')
    .setDescription('FantasyX club league table'),

  async execute(interaction) {
    const clubs = db
      .prepare(
        `SELECT name, played, wins, draws, losses, goals_for, goals_against,
                (wins * 3 + draws) as points
         FROM clubs
         ORDER BY points DESC, (goals_for - goals_against) DESC`
      )
      .all();

    if (clubs.length === 0) {
      return interaction.reply('No matches logged yet.');
    }

    const header = '#  CLUB               P   W   D   L   GD   PTS';
    const lines = clubs.map((c, i) => {
      const gd = c.goals_for - c.goals_against;
      return `${String(i + 1).padEnd(3)}${c.name.slice(0, 16).padEnd(19)}${String(c.played).padEnd(4)}${String(
        c.wins
      ).padEnd(4)}${String(c.draws).padEnd(4)}${String(c.losses).padEnd(4)}${String(
        (gd >= 0 ? '+' : '') + gd
      ).padEnd(5)}${c.points}`;
    });

    const embed = new EmbedBuilder()
      .setColor(0x39ff88)
      .setTitle('FantasyX League Table')
      .setDescription('```\n' + header + '\n' + lines.join('\n') + '\n```')
      .setFooter({ text: 'FantasyX · FullTime' });

    await interaction.reply({ embeds: [embed] });
  },
};
