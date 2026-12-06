const { createCanvas } = require('canvas');

// FantasyX brand accent — distinct from any other league's palette.
const ACCENT = '#39FF88'; // electric green
const ACCENT_DIM = '#1F8F4C';
const BG_TOP = '#0B0E11';
const BG_BOTTOM = '#141A17';

function ratingTier(rating) {
  if (rating >= 85) return { label: 'ICON', color: '#FFD86B' };
  if (rating >= 75) return { label: 'GOLD', color: '#E8C15A' };
  if (rating >= 65) return { label: 'SILVER', color: '#C9D1D9' };
  return { label: 'BRONZE', color: '#B08968' };
}

/**
 * Renders a FantasyX-branded player card as a PNG buffer.
 * @param {object} player - { ign, rating, goals, assists, matches_played, club, market_value }
 */
function renderPlayerCard(player) {
  const W = 600, H = 840;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  // Background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, BG_TOP);
  bg.addColorStop(1, BG_BOTTOM);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Outer card border / accent frame
  ctx.strokeStyle = ACCENT;
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, W - 24, H - 24);

  const tier = ratingTier(player.rating ?? 50);

  // Header: rating + tier
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText(String(player.rating ?? '--'), 40, 110);

  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = tier.color;
  ctx.fillText(tier.label, 42, 140);

  // FantasyX wordmark top-right
  ctx.textAlign = 'right';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = ACCENT;
  ctx.fillText('FANTASYX', W - 36, 60);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#9AA5A1';
  ctx.fillText('FULLTIME DATA PARTNER', W - 36, 82);

  // Avatar placeholder circle
  ctx.beginPath();
  ctx.arc(W / 2, 320, 140, 0, Math.PI * 2);
  ctx.fillStyle = '#1C2420';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = ACCENT_DIM;
  ctx.stroke();

  // Silhouette
  ctx.fillStyle = '#3A443F';
  ctx.beginPath();
  ctx.arc(W / 2, 280, 55, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(W / 2, 400, 90, 100, 0, Math.PI, 0);
  ctx.fill();

  // Player name
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(player.ign, W / 2, 510);

  // Club
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#9AA5A1';
  ctx.fillText(player.club ?? 'Free Agent', W / 2, 545);

  // Divider
  ctx.strokeStyle = ACCENT_DIM;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(60, 580);
  ctx.lineTo(W - 60, 580);
  ctx.stroke();

  // Stats grid
  const stats = [
    ['GOALS', player.goals ?? 0],
    ['ASSISTS', player.assists ?? 0],
    ['MATCHES', player.matches_played ?? 0],
  ];
  const colWidth = (W - 120) / stats.length;
  stats.forEach(([label, value], i) => {
    const x = 60 + colWidth * i + colWidth / 2;
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillStyle = ACCENT;
    ctx.fillText(String(value), x, 650);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#9AA5A1';
    ctx.fillText(label, x, 678);
  });

  // Market value footer
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#FFFFFF';
  const value = player.market_value
    ? `£${Number(player.market_value).toLocaleString()}`
    : 'Unvalued';
  ctx.fillText(value, W / 2, 740);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = '#9AA5A1';
  ctx.fillText('MARKET VALUE', W / 2, 762);

  return canvas.toBuffer('image/png');
}

module.exports = { renderPlayerCard };
