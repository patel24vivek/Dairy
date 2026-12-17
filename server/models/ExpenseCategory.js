import mongoose from 'mongoose';

const expenseCategorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    label: { type: String, required: true, trim: true },
    sublabel: { type: String, default: 'કસ્ટમ કેટેગરી', trim: true },
    isCustom: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('ExpenseCategory', expenseCategorySchema);
