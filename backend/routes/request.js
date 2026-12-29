const express = require("express");
const { userAuth } = require("../middlewares/auth.js");
const controller = require("../controllers/requestController.js");
const router = express.Router();
router.post("/request/send/:status/:toUserId", userAuth, controller.sendRequest);
router.post("/request/review/:status/:requestId", userAuth, controller.reviewRequest);
module.exports = router;
