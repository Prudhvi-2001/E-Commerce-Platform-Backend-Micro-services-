require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const productRoutes = require('./routes/product.routes');
const { connectConsumer } = require('./utils/kafka-consumer');

const app = express();
app.use(express.json());

// DB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Product Service DB connected'))
    .catch(err => console.error(err));

// Routes
app.use('/', productRoutes);

connectConsumer().catch(err => {
    console.error('❌ Error connecting Kafka Consumer:', err);
});

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
    console.log(`🚀 Product Service running on port ${PORT}`);
});
