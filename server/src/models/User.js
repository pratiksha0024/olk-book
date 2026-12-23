import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    bookId: { type: String, required: true }, // unique book id, e.g. OAK-0001
    slug: { type: String, required: true },
    qty: { type: Number, default: 1, min: 1 },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Only a bcrypt hash is stored, never the plain password
    passwordHash: { type: String, required: true },
    phone: { type: String, default: "" },
    cart: { type: [cartItemSchema], default: [] }, // the user's bag
    wishlist: { type: [String], default: [] }, // book slugs
    purchasedBooks: { type: [String], default: [] }, // bookIds the user owns
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.methods.toPublic = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    phone: this.phone,
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model("User", userSchema);
