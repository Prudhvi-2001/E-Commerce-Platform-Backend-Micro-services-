const axios = require("axios");
const ORDERS_SERVICE_URL = process.env.ORDERS_SERVICE_URL || "http://localhost:5004/api/orders";

async function fetchOrderAndProducts(orderId, token) {
    const url = `${ORDERS_SERVICE_URL}/${orderId}`;
    const { data: orderDetails } = await axios.get(url, {
        headers: { Authorization: token }
    });
    const products = orderDetails.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity
    }));
    const productIds = products.map(item => item.productId);
    const { data: orderedProducts } = await axios.post(
        process.env.PRODUCTS_SERVICE_URL,
        { ids: productIds },
        { headers: { Authorization: token } }
    );
    return { orderDetails, products, orderedProducts };
}

module.exports = { fetchOrderAndProducts };