import * as dotenv from "dotenv";
dotenv.config();

export const config = {
  headless: process.env.HEADLESS ? process.env.HEADLESS === "true" : false,
  slowMo: process.env.SLOW_MO ? Number(process.env.SLOW_MO) : 0,
  viewport: {
    width: Number(process.env.VIEWPORT_WIDTH) || 1600,
    height: Number(process.env.VIEWPORT_HEIGHT) || 900,
  },
  baseUrl: process.env.BASE_URL || "http://localhost:3000",
};
