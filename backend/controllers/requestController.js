const User = require("../models/user.js");
const ConnectionRequest = require("../models/connectionRequest.js");

const sendRequest = async (req, res, next) => {
  try {
    const { status, toUserId } = req.params;
    if (!["interested", "ignored"].includes(status)) {
      const err = new Error("Invalid status type " + status);
      err.statusCode = 400;
      throw err;
    }
    const toUser = await User.findById(toUserId);
    if (!toUser) {
      const err = new Error("User not found");
      err.statusCode = 404;
      throw err;
    }
    const exists = await ConnectionRequest.findOne({
      $or: [
        { fromUserId: req.user._id, toUserId },
        { fromUserId: toUserId, toUserId: req.user._id },
      ],
    });
    if (exists) {
      const err = new Error("Connection request already exist!!");
      err.statusCode = 400;
      throw err;
    }
    const data = await new ConnectionRequest({
      fromUserId: req.user._id,
      toUserId,
      status,
    }).save();
    res.json({
      success: true,
      message: `${req.user.firstName} is ${status} in ${toUser.firstName}`,
      data,
    });
  } catch (err) {
    err.statusCode ||= 400;
    next(err);
  }
};

const reviewRequest = async (req, res, next) => {
  try {
    const { status, requestId } = req.params;
    if (!["accepted", "rejected"].includes(status)) {
      const err = new Error("Invlaid status type");
      err.statusCode = 400;
      throw err;
    }
    const request = await ConnectionRequest.findOne({
      _id: requestId,
      toUserId: req.user._id,
      status: "interested",
    });
    if (!request) {
      const err = new Error("Connection request not found");
      err.statusCode = 404;
      throw err;
    }
    request.status = status;
    const data = await request.save();
    res
      .status(200)
      .json({ success: true, message: "Connection Request " + status, data });
  } catch (err) {
    err.statusCode ||= 400;
    next(err);
  }
};

module.exports = { sendRequest, reviewRequest };
