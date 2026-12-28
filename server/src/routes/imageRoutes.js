const express = require("express");
const authenticateToken = require("../middleware/authMiddleware");
const imageUpload = require("../middleware/imageUpload");
const {
  deleteImageForUser,
  listImages,
  listMyImages,
  uploadImageForUser,
} = require("../controllers/imageController");

const router = express.Router();

router.get("/", listImages);
router.get("/mine", authenticateToken, listMyImages);
router.post(
  "/upload",
  authenticateToken,
  imageUpload.single("image"),
  uploadImageForUser
);
router.delete("/:imageId", authenticateToken, deleteImageForUser);

module.exports = router;
