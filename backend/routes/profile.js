const express = require("express");
const { userAuth } = require("../middlewares/auth.js");
const controller = require("../controllers/profileController.js");
const router = express.Router();
router.get("/profile/view", userAuth, controller.viewProfile);
router.patch("/profile/edit", userAuth, controller.editProfile);
router.patch("/profile/editPassword", userAuth, controller.editPassword);
module.exports = router;
