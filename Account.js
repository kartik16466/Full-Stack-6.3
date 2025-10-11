const mongoose = require('mongoose');

const AccountSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  balance: { type: Number, required: true, min: 0 }
});

module.exports = mongoose.model('Account', AccountSchema);
