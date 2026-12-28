const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const { likeImage, unlikeImage } = require("../controllers/likeController");

const router = express.Router();

router.post("/images/:imageId/likes", authenticateToken, likeImage);
router.delete("/images/:imageId/likes", authenticateToken, unlikeImage);

module.exports = router;
