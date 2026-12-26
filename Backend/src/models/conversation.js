const mongoose = require("mongoose");
const { Schema } = mongoose;

const sourceSchema = new Schema(
  {
    id: Number,
    page: Number,
    score: Number,
    text: String,
  },
  { _id: false }
);

const messageSchema = new Schema(
  {
    role: { type: String, enum: ["user", "model"], required: true },
    text: { type: String, required: true },
    sources: { type: [sourceSchema], default: undefined }, // only answers have sources
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

// One conversation per user and document. "New chat" deletes it.
const conversationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "user", required: true },
    documentId: { type: Schema.Types.ObjectId, ref: "document", required: true },
    messages: [messageSchema],
  },
  { timestamps: true }
);

conversationSchema.index({ userId: 1, documentId: 1 }, { unique: true });

const Conversation = mongoose.model("conversation", conversationSchema);
module.exports = Conversation;
