const { SlashCommandBuilder, AttachmentBuilder, EmbedBuilder } = require('discord.js');
const db = require('../database');
const { renderPlayerCard } = require('../utils/card');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription("View a player's FantasyX stat card")
    .addUserOption((opt) =>
      opt.setName('user').setDescription('Whose card to view (defaults to you)').setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser('user') ?? interaction.user;

    const player = db
      .prepare(
        `SELECT players.*, clubs.name as club_name
         FROM players LEFT JOIN clubs ON players.club_id = clubs.id
         WHERE discord_id = ?`
      )
      .get(target.id);

    if (!player) {
      const msg =
        target.id === interaction.user.id
          ? "You haven't linked an account yet. Run `/link ign:<your name>` first."
          : `${target.username} hasn't linked a FullTime account yet.`;
      return interaction.reply({ content: msg, ephemeral: true });
    }

    const buffer = renderPlayerCard({
      ign: player.ign,
      rating: player.rating,
      goals: player.goals,
      assists: player.assists,
      matches_played: player.matches_played,
      market_value: player.market_value,
      club: player.club_name,
    });

    const attachment = new AttachmentBuilder(buffer, { name: 'card.png' });
    const embed = new EmbedBuilder()
      .setColor(0x39ff88)
      .setTitle(`${player.ign} — FantasyX Profile`)
      .setImage('attachment://card.png')
      .setFooter({ text: 'FantasyX · FullTime Data Partner' });

    await interaction.reply({ embeds: [embed], files: [attachment] });
  },
};
