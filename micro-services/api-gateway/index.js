require('dotenv').config();
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(morgan(':method :url :status :res[content-length] - :response-time ms'));

// Central configuration for all services
const services = {
    user: {
        prefix: '/api/user',
        url: process.env.USER_SERVICE_URL || 'http://localhost:5001',
        name: 'User Service'
    },
    product: {
        prefix: '/api/product',
        url: process.env.PRODUCT_SERVICE_URL || 'http://localhost:5002',
        name: 'Product Service'
    },
    cart: {
        prefix: '/api/cart',
        url: process.env.CART_SERVICE_URL || 'http://localhost:5003',
        name: 'Cart Service'
    },
    orders: {
        prefix: '/api/orders',
        url: process.env.ORDER_SERVICE_URL || 'http://localhost:5004',
        name: 'Order Service'
    },
    payment: {
        prefix: '/api/payment',
        url: process.env.PAYMENT_SERVICE_URL || 'http://localhost:5006',
        name: 'Payment Service'
    }
};

// Reusable proxy registration using the map
Object.values(services).forEach(service => {
    app.use(service.prefix, createProxyMiddleware({
        target: service.url,
        changeOrigin: true,
        pathRewrite: { [`^${service.prefix}`]: '' },
        proxyTimeout: 10000,
        onProxyReq: (proxyReq, req) => {
            if (req.headers.authorization) {
                proxyReq.setHeader('Authorization', req.headers.authorization);
            }
            console.log(`🔀 Proxying ${req.method} ${req.originalUrl} to ${service.name}`);
        },
        onError: (err, req, res) => {
            console.error(`Proxy error on ${service.name}:`, err);
            res.status(500).send(`Proxy error for ${service.name}`);
        }
    }));
});

app.listen(PORT, () => {
    console.log(`🚀 API Gateway running on port ${PORT}`);
});
