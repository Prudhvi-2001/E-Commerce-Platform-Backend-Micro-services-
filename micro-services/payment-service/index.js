require('dotenv').config();
require('./utils/event-listeners');
const express = require('express');
const mongoose = require('mongoose');
const paymentRoutes = require('./routes/payment.route');
const { connectProducer, connectConsumer } = require('./utils/kafka');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ Payment Service DB connected');
        connectProducer();
        connectConsumer();
    })
    .catch(err => console.error(err));

app.use('/', paymentRoutes);

const PORT = process.env.PORT || 5006;
app.listen(PORT, () => {
    console.log(`🚀 Payment Service running on port ${PORT}`);
});
