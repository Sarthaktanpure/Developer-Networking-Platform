const User = require("../models/user.js");
const ConnectionRequest = require("../models/connectionRequest.js");
const SAFE_USER_DATA = "firstName lastName photoUrl age gender about skills";

const receivedRequests = async (req, res, next) => {
  try {
    const data = await ConnectionRequest.find({
      toUserId: req.user._id,
      status: "interested",
    }).populate("fromUserId", SAFE_USER_DATA);
    res
      .status(200)
      .json({
        success: true,
        message: "All interested requests fetched successfully",
        data,
      });
  } catch (err) {
    next(err);
  }
};

const connections = async (req, res, next) => {
  try {
    const rows = await ConnectionRequest.find({
      $or: [
        { toUserId: req.user._id, status: "accepted" },
        { fromUserId: req.user._id, status: "accepted" },
      ],
    })
      .populate("toUserId", SAFE_USER_DATA)
      .populate("fromUserId", SAFE_USER_DATA);
    const data = rows.map((row) =>
      row.fromUserId._id.toString() === req.user._id.toString()
        ? row.toUserId
        : row.fromUserId,
    );
    res.json({
      success: true,
      message: "Connections fetched successfully",
      data,
    });
  } catch (err) {
    next(err);
  }
};

const feed = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const requests = await ConnectionRequest.find({
      $or: [{ fromUserId: req.user._id }, { toUserId: req.user._id }],
    }).select("fromUserId toUserId");
    const hidden = new Set();
    requests.forEach((row) => {
      hidden.add(row.fromUserId.toString());
      hidden.add(row.toUserId.toString());
    });
    const data = await User.find({ _id: { $nin: [...hidden, req.user._id] } })
      .select(SAFE_USER_DATA)
      .skip((page - 1) * limit)
      .limit(limit);
    res.json({ success: true, message: "Feed fetched successfully", data });
  } catch (err) {
    next(err);
  }
};

const viewPublicProfile = async (req, res, next) => {
  try {
    const data = await User.findById(req.params.userId).select(SAFE_USER_DATA);
    if (!data) {
      const err = new Error("Developer profile not found");
      err.statusCode = 404;
      throw err;
    }
    res.json({ success: true, message: "Developer profile fetched successfully", data });
  } catch (err) {
    if (err.name === "CastError") err.statusCode = 400;
    next(err);
  }
};

module.exports = { receivedRequests, connections, feed, viewPublicProfile };
