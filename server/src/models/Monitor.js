import mongoose from 'mongoose';

export const HISTORY_LIMIT = 20;
export const STATUSES = ['UP', 'DOWN', 'PENDING'];

const checkSchema = new mongoose.Schema(
  {
    status: { type: String, enum: STATUSES, required: true },
    responseTime: { type: Number, required: true },
    timestamp: { type: Date, required: true },
  },
  { _id: false },
);

const monitorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    url: { type: String, required: true, trim: true, maxlength: 2048 },
    status: { type: String, enum: STATUSES, default: 'PENDING' },
    responseTime: { type: Number, default: 0 },
    lastChecked: { type: Date },
    history: { type: [checkSchema], default: [] },
  },
  { timestamps: true },
);

export const Monitor = mongoose.model('Monitor', monitorSchema);
