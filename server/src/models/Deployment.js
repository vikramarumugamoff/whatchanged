import mongoose from "mongoose";

const deploymentSchema = new mongoose.Schema({
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Service",
    required: true,
  },
  version: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 100,
  },
  environment: {
    type: String,
    required: true,
    enum: ["development", "staging", "production"],
  },
  deployedBy: {
    type: String,
    required: true,
    trim: true,
    minlength: 1,
    maxlength: 120,
  },
  deployedAt: {
    type: Date,
    required: true,
    default: Date.now,
  },
});

export default mongoose.model("Deployment", deploymentSchema);
