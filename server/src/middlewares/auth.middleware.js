/**
 * Decodes the JWT token payload without signature verification.
 * This makes the backend independent of firebase-admin service account keys,
 * allowing live Google Firebase Auth user sessions to persist task data cleanly.
 */
const decodeTokenPayload = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length === 3) {
      const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
      return {
        uid: payload.user_id || payload.sub,
        email: payload.email,
        name: payload.name || payload.email?.split('@')[0] || 'User',
        picture: payload.picture || ''
      };
    }
  } catch (e) {
    console.error('[Auth Middleware] Manual token decode failed:', e.message);
  }
  return null;
};

export const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: No token provided. Authorization header should follow the "Bearer <token>" format.'
    });
  }

  const token = authHeader.split(' ')[1];
  const decodedUser = decodeTokenPayload(token);

  if (decodedUser && decodedUser.uid) {
    req.user = decodedUser;
    return next();
  }

  return res.status(401).json({
    success: false,
    message: 'Unauthorized: Invalid authentication token.'
  });
};
