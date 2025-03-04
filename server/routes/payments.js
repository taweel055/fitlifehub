const express = require('express');
const router = express.Router();
const { isAuthenticated, isAdmin } = require('../middleware/auth');

/**
 * @route   POST /api/payments/checkout
 * @desc    Process a payment checkout
 * @access  Private
 */
router.post('/checkout', isAuthenticated, async (req, res) => {
  try {
    const { planId, paymentMethod, couponCode } = req.body;
    
    if (!planId) {
      return res.status(400).json({ message: 'Plan ID is required' });
    }
    
    if (!paymentMethod) {
      return res.status(400).json({ message: 'Payment method is required' });
    }
    
    // In a real implementation, this would process the payment through a payment gateway
    // For now, we'll return a mock response
    
    // Mock plan data
    const plans = {
      '1': {
        id: '1',
        title: 'Beginner Strength Training',
        price: 29.99
      },
      '2': {
        id: '2',
        title: 'Intermediate Hypertrophy Program',
        price: 49.99
      },
      '3': {
        id: '3',
        title: 'Clean Eating Meal Plan',
        price: 39.99
      },
      '4': {
        id: '4',
        title: 'High-Protein Weight Loss Plan',
        price: 44.99
      },
      '5': {
        id: '5',
        title: 'Total Body Transformation',
        price: 79.99
      }
    };
    
    const plan = plans[planId];
    
    if (!plan) {
      return res.status(404).json({ message: 'Plan not found' });
    }
    
    // Apply discount if coupon code is provided
    let discount = 0;
    if (couponCode) {
      // Mock coupon validation
      if (couponCode === 'WELCOME10') {
        discount = plan.price * 0.1; // 10% discount
      } else if (couponCode === 'SUMMER20') {
        discount = plan.price * 0.2; // 20% discount
      } else {
        return res.status(400).json({ message: 'Invalid coupon code' });
      }
    }
    
    const totalAmount = plan.price - discount;
    
    // Mock payment processing
    const paymentResult = {
      success: true,
      transactionId: `txn_${Date.now()}`,
      amount: totalAmount,
      currency: 'USD',
      date: new Date(),
      paymentMethod,
      plan: {
        id: plan.id,
        title: plan.title,
        price: plan.price
      },
      discount,
      customer: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email
      }
    };
    
    res.status(200).json({
      message: 'Payment processed successfully',
      payment: paymentResult
    });
  } catch (err) {
    console.error('Error processing payment:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/payments/history
 * @desc    Get payment history for the authenticated user
 * @access  Private
 */
router.get('/history', isAuthenticated, async (req, res) => {
  try {
    // In a real implementation, this would fetch from a database
    // For now, we'll return a mock response
    const payments = [
      {
        id: 'txn_1234567890',
        amount: 29.99,
        currency: 'USD',
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        paymentMethod: 'card',
        plan: {
          id: '1',
          title: 'Beginner Strength Training',
          price: 29.99
        },
        discount: 0,
        status: 'completed'
      },
      {
        id: 'txn_0987654321',
        amount: 35.99,
        currency: 'USD',
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
        paymentMethod: 'paypal',
        plan: {
          id: '3',
          title: 'Clean Eating Meal Plan',
          price: 39.99
        },
        discount: 4.00,
        status: 'completed'
      }
    ];
    
    res.json({ payments });
  } catch (err) {
    console.error('Error fetching payment history:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/payments/:id
 * @desc    Get payment details by ID
 * @access  Private
 */
router.get('/:id', isAuthenticated, async (req, res) => {
  try {
    // In a real implementation, this would fetch from a database
    // For now, we'll return a mock response
    const payments = {
      'txn_1234567890': {
        id: 'txn_1234567890',
        amount: 29.99,
        currency: 'USD',
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        paymentMethod: 'card',
        cardDetails: {
          brand: 'Visa',
          last4: '4242',
          expiryMonth: 12,
          expiryYear: 2025
        },
        plan: {
          id: '1',
          title: 'Beginner Strength Training',
          price: 29.99
        },
        discount: 0,
        status: 'completed',
        customer: {
          id: req.user.id,
          name: req.user.name,
          email: req.user.email
        },
        billingAddress: {
          line1: '123 Main St',
          line2: 'Apt 4B',
          city: 'New York',
          state: 'NY',
          postalCode: '10001',
          country: 'US'
        },
        receipt: 'https://example.com/receipts/txn_1234567890.pdf'
      },
      'txn_0987654321': {
        id: 'txn_0987654321',
        amount: 35.99,
        currency: 'USD',
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
        paymentMethod: 'paypal',
        paypalDetails: {
          email: 'user@example.com',
          transactionId: 'PAY-1234567890ABCDEF'
        },
        plan: {
          id: '3',
          title: 'Clean Eating Meal Plan',
          price: 39.99
        },
        discount: 4.00,
        status: 'completed',
        customer: {
          id: req.user.id,
          name: req.user.name,
          email: req.user.email
        },
        billingAddress: {
          line1: '123 Main St',
          line2: 'Apt 4B',
          city: 'New York',
          state: 'NY',
          postalCode: '10001',
          country: 'US'
        },
        receipt: 'https://example.com/receipts/txn_0987654321.pdf'
      }
    };
    
    const payment = payments[req.params.id];
    
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    
    // Check if user is authorized to view this payment
    if (payment.customer.id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this payment' });
    }
    
    res.json({ payment });
  } catch (err) {
    console.error('Error fetching payment details:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   POST /api/payments/refund/:id
 * @desc    Process a refund for a payment
 * @access  Private (Admin only)
 */
router.post('/refund/:id', isAuthenticated, isAdmin, async (req, res) => {
  try {
    const { reason } = req.body;
    
    // In a real implementation, this would process the refund through a payment gateway
    // For now, we'll return a mock response
    
    res.json({
      message: 'Refund processed successfully',
      refund: {
        id: `ref_${Date.now()}`,
        paymentId: req.params.id,
        amount: 29.99, // This would be the actual payment amount
        currency: 'USD',
        date: new Date(),
        reason: reason || 'Customer request',
        status: 'completed'
      }
    });
  } catch (err) {
    console.error('Error processing refund:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/payments/admin/all
 * @desc    Get all payments (admin only)
 * @access  Private (Admin only)
 */
router.get('/admin/all', isAuthenticated, isAdmin, async (req, res) => {
  try {
    // In a real implementation, this would fetch from a database
    // For now, we'll return a mock response
    const payments = [
      {
        id: 'txn_1234567890',
        amount: 29.99,
        currency: 'USD',
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
        paymentMethod: 'card',
        plan: {
          id: '1',
          title: 'Beginner Strength Training'
        },
        customer: {
          id: 'user1',
          name: 'John Doe',
          email: 'john@example.com'
        },
        status: 'completed'
      },
      {
        id: 'txn_0987654321',
        amount: 35.99,
        currency: 'USD',
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
        paymentMethod: 'paypal',
        plan: {
          id: '3',
          title: 'Clean Eating Meal Plan'
        },
        customer: {
          id: 'user2',
          name: 'Jane Smith',
          email: 'jane@example.com'
        },
        status: 'completed'
      },
      {
        id: 'txn_5678901234',
        amount: 79.99,
        currency: 'USD',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        paymentMethod: 'card',
        plan: {
          id: '5',
          title: 'Total Body Transformation'
        },
        customer: {
          id: 'user3',
          name: 'Bob Johnson',
          email: 'bob@example.com'
        },
        status: 'completed'
      }
    ];
    
    res.json({ payments });
  } catch (err) {
    console.error('Error fetching all payments:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * @route   GET /api/payments/stats
 * @desc    Get payment statistics (admin only)
 * @access  Private (Admin only)
 */
router.get('/stats', isAuthenticated, isAdmin, async (req, res) => {
  try {
    // In a real implementation, this would calculate from a database
    // For now, we'll return a mock response
    const stats = {
      totalRevenue: 5678.45,
      monthlyRevenue: 1234.56,
      weeklyRevenue: 456.78,
      dailyRevenue: 123.45,
      totalTransactions: 189,
      monthlyTransactions: 42,
      weeklyTransactions: 12,
      dailyTransactions: 3,
      averageOrderValue: 30.05,
      topSellingPlans: [
        {
          id: '5',
          title: 'Total Body Transformation',
          sales: 45,
          revenue: 3599.55
        },
        {
          id: '2',
          title: 'Intermediate Hypertrophy Program',
          sales: 38,
          revenue: 1899.62
        },
        {
          id: '3',
          title: 'Clean Eating Meal Plan',
          sales: 32,
          revenue: 1279.68
        }
      ],
      revenueByMonth: [
        { month: 'Jan', revenue: 456.78 },
        { month: 'Feb', revenue: 567.89 },
        { month: 'Mar', revenue: 678.90 },
        { month: 'Apr', revenue: 789.01 },
        { month: 'May', revenue: 890.12 },
        { month: 'Jun', revenue: 901.23 },
        { month: 'Jul', revenue: 1012.34 },
        { month: 'Aug', revenue: 1123.45 },
        { month: 'Sep', revenue: 1234.56 },
        { month: 'Oct', revenue: 1345.67 },
        { month: 'Nov', revenue: 1456.78 },
        { month: 'Dec', revenue: 1567.89 }
      ]
    };
    
    res.json({ stats });
  } catch (err) {
    console.error('Error fetching payment statistics:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
