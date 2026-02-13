import { model, Schema, ObjectId } from "mongoose";

const schema = new Schema(
  {
    username: {
      type: String,
      trim: true,
      required: true,
      unique: true,
      lowercase: true,
    },
    name: {
      type: String,
      trim: true,
      default: "",
    },
    email: {
      type: String,
      trim: true,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      maxLength: 256,
    },
    photo: {},
    role: {
      type: [String],
      default: ["User"],
      enum: ["Admin", "User"],
    },
    resetCode: {
      type:String,
      default:"",
    },
  },
  { timestamps: true }
);

export default model("User", schema);
