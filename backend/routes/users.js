const express = require("express");
const { userAuth } = require("../middlewares/auth.js");
const controller = require("../controllers/userController.js");
const router = express.Router();
router.get("/user/requests/received", userAuth, controller.receivedRequests);
router.get("/user/connections", userAuth, controller.connections);
router.get("/user/feed", userAuth, controller.feed);
router.get("/user/profile/:userId", userAuth, controller.viewPublicProfile);
module.exports = router;
