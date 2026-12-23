import Order from "../models/order.models.js";
import Message from "../models/messege.js";

// ─────────────────────────────────────────────
// 🆕 CREATE ORDER
// ─────────────────────────────────────────────
export const createOrder = async (req, res) => {
  try {
    const { platform, targetAmount, duration, college, hostel } = req.body;

    if (!platform || targetAmount === undefined || duration === undefined || !college || !hostel) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const target = Number(targetAmount);
    const dur = Number(duration);
    if (!Number.isFinite(target) || target <= 0 || !Number.isFinite(dur) || dur <= 0) {
      return res.status(400).json({ message: "Target amount and duration must be greater than 0" });
    }

    const expiresAt = new Date(Date.now() + dur * 60 * 1000);

    const order = await Order.create({
      platform,
      targetAmount: target,
      duration: dur,
      expiresAt,
      createdBy: req.user._id,
      admin: req.user._id,
      participants: [{ userId: req.user._id }],
      college,
      hostel,
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: "Error creating order" });
  }
};

// ─────────────────────────────────────────────
// 📋 GET ORDERS
// ─────────────────────────────────────────────
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      status: { $in: ["open", "matched"] },
      expiresAt: { $gt: new Date() },
    })
      .populate("admin", "name userName")
      .populate("participants.userId", "name userName")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch {
    res.status(500).json({ message: "Error fetching orders" });
  }
};

// ─────────────────────────────────────────────
// 🔍 GET SINGLE ORDER
// ─────────────────────────────────────────────
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("admin", "name userName")
      .populate("participants.userId", "name userName");

    res.json(order);
  } catch {
    res.status(500).json({ message: "Error fetching order" });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    const userId = req.user._id.toString();

    const isAdmin =
      order.admin.toString() === userId ||
      order.createdBy.toString() === userId;

    if (!isAdmin) {
      return res.status(403).json({
        message: "Only creator can update status",
      });
    }

    order.status = status;

    if (status === "matched") {
      order.isChatEnabled = true;
    }

    if (status === "closed") {
      order.isChatEnabled = false;
    }

    await order.save();

    return res.json({
      message: "Order status updated",
      order,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error updating status",
    });
  }
};

// ─────────────────────────────────────────────
// 🚪 LEAVE CHAT
// ─────────────────────────────────────────────
export const leaveOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const userId = req.user._id.toString();

    const isAdmin =
      order.admin.toString() === userId ||
      order.createdBy.toString() === userId;

    // Admin leave = end chat
    if (isAdmin) {
      await Message.deleteMany({ orderId });

      order.status = "closed";
      order.isChatEnabled = false;
      await order.save();

      global.io.to(orderId).emit("chatEnded", {
        message: "Admin has closed this order. Chat ended.",
      });

      return res.json({
        message: "Chat ended successfully",
      });
    }

    // member leaves
    order.participants = order.participants.filter(
      (p) => p.userId.toString() !== userId
    );

    await order.save();

    global.io.to(orderId).emit("memberLeft", {
      userName: req.user.userName,
      name: req.user.name,
    });

    return res.json({
      message: "Left chat successfully",
    });
  } catch {
    res.status(500).json({
      message: "Error leaving chat",
    });
  }
};