const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  learningPoints: { type: Number, default: 0, min: 0 },
  roadmapDone: { type: [String], default: [] },
  financialData: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Finance'
  }]
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
