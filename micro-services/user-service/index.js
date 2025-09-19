require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const userRoutes = require('./routes/user.route');
const { connectProducer } = require('./utils/kafka.consumer')
const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected for User Service'))
  .catch((err) => console.error(err));

app.use('/', userRoutes);

//connect the kafka provider
connectProducer().catch(err => {
    console.error('❌ Error connecting Kafka Provider:', err);
})
app.listen(5001, () => console.log('User Service listening on port 5001'));
