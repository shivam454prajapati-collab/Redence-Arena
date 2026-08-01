import * as authService from '../services/authService.js';

const cookieOptions = { path: '/' };

export const register = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.register(req.body);
    authService.setTokenCookies(res, accessToken, refreshToken);
    res.status(201).json({ success: true, message: 'Registration successful', data: { user } });
  } catch (err) { next(err); }
};

export const login = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.login(req.body);
    authService.setTokenCookies(res, accessToken, refreshToken);
    res.json({ success: true, message: 'Login successful', data: { user } });
  } catch (err) { next(err); }
};

export const logout = async (req, res, next) => {
  try {
    await authService.logout(req.user._id);
    authService.clearTokenCookies(res);
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) { next(err); }
};

export const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    const { user, accessToken, refreshToken: newRefresh } = await authService.refreshTokens(refreshToken);
    authService.setTokenCookies(res, accessToken, newRefresh);
    res.json({ success: true, message: 'Tokens refreshed', data: { user } });
  } catch (err) { next(err); }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user._id);
    res.json({ success: true, data: { user } });
  } catch (err) { next(err); }
};
