import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import axios from 'axios';
import User from '../models/user.model.js';

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/auth/google/callback`,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ googleId: profile.id });

        if (!user) {
          user = await User.findOne({ email: profile.emails[0].value });

          if (user) {
            user.googleId = profile.id;
            await user.save();
          } else {
            user = new User({
              googleId: profile.id,
              email: profile.emails[0].value,
              name: profile.displayName,
              avatar: profile.photos[0].value,
              provider: 'google',
            });
            await user.save();
          }
        }

        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/auth/github/callback`,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ githubId: profile.id });

        // GitHub only includes an email in `profile.emails` if it's public.
        // If private, fetch it explicitly via the API (needs `user:email` scope,
        // already requested in auth.routes.js).
        let email = profile.emails?.[0]?.value;
        console.log('🔍 profile.emails from OAuth profile:', profile.emails);

        if (!email) {
          try {
            const { data: emails } = await axios.get(
              'https://api.github.com/user/emails',
              { headers: { Authorization: `token ${accessToken}` } }
            );
            console.log('🔍 /user/emails response:', emails);
            const primary = emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified);
            email = primary?.email;
          } catch (fetchErr) {
            console.error('🔍 /user/emails fetch failed:', fetchErr.response?.status, fetchErr.response?.data || fetchErr.message);
          }
        }

        if (!email) {
          return done(new Error('GitHub email not available on profile'));
        }

        if (!user) {
          user = await User.findOne({ email });

          if (user) {
            user.githubId = profile.id;
            await user.save();
          } else {
            user = new User({
              githubId: profile.id,
              email,
              name: profile.displayName || profile.username || 'GitHub User',
              avatar: profile.photos?.[0]?.value,
              provider: 'github',
            });
            await user.save();
          }
        }

        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

export default passport;