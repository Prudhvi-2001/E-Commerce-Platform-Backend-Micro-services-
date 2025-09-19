const SALT_ROUNDS = 12;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_TIME = 15 * 60 * 1000;

module.exports = {
    SALT_ROUNDS,
    MAX_LOGIN_ATTEMPTS,
    LOCK_TIME,
};