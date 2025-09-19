require('dotenv').config();
require('./utils/event.listeners')
const express = require('express');
const mongoose = require('mongoose');
const { connectConsumer , connectProducer} = require('./utils/kafka-consumer');



const orderRoutes = require('./routes/order.route');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Order Service DB connected'))
    .catch(err => console.error(err));
connectProducer();
app.use('/', orderRoutes);
connectConsumer().catch(err => {
    console.error('❌ Error connecting Kafka Consumer:', err);
});

const PORT = process.env.PORT || 5004;
app.listen(PORT, () => {
    console.log(`🚀 Order Service running on port ${PORT}`);
});
