import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
      unique: true,
    },
    dependsOn: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
        validate: {
          validator(value) {
            return !this._id || !value.equals(this._id);
          },
          message: "A service cannot depend on itself",
        },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Service", serviceSchema);
