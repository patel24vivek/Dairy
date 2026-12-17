import mongoose from 'mongoose';

const milkSaleSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true }, // SALE-01
    customerId: { type: String, required: true, trim: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    month: { type: String, required: true }, // YYYY-MM
    milkType: { type: String, required: true },
    litres: { type: Number, required: true },
    rate: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    balanceDue: { type: Number, default: 0 },
    notes: { type: String, default: '' },
  },
  { timestamps: true }
);

milkSaleSchema.index({ month: 1, date: -1 });

export default mongoose.model('MilkSale', milkSaleSchema);
