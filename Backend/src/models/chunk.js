const mongoose = require("mongoose");
const { Schema } = mongoose;

const chunkSchema = new Schema({
  documentId: { type: Schema.Types.ObjectId, ref: "document", required: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: "user", required: true },
  text: { type: String, required: true },
  page: { type: Number, default: 1 },
  index: { type: Number, required: true },
  embedding: { type: [Number], required: true },
});

const Chunk = mongoose.model("chunk", chunkSchema);
module.exports = Chunk;
