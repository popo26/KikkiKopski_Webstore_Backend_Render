import { model, Schema, ObjectId } from "mongoose";

const schema = new Schema(
  {
    photos: [{}],
    price: { type: String, maxLength: 255 },
    materials: { type: String, maxLength: 255, required: true },
    title: { type: String, maxLength: 255, required: true },
    slug: {
      type: String,
      lowercase: true,
      unique: true,
    },
    description: {},
    testimonial_name: { type: String, maxLength: 255 },
    testimonial_role: { type: String, maxLength: 255 },
    testimonial_company: { type: String, maxLength: 255 },
    testimonial_description: {},
    postedBy: { type: ObjectId, ref: "User" },
    type: {
      type: String,
      default: "Other",
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default model("Project", schema);
