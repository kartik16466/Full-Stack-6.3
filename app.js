const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const Account = require('./models/Account');

const app = express();
app.use(bodyParser.json());

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/bankDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

// --------------------
// Initialize sample accounts (run once)
// --------------------
const initializeAccounts = async () => {
  const count = await Account.countDocuments();
  if (count === 0) {
    await Account.insertMany([
      { name: 'Alice', balance: 1000 },
      { name: 'Bob', balance: 500 }
    ]);
    console.log('Sample accounts created.');
  }
};
initializeAccounts();

// --------------------
// Transfer API
// --------------------
app.post('/transfer', async (req, res) => {
  const { from, to, amount } = req.body;

  if (!from || !to || !amount || amount <= 0) {
    return res.status(400).json({ message: 'Invalid request data' });
  }

  try {
    const sender = await Account.findOne({ name: from });
    const receiver = await Account.findOne({ name: to });

    if (!sender) return res.status(404).json({ message: 'Sender account not found' });
    if (!receiver) return res.status(404).json({ message: 'Receiver account not found' });
    if (sender.balance < amount) return res.status(400).json({ message: 'Insufficient balance' });

    // Update balances sequentially
    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save();
    await receiver.save();

    res.json({ message: `Transferred ${amount} from ${from} to ${to}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --------------------
// Get all accounts (for testing)
// --------------------
app.get('/accounts', async (req, res) => {
  const accounts = await Account.find();
  res.json(accounts);
});

// --------------------
// Start Server
// --------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
