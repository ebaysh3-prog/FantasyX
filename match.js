const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const db = require('../database');
const { isAdmin, getOrCreateClub } = require('../utils/helpers');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('match')
    .setDescription('Log a completed match result (admin only)')
    .addStringOption((o) => o.setName('home').setDescription('Home club name').setRequired(true))
    .addStringOption((o) => o.setName('away').setDescription('Away club name').setRequired(true))
    .addIntegerOption((o) =>
      o.setName('home_score').setDescription('Home team score').setRequired(true)
    )
    .addIntegerOption((o) =>
      o.setName('away_score').setDescription('Away team score').setRequired(true)
    ),

  async execute(interaction) {
    if (!isAdmin(interaction)) {
      return interaction.reply({ content: 'Only league admins can log matches.', ephemeral: true });
    }

    const homeName = interaction.options.getString('home');
    const awayName = interaction.options.getString('away');
    const homeScore = interaction.options.getInteger('home_score');
    const awayScore = interaction.options.getInteger('away_score');

    if (homeName.toLowerCase() === awayName.toLowerCase()) {
      return interaction.reply({ content: "A club can't play itself.", ephemeral: true });
    }

    const home = getOrCreateClub(homeName);
    const away = getOrCreateClub(awayName);

    db.prepare(
      `INSERT INTO matches (home_club_id, away_club_id, home_score, away_score, played_at)
       VALUES (?, ?, ?, ?, ?)`
    ).run(home.id, away.id, homeScore, awayScore, Date.now());

    const result =
      homeScore > awayScore ? 'home' : awayScore > homeScore ? 'away' : 'draw';

    const updateClub = (clubId, gf, ga, outcome) => {
      db.prepare(
        `UPDATE clubs SET
           played = played + 1,
           goals_for = goals_for + ?,
           goals_against = goals_against + ?,
           wins = wins + ?,
           draws = draws + ?,
           losses = losses + ?
         WHERE id = ?`
      ).run(
        gf,
        ga,
        outcome === 'win' ? 1 : 0,
        outcome === 'draw' ? 1 : 0,
        outcome === 'loss' ? 1 : 0,
        clubId
      );
    };

    updateClub(home.id, homeScore, awayScore, result === 'home' ? 'win' : result === 'draw' ? 'draw' : 'loss');
    updateClub(away.id, awayScore, homeScore, result === 'away' ? 'win' : result === 'draw' ? 'draw' : 'loss');

    const embed = new EmbedBuilder()
      .setColor(0x39ff88)
      .setTitle('Full Time')
      .setDescription(`**${homeName} ${homeScore} - ${awayScore} ${awayName}**`)
      .setFooter({ text: 'FantasyX · Match Centre' })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
