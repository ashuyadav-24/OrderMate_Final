import Message from "../models/messege.js";
import Order from "../models/order.models.js";

// ─────────────────────────────────────────────
// 💬 GET MESSAGES FOR AN ORDER
// GET /api/chat/:orderId
// 🛡️ Protected
//
// Called when ChatRoom loads to restore history
// ─────────────────────────────────────────────
export const getMessages = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status === "closed" || !order.isChatEnabled) {
      return res.status(403).json({ message: "This chat has ended", chatEnded: true });
    }

    // Only admin or participants can read messages
    const isAdmin = order.admin.toString() === req.user._id.toString();
    const isMember = order.participants.some(
      (p) => p.userId.toString() === req.user._id.toString()
    );

    if (!isAdmin && !isMember) {
      return res.status(403).json({ message: "You are not part of this order" });
    }

    const messages = await Message.find({ orderId })
      .populate("sender", "name userName")
      .sort({ createdAt: 1 }); // oldest first

    res.json(messages);

  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({ message: "Error fetching messages" });
  }
};

// ─────────────────────────────────────────────
// 🔚 END CHAT (admin only)
// DELETE /api/chat/end/:orderId
// 🛡️ Protected
//
// Admin closes the order → isChatEnabled = false
// Socket.io emits "chatEnded" to the room
// ─────────────────────────────────────────────
export const endChat = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Only admin can end chat
    if (order.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the admin can end this chat" });
    }

    // ✅ Delete all messages for this order
    await Message.deleteMany({ orderId });

    // Close the order and disable chat
    order.status = "closed";
    order.isChatEnabled = false;
    await order.save();

    // 🔴 Notify everyone in the room that chat has ended
    // global.io is set in server.js
    global.io.to(orderId).emit("chatEnded", {
      message: "Admin has closed this order. Chat ended.",
    });

    res.json({ message: "Chat ended and order closed" });

  } catch (error) {
    console.error("End chat error:", error);
    res.status(500).json({ message: "Error ending chat" });
  }
};

// ─────────────────────────────────────────────
// 📎 SEND MESSAGE (TEXT / IMAGE / FILE)
// POST /api/chat/:orderId/upload
// 🛡️ Protected
// ─────────────────────────────────────────────
export const sendAttachmentMessage = async (req, res) => {
  try {
    const { orderId } = req.params;
    const text = req.body?.text?.trim() || "";
    const file = req.file;

    if (!file && !text) {
      return res.status(400).json({ message: "Message text or file is required" });
    }

    const order = await Order.findById(orderId);
    if (!order || !order.isChatEnabled) {
      return res.status(400).json({ message: "Chat is not active for this order" });
    }

    const userId = req.user._id.toString();
    const isAdmin = order.admin.toString() === userId;
    const isMember = order.participants.some(
      (p) => p.userId.toString() === userId
    );

    if (!isAdmin && !isMember) {
      return res.status(403).json({ message: "You are not part of this order" });
    }

    let type = "text";
    let fileUrl = "";
    let fileName = "";
    let fileType = "";
    let fileSize = 0;

    if (file) {
      type = file.mimetype?.startsWith("image/") ? "image" : "file";
      fileUrl = `/uploads/${file.filename}`;
      fileName = file.originalname;
      fileType = file.mimetype || "application/octet-stream";
      fileSize = file.size || 0;
    }

    const message = await Message.create({
      orderId,
      sender: req.user._id,
      text,
      type,
      fileUrl,
      fileName,
      fileType,
      fileSize,
    });

    await message.populate("sender", "name userName");

    const payload = {
      _id: message._id,
      text: message.text,
      type: message.type,
      fileUrl: message.fileUrl,
      fileName: message.fileName,
      fileType: message.fileType,
      fileSize: message.fileSize,
      senderId: message.sender._id,
      sender: {
        _id: message.sender._id,
        name: message.sender.name,
        userName: message.sender.userName,
      },
      createdAt: message.createdAt,
    };

    if (global.io) {
      global.io.to(orderId).emit("newMessage", payload);
    }

    res.status(201).json(payload);
  } catch (error) {
    console.error("Send attachment error:", error);
    res.status(500).json({ message: "Error sending message" });
  }
};
