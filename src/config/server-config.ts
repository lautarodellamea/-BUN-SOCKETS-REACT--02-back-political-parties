export const SERVER_CONFIG = {
  port: Number(process.env.PORT) || 3100,
  defaultChannelName: process.env.DEFAULT_CHANNEL_NAME || "political-parties",
} as const;
