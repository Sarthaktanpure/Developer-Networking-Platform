const bcrypt = require("bcrypt");
const { validateProfileEdit } = require("../utils/validation.js");

const viewProfile = async (req, res, next) => {
    try { const data = req.user.toObject(); delete data.password; res.json({ success: true, message: "Profile fetched successfully", data }); }
    catch (err) { next(err); }
};

const editProfile = async (req, res, next) => {
    try {
        if (!validateProfileEdit(req)) throw new Error("Invalid Edit request");
        Object.keys(req.body).forEach((key) => { req.user[key] = req.body[key]; });
        await req.user.save();
        const data = req.user.toObject(); delete data.password;
        res.json({ success: true, message: `${req.user.firstName}, your profile updated successfuly`, data });
    } catch (err) { err.statusCode = 400; next(err); }
};

const editPassword = async (req, res, next) => {
    try {
        const { oldPassword, newPassword } = req.body;
        if (!(await bcrypt.compare(oldPassword, req.user.password))) { const err = new Error("Old password is incorrect"); err.statusCode = 400; throw err; }
        if (!newPassword || newPassword.length < 8) { const err = new Error("Password should conatin atleast 8 characters"); err.statusCode = 400; throw err; }
        if (newPassword === oldPassword) { const err = new Error("New password cannot be same as old password"); err.statusCode = 400; throw err; }
        req.user.password = await bcrypt.hash(newPassword, 10);
        await req.user.save();
        res.status(200).json({ success: true, message: "New password updated successfully", data: null });
    } catch (err) { next(err); }
};

module.exports = { viewProfile, editProfile, editPassword };
