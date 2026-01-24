import jwt from 'jsonwebtoken';
const auth = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        const error = new Error("Not authorized!!");
        error.statusCode = 401;
        return next(error);
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userID = decoded.id;
        return next();
    } catch (err) {
        const error = new Error("Invalid or expired token");
        error.statusCode = 401;
        return next(error);
    }
};


export default auth;