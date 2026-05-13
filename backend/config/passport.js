const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../src/models/User');

const verifyCallback = async (accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails && profile.emails[0] && profile.emails[0].value;
    
    if (!email) {
      return done(new Error('Không tìm thấy email từ tài khoản mạng xã hội của bạn.'), false);
    }

    // Tìm user theo email
    let user = await User.findOne({ email });

    if (user) {
      // Nếu user đã tồn tại, kiểm tra và cập nhật googleId nếu chưa có
      let isUpdated = false;
      if (profile.provider === 'google' && !user.googleId) {
        user.googleId = profile.id;
        isUpdated = true;
      }
      
      if (isUpdated) {
        await user.save();
      }
      return done(null, user);
    }

    // Nếu user chưa tồn tại, tạo mới
    const newUser = new User({
      name: profile.displayName || profile.name?.givenName || 'User',
      email: email
    });

    if (profile.provider === 'google') {
      newUser.googleId = profile.id;
    }

    await newUser.save();
    return done(null, newUser);
  } catch (error) {
    return done(error, false);
  }
};

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'DUMMY_GOOGLE_ID',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'DUMMY_GOOGLE_SECRET',
    callbackURL: '/api/auth/google/callback'
  },
  verifyCallback
));


module.exports = passport;
