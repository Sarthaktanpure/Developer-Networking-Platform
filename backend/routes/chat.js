const express = require("express");
const { userAuth } = require("../middlewares/auth.js");
const controller = require("../controllers/chatController.js");
const router = express.Router();
router.get("/chat/:targetUserId", userAuth, controller.getChat);
module.exports = router;
