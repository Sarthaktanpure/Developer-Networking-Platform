const User = require("../models/user.js");
const jwt = require("jsonwebtoken");

const userAuth = async (req, res, next) => {
    try {
        const token = req.cookies?.token;
        if (!token) return res.status(401).json({ success: false, message: "Please Login!", data: null });
        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
        const user = await User.findById(decoded._id);
        if (!user) throw new Error("User not found");
        req.user = user;
        next();
    } catch (err) {
        err.statusCode = 401;
        next(err);
    }
};

module.exports = { userAuth };
