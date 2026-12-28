const { AccessToken } = require("livekit-server-sdk");

function isLiveKitConfigured() {
  return Boolean(
    process.env.LIVEKIT_URL &&
      process.env.LIVEKIT_API_KEY &&
      process.env.LIVEKIT_API_SECRET
  );
}

async function createLiveKitToken({
  identity,
  name,
  roomName,
  canPublish,
}) {
  if (!isLiveKitConfigured()) {
    throw new Error("Live video is not configured. Add the LiveKit settings.");
  }

  const accessToken = new AccessToken(
    process.env.LIVEKIT_API_KEY,
    process.env.LIVEKIT_API_SECRET,
    { identity, name, ttl: "2h" }
  );

  accessToken.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish,
    canPublishData: false,
    canSubscribe: true,
  });

  return accessToken.toJwt();
}

module.exports = { createLiveKitToken, isLiveKitConfigured };
