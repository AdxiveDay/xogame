import type { Collection, Db, ObjectId } from "mongodb";
import { getMongoClient } from "@/lib/mongodb";

export type UserDoc = {
  _id: ObjectId;
  email: string;
  passwordHash: string;
  level: number;
  createdAt: Date;
  updatedAt: Date;
};

const DB_NAME = "xogame";
const USERS_COLLECTION = "users";

let cachedDb: Db | null = null;
let cachedUsers: Collection<UserDoc> | null = null;
let indexEnsured = false;

async function getDb(): Promise<Db> {
  if (cachedDb) return cachedDb;
  const client = getMongoClient();
  await client.connect();
  cachedDb = client.db(DB_NAME);
  return cachedDb;
}

export async function getUsersCollection(): Promise<Collection<UserDoc>> {
  if (cachedUsers) return cachedUsers;
  const db = await getDb();
  cachedUsers = db.collection<UserDoc>(USERS_COLLECTION);
  if (!indexEnsured) {
    indexEnsured = true;
    await cachedUsers.createIndex({ email: 1 }, { unique: true });
  }
  return cachedUsers;
}

export async function findUserByEmail(email: string): Promise<UserDoc | null> {
  const users = await getUsersCollection();
  return users.findOne({ email: email.toLowerCase().trim() });
}

export async function findUserById(userId: string): Promise<UserDoc | null> {
  const users = await getUsersCollection();
  const { ObjectId } = await import("mongodb");
  return users.findOne({ _id: new ObjectId(userId) });
}

export async function createUser(params: {
  email: string;
  passwordHash: string;
}): Promise<UserDoc> {
  const users = await getUsersCollection();
  const now = new Date();
  const email = params.email.toLowerCase().trim();
  const doc = {
    email,
    passwordHash: params.passwordHash,
    level: 1,
    createdAt: now,
    updatedAt: now,
  } satisfies Omit<UserDoc, "_id">;

  const result = await users.insertOne(doc as unknown as UserDoc);
  const created = await users.findOne({ _id: result.insertedId });
  if (!created) throw new Error("Failed to create user");
  return created;
}

export async function incrementUserLevel(userId: string): Promise<number> {
  const users = await getUsersCollection();
  const { ObjectId } = await import("mongodb");
  const result = await users.findOneAndUpdate(
    { _id: new ObjectId(userId) },
    { $inc: { level: 1 }, $set: { updatedAt: new Date() } },
    { returnDocument: "after", projection: { level: 1 }, includeResultMetadata: true }
  );
  const updated = result?.value;
  if (!updated) throw new Error("User not found");
  return updated.level;
}

