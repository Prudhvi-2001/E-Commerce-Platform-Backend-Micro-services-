const createConsumer = require('./kafka.consumer');
const topicsConfig = require('./kafka.topics');

const initializeConsumers = async () => {
    for (const config of topicsConfig) {
        await createConsumer(config.topic, config.handler, config.groupId);
    }
};

module.exports = initializeConsumers;
