const orderService = require('../services/order.service');

const placeOrder = async (req, res) => {
    try {

        const order = await orderService.createOrder(req.body, req.user.token);
        res.status(201).json(order);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getOrderDetails = async (req, res) => {
    try {
        const order = await orderService.getOrderById(req.params.orderId);
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getUserOrders = async (req, res) => {
    try {
        const {  status, page, size } = req.query;
        const userId = req.user.userId;
        const orders = await orderService.getUserOrders(userId, status, page, size);
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { newStatus, trackingId } = req.body;
        const updatedOrder = await orderService.updateOrderStatus(req.params.orderId, newStatus, trackingId);
        res.json(updatedOrder);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const cancelOrder = async (req, res) => {
    try {
        const updatedOrder = await orderService.cancelOrder(req.params.orderId);
        res.json(updatedOrder);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const initiateReturn = async (req, res) => {
    try {
        const { orderItemId, reason, quantity } = req.body;
        const result = await orderService.initiateReturn(req.params.orderId, orderItemId, reason, quantity);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    placeOrder,
    getOrderDetails,
    getUserOrders,
    updateOrderStatus,
    cancelOrder,
    initiateReturn
};