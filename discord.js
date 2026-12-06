// GET /api/auth/discord — redirects to Discord's consent screen.
// The website button builds this URL itself (see fantasyx-site.html), so this
// route exists mainly as a convenience / fallback entry point.
module.exports = function handler(req, res) {
  const params = new URLSearchParams({
    client_id: process.env.CLIENT_ID,
    redirect_uri: process.env.DISCORD_REDIRECT_URI,
    response_type: 'code',
    scope: 'identify',
  });
  res.writeHead(302, { Location: `https://discord.com/api/oauth2/authorize?${params.toString()}` });
  res.end();
};
