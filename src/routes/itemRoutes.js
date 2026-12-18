const express = require("express");
const router = express.Router();

const upload = require("../middlewares/upload");

const {
    createItem,
    getItems,
    deleteItem,
    updateItem,
    getWeatherData,
    likeItem
} = require("../controllers/itemController");

// ==================== WEATHER ====================

router.get("/weather", getWeatherData);

// ==================== MEDIA ITEMS ====================

router.get("/", getItems);
router.post("/", upload.single("file"), createItem);
router.put("/:id", upload.single("file"), updateItem);
router.delete("/:id", deleteItem);

// ==================== REACTIONS ====================

router.patch("/:id/like", likeItem);

module.exports = router;