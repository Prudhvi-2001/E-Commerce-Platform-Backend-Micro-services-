const { addCart, getFromCart, updateTheQuantity, removeFromTheCart, clearTheCart, proceedTheCartCheckout } = require('../services/cart.service');

const addToCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { productId, quantity } = req.body;
        console.log("Adding to cart:", { userId, productId, quantity });
        const cart = await addCart(userId, productId, quantity);
        res.json(cart);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        console.log("Fetching cart for user:", userId);
        const cart = await getFromCart(userId);
        res.json(cart || { message: 'Cart is empty' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateQuantity = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { productId, quantity } = req.body;
        const cart = await updateTheQuantity(userId, productId, quantity);
        res.json(cart);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const removeFromCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { productId } = req.body;
        const cart = await removeFromTheCart(userId, productId);
        res.json(cart);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
const clearCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const cart = await clearTheCart(userId);
        res.json(cart);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const proceedCartCheckout = async(req, res) =>{
    try{
        const userId = req.user.userId
        const {  shippingAddress, billingAddress, couponCode } = req.body;
        const getCartItems = await proceedTheCartCheckout(userId, shippingAddress, billingAddress, couponCode, req.user.token);
        return res.json(getCartItems);
    }catch(err){
       res.status(500).json({ error: err.message });

    }
}

module.exports = {
    addToCart,
    getCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    proceedCartCheckout
}