const StatusStory = require("../models/StatusStory");
const { deleteStatusMedia } = require("./cloudinary");

async function cleanupExpiredStatuses() {
  const expiredStories = await StatusStory.find({
    expires_at: { $lte: new Date() },
  }).limit(50);

  for (const story of expiredStories) {
    if (story.media_public_id) {
      try {
        await deleteStatusMedia(story.media_public_id, story.media_type);
      } catch (error) {
        console.error(
          `Could not remove expired status media ${story._id}:`,
          error.message
        );
        continue;
      }
    }

    await story.deleteOne();
  }
}

module.exports = { cleanupExpiredStatuses };
