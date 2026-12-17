import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    item: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    amount: { type: Number, required: true },
    paidTo: { type: String, default: '', trim: true },
    paymentMode: { type: String, default: 'UPI', trim: true },
    status: { type: String, default: 'Paid', trim: true },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

expenseSchema.index({ date: -1 });

export default mongoose.model('Expense', expenseSchema);
