import jwt from 'jsonwebtoken';

const auth = (req, res, next) => {
  try {
    if (!req.headers.authorization) {
      return res.status(401).json({ message: 'Please provide token' });
    }
    const token = req.headers.authorization;
    
    if (token) {
      /* eslint-disable no-undef */
      const decodedata = jwt.verify(token, process.env.JWT_SECRET);
      if (decodedata?.id) {
        req.userId = decodedata?.id;
        req.email = decodedata?.email;
        next();
      } else {
        return res.status(401).json({ res: 'error', message: 'invalid token' });
      }
    } else {
      return res.status(401).json({ res: 'error', message: 'invalid token' });
    }
  } catch (error) {
    return res.status(500).json({
      res: 'error',
      message: 'error in auth middleware',
    });
  }
};

export default auth;
