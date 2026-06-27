const Transaction = require('../models/Transaction');

// GET /api/transactions
// Returns all transactions belonging to the logged in user, newest first.
// Optional query params: type=income|expense, category=, from=, to=
const getTransactions = async (req, res, next) => {
  try {
    const { type, category, from, to } = req.query;
    const filter = { user: req.user._id };

    if (type) filter.type = type;
    if (category) filter.category = category;
    if (from || to) {
      filter.date = {};
      if (from) filter.date.$gte = new Date(from);
      if (to) filter.date.$lte = new Date(to);
    }

    const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 });
    res.json({ transactions });
  } catch (error) {
    next(error);
  }
};

// GET /api/transactions/:id
const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found');
    }
    res.json({ transaction });
  } catch (error) {
    next(error);
  }
};

// POST /api/transactions
const createTransaction = async (req, res, next) => {
  try {
    const { type, amount, category, description, date } = req.body;

    if (!type || !amount || !category) {
      res.status(400);
      throw new Error('Type, amount and category are required');
    }
    if (!['income', 'expense'].includes(type)) {
      res.status(400);
      throw new Error('Type must be either "income" or "expense"');
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      type,
      amount,
      category,
      description,
      date: date || Date.now(),
    });

    res.status(201).json({ transaction });
  } catch (error) {
    next(error);
  }
};

// PUT /api/transactions/:id
const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user._id });
    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found');
    }

    const { type, amount, category, description, date } = req.body;
    if (type) transaction.type = type;
    if (amount !== undefined) transaction.amount = amount;
    if (category) transaction.category = category;
    if (description !== undefined) transaction.description = description;
    if (date) transaction.date = date;

    await transaction.save();
    res.json({ transaction });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/transactions/:id
const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found');
    }
    res.json({ message: 'Transaction deleted', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
};
