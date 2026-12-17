import mongoose from 'mongoose';

const milkLogSchema = new mongoose.Schema(
  {
    animalType: {
      type: String,
      enum: ['buffalo', 'cow'],
      required: true,
    },
    srNo: { type: Number, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    month: { type: String, required: true }, // YYYY-MM
    dayNumber: { type: Number, required: true },
    morningMilk: { type: Number, default: null },
    morningFat: { type: Number, default: null },
    eveningMilk: { type: Number, default: null },
    eveningFat: { type: Number, default: null },
    ratePerLiter: { type: Number, required: true, default: 84 },
    isPending: { type: Boolean, default: false },
  },
  { timestamps: true }
);

milkLogSchema.index({ animalType: 1, date: 1 }, { unique: true });

export default mongoose.model('MilkLog', milkLogSchema);
