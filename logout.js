const { clearSessionCookie } = require('../../lib/session');

module.exports = function handler(req, res) {
  clearSessionCookie(res);
  res.writeHead(302, { Location: `${process.env.SITE_URL || '/'}/` });
  res.end();
};
