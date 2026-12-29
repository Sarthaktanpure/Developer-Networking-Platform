const { Chat } = require("../models/chat.js");

const getChat = async (req, res, next) => {
  const { targetUserId } = req.params;
  try {
    let chat = await Chat.findOne({
      participants: { $all: [req.user._id, targetUserId] },
    })
      .populate("participants", "firstName lastName photoUrl")
      .populate({ path: "messages.senderId", select: "firstName lastName" });
    if (!chat)
      chat = await new Chat({
        participants: [req.user._id, targetUserId],
        messages: [],
      }).save();
    await chat.populate("participants", "firstName lastName photoUrl");
    res.json({
      success: true,
      message: "Chat fetched successfully",
      data: chat,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getChat };
