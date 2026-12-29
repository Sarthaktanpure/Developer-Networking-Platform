const validator = require("validator");

const validateSignupData = (req) => {
    const { firstName, lastName, emailId, password } = req.body;
    if (!firstName || !lastName) throw new Error("Enter valid name");
    if (!validator.isEmail(emailId || "")) throw new Error("Invalid email id");
    if (!validator.isStrongPassword(password || "")) throw new Error("Enter Strong password");
};

const validateProfileEdit = (req) => {
    const allowed = ["firstName", "lastName", "emailId", "photoUrl", "gender", "age", "about", "skills"];
    return Object.keys(req.body).every((field) => allowed.includes(field));
};

module.exports = { validateSignupData, validateProfileEdit };
