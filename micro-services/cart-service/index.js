require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const { connectConsumer , connectProducer } = require('./utils/kafka.consumer');
const cartRoutes = require('./routes/cart.routes');

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Cart Service DB connected'))
    .catch(err => console.error(err));

app.use('/', cartRoutes);

connectConsumer().catch(err => {
    console.error('❌ Error connecting Kafka Consumer:', err);
});

connectProducer().catch(err => {
    console.error('❌ Error connecting Kafka Producer:', err);
});

const PORT = process.env.PORT || 5003;
app.listen(PORT, () => {
    console.log(`🚀 Cart Service running on port ${PORT}`);
});
