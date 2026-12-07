
import { Queue } from "bullmq";
import IORedis from "ioredis";

export const redis = new IORedis(
  process.env.REDIS_URL!,
  {
    maxRetriesPerRequest: null,
  }
);

export const campaignQueue = new Queue(
  "shopwa-campaigns",
  {
    connection: redis,
  }
);
