require('dotenv').config();


// const  startConsumer  = require('./kafka/kafka.consumer');
const initializeConsumers = require('./kafka/kafka.init');

// startConsumer().catch(err => {
//     console.error('❌ Error connecting Kafka Consumer:', err);
// })

initializeConsumers()
    .then(() => console.log('✅ All Kafka consumers initialized'))
    .catch((err) => console.error('❌ Error initializing consumers:', err));
