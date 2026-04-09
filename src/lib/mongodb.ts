import { MongoClient } from "mongodb";
import { getRequiredEnv } from "@/lib/env";

declare global {
  // eslint-disable-next-line no-var
  var __mongoClient: MongoClient | undefined;
}

function createClient() {
  const uri = getRequiredEnv("MONGODB_URI");
  return new MongoClient(uri);
}

export function getMongoClient(): MongoClient {
  if (process.env.NODE_ENV === "development") {
    if (!global.__mongoClient) {
      global.__mongoClient = createClient();
    }
    return global.__mongoClient;
  }

  return createClient();
}

