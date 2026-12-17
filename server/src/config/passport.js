const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const GitHubStrategy = require('passport-github2').Strategy;
const { query } = require('../db/pool');

async function findOrCreateOAuthUser({ provider, providerUserId, email, name, avatarUrl }) {
  const existingOAuth = await query(
    `SELECT u.id, u.name, u.email, u.company, u.role, u.avatar_url
     FROM oauth_accounts oa
     JOIN users u ON u.id = oa.user_id
     WHERE oa.provider = $1 AND oa.provider_user_id = $2`,
    [provider, String(providerUserId)]
  );

  if (existingOAuth.rows.length > 0) {
    return existingOAuth.rows[0];
  }

  const normalizedEmail = (email || `${provider}_${providerUserId}@oauth.workatlas.local`).toLowerCase();
  let userResult = await query(
    `SELECT id, name, email, company, role, avatar_url FROM users WHERE email = $1`,
    [normalizedEmail]
  );

  let user = userResult.rows[0];
  if (!user) {
    const inserted = await query(
      `INSERT INTO users (name, email, avatar_url)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, company, role, avatar_url`,
      [name || 'WorkAtlas Member', normalizedEmail, avatarUrl || null]
    );
    user = inserted.rows[0];
  }

  await query(
    `INSERT INTO oauth_accounts (user_id, provider, provider_user_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (provider, provider_user_id) DO NOTHING`,
    [user.id, provider, String(providerUserId)]
  );

  return user;
}

function configurePassport() {
  const enabledProviders = [];

  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback'
        },
        async (_accessToken, _refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value;
            const avatarUrl = profile.photos?.[0]?.value;
            const user = await findOrCreateOAuthUser({
              provider: 'google',
              providerUserId: profile.id,
              email,
              name: profile.displayName,
              avatarUrl
            });
            done(null, user);
          } catch (err) {
            done(err);
          }
        }
      )
    );
    enabledProviders.push('google');
  }

  if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    passport.use(
      new GitHubStrategy(
        {
          clientID: process.env.GITHUB_CLIENT_ID,
          clientSecret: process.env.GITHUB_CLIENT_SECRET,
          callbackURL: process.env.GITHUB_CALLBACK_URL || 'http://localhost:5000/api/auth/github/callback',
          scope: ['user:email']
        },
        async (_accessToken, _refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value;
            const avatarUrl = profile.photos?.[0]?.value;
            const user = await findOrCreateOAuthUser({
              provider: 'github',
              providerUserId: profile.id,
              email,
              name: profile.displayName || profile.username,
              avatarUrl
            });
            done(null, user);
          } catch (err) {
            done(err);
          }
        }
      )
    );
    enabledProviders.push('github');
  }

  return enabledProviders;
}

module.exports = { configurePassport };
