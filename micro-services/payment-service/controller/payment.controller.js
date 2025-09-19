const paymentService = require('../service/payment.service');

const authorizePayment = async (req, res) => {
    try {
        const payment = await paymentService.authorizePayment(req.body);
        res.status(201).json(payment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const capturePayment = async (req, res) => {
    try {
        const payment = await paymentService.capturePayment(req.params.paymentId, req.headers.authorization);
        res.json(payment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const refundPayment = async (req, res) => {
    try {
        const payment = await paymentService.refundPayment(req.params.paymentId);
        res.json(payment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getPaymentStatus = async (req, res) => {
    try {
        const payment = await paymentService.getPaymentStatus(req.params.paymentId);
        res.json(payment);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    authorizePayment,
    capturePayment, 
    refundPayment,
    getPaymentStatus,
};
