const express = require("express");
const controller = require("../controllers/authController.js");
const router = express.Router();
router.post("/signup", controller.signup);
router.post("/login", controller.login);
router.post("/logout", controller.logout);
router.post("/forgot-password", controller.forgotPassword);
router.post("/reset-password/:token", controller.resetPassword);
module.exports = router;
