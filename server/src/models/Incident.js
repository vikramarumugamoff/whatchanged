import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema({
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Service",
    required: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 2000,
  },
  severity: {
    type: String,
    required: true,
    enum: ["low", "medium", "high", "critical"],
  },
  status: {
    type: String,
    required: true,
    enum: ["open", "investigating", "resolved"],
    default: "open",
  },
  cause: {
    type: String,
    trim: true,
    maxlength: 2000,
    default: "",
  },
  startedAt: {
    type: Date,
    required: true,
    default: Date.now,
  },
});

export default mongoose.model("Incident", incidentSchema);
