const Item = require("../models/Item");
const cloudinary = require("../config/cloudinary");
const fs = require("fs");

const {
    getWeather,
    sendUploadEmail
} = require("../services/integrationService");

// ==================== CREATE ITEM ====================

const createItem = async (req, res) => {
    try {
        const { title, description } = req.body;

        if (!req.file) {
            return res.status(400).json({
                message: "File is required"
            });
        }

        const result = await cloudinary.uploader.upload(
            req.file.path,
            { folder: "droplive" }
        );

        const item = await Item.create({
            title,
            description,
            fileUrl: result.secure_url,
            publicId: result.public_id
        });

        req.app.get("io").emit("item_created", item);

        let emailSent = false;

        try {
            await sendUploadEmail(item);
            emailSent = true;
        } catch (error) {
            console.error("Email notification failed:", error.message);
        }

        res.status(201).json({
            message: "Item created successfully",
            item,
            emailSent
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    } finally {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
    }
};

// ==================== GET ITEMS ====================

const getItems = async (req, res) => {
    try {
        const items = await Item.find().sort({
            createdAt: -1
        });

        res.status(200).json({ items });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// ==================== DELETE ITEM ====================

const deleteItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        await cloudinary.uploader.destroy(item.publicId);

        await Item.findByIdAndDelete(req.params.id);

        req.app.get("io").emit("item_deleted", req.params.id);

        res.status(200).json({
            message: "Item deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// ==================== UPDATE ITEM ====================

const updateItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        const { title, description } = req.body;

        if (title !== undefined) {
            item.title = title;
        }

        if (description !== undefined) {
            item.description = description;
        }

        let oldPublicId;
        let newPublicId;

        if (req.file) {
            oldPublicId = item.publicId;

            const result = await cloudinary.uploader.upload(
                req.file.path,
                { folder: "droplive" }
            );

            newPublicId = result.public_id;
            item.fileUrl = result.secure_url;
            item.publicId = newPublicId;
        }

        try {
            await item.save();
        } catch (error) {
            if (newPublicId) {
                await cloudinary.uploader.destroy(newPublicId);
            }

            throw error;
        }

        if (oldPublicId) {
            await cloudinary.uploader.destroy(oldPublicId);
        }

        req.app.get("io").emit("item_updated", item);

        res.status(200).json({
            message: "Item updated successfully",
            item
        });
      } catch (error) {
        res.status(500).json({
            message: error.message
        });
    } finally {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
    }
};

// ==================== REAL-TIME REACTIONS ====================

const likeItem = async (req, res) => {
    try {
        const item = await Item.findByIdAndUpdate(
            req.params.id,
            { $inc: { likes: 1 } },
            { new: true }
        );

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        req.app.get("io").emit("item_liked", {
            itemId: item._id,
            likes: item.likes
        });

        res.status(200).json({
            message: "Item liked successfully",
            item
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// ==================== WEATHER INTEGRATION ====================

const getWeatherData = async (req, res) => {
    try {
        const weather = await getWeather();

        res.status(200).json(weather);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// ==================== EXPORTS ====================

module.exports = {
    createItem,
    getItems,
    deleteItem,
    updateItem,
    likeItem,
    getWeatherData
};  