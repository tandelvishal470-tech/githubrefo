const express = require('express');
const jwt = require('jsonwebtoken');
const Payment = require('../models/Payment');

const router = express.Router();

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ error: 'Access denied' });
  try {
    const verified = jwt.verify(token, 'secretkey');
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid token' });
  }
};

// Send payment (Customer)
router.post('/send', verifyToken, async (req, res) => {
  if (req.user.role !== 'customer') return res.status(403).json({ error: 'Access denied' });
  const { amount, merchantId, paymentMethod } = req.body;
  try {
    const payment = new Payment({ customerId: req.user.id, merchantId, amount, paymentMethod });
    await payment.save();
    const io = req.app.get('io');
    io.to(merchantId).emit('newPayment', payment);
    res.json({ message: 'Payment sent', payment });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get payments for merchant
router.get('/merchant', verifyToken, async (req, res) => {
  if (req.user.role !== 'merchant') return res.status(403).json({ error: 'Access denied' });
  try {
    const payments = await Payment.find({ merchantId: req.user.id }).populate('customerId', 'username');
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update payment status (Merchant)
router.put('/:id', verifyToken, async (req, res) => {
  if (req.user.role !== 'merchant') return res.status(403).json({ error: 'Access denied' });
  const { status } = req.body;
  try {
    const payment = await Payment.findByIdAndUpdate(req.params.id, { status }, { new: true });
    const io = req.app.get('io');
    io.to(payment.customerId.toString()).emit('paymentUpdate', payment);
    res.json(payment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get payments for customer
router.get('/customer', verifyToken, async (req, res) => {
  if (req.user.role !== 'customer') return res.status(403).json({ error: 'Access denied' });
  try {
    const payments = await Payment.find({ customerId: req.user.id }).populate('merchantId', 'username');
    res.json(payments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;