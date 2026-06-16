import mongoose from "mongoose";

const wasteReportSchema = new mongoose.Schema({
  wasteType: {
    type: String,
    required: true,
    enum: ['plastic', 'organic', 'electronic', 'hazardous', 'construction', 'other']
  },
  description: {
    type: String,
    required: true
  },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: { type: String, required: true }
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  wasteImage: {
    type: String, // URL/Path to stored image
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'in-progress', 'resolved', 'closed'],
    default: 'pending'
  },
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  worker: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  anonymous: {
    type: Boolean,
    default: false
  },
  resolvedAt: {
    type: Date,
    default: null
  }
}, { timestamps: true });

export default mongoose.model("WasteReport", wasteReportSchema);
