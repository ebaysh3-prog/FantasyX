const { upsertAccount } = require('../../lib/db');
const { setSessionCookie } = require('../../lib/session');

// GET /api/auth/callback?code=... — Discord sends the browser here after the
// user approves. This is the one step a static page can never do itself: it
// needs the client secret, which must only ever live here, server-side.
module.exports = async function handler(req, res) {
  const { code, error } = req.query;
  const siteUrl = process.env.SITE_URL || '/';

  function redirect(path) {
    res.writeHead(302, { Location: `${siteUrl}${path}` });
    res.end();
  }

  if (error || !code) {
    return redirect('/?login_error=1#login');
  }

  try {
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.CLIENT_ID,
        client_secret: process.env.DISCORD_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri: process.env.DISCORD_REDIRECT_URI,
      }),
    });
    if (!tokenRes.ok) throw new Error(`Token exchange failed: ${tokenRes.status}`);
    const tokenData = await tokenRes.json();

    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!userRes.ok) throw new Error(`User fetch failed: ${userRes.status}`);
    const user = await userRes.json();

    await upsertAccount({ discordId: user.id, username: user.username, avatar: user.avatar });
    setSessionCookie(res, { discordId: user.id, username: user.username });

    redirect(`/?user=${encodeURIComponent(user.username)}#login`);
  } catch (err) {
    console.error('Discord OAuth callback failed:', err);
    redirect('/?login_error=1#login');
  }
};
