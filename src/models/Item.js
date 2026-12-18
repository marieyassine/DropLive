const mongoose = require("mongoose");
const itemSchema = new mongoose.Schema(
    {  title: {
            type: String,
            required: true },
        description: {
            type: String },
        fileUrl: {
            type: String,
            required: true },
        publicId: {
            type: String,
            required: true },
        extraData: {
            type: String },
        likes: {
            type: Number,
            default: 0 } },
    { timestamps: true }
);

const Item = mongoose.model("Item", itemSchema);
module.exports = Item;