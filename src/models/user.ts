import mongoose, { Schema, Model } from "mongoose";
import fs from "fs";
import path from "path";
import { isUsingFallbackDb } from "@/lib/db";

export interface IUser {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "USER" | "ADMIN";
  createdAt?: Date;
  updatedAt?: Date;
}

// 1. Mongoose Schema & Model definition
const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
  },
  { timestamps: true }
);

export const MongooseUserModel: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

// 2. Local File Fallback (Ensures development works even without a local MongoDB service)
const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "users.json");

function ensureDataFile(): IUser[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify([]), "utf-8");
      return [];
    }
    const content = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(content || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users: IUser[]) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save users to fallback store:", err);
  }
}

// 3. Unified User Interface compatible with Mongoose query API
export const User = {
  findOne(query: { email?: string; _id?: string }) {
    if (!isUsingFallbackDb() && mongoose.connection.readyState === 1) {
      return MongooseUserModel.findOne(query);
    }

    const queryObj = {
      select(fields: string) {
        void fields;
        return queryObj;
      },
      async then<TResult1 = unknown, TResult2 = never>(
        onfulfilled?: ((value: unknown) => TResult1 | PromiseLike<TResult1>) | null,
        onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
      ) {
        try {
          const users = ensureDataFile();
          const normalizedEmail = query.email?.toLowerCase().trim();
          const found = users.find((u) => {
            if (normalizedEmail && u.email.toLowerCase() === normalizedEmail) return true;
            if (query._id && u._id === query._id) return true;
            return false;
          });

          if (!found) {
            return onfulfilled ? onfulfilled(null) : (null as TResult1);
          }

          const userObj = {
            _id: { toString: () => found._id },
            name: found.name,
            email: found.email,
            role: found.role,
            passwordHash: found.passwordHash,
          };

          return onfulfilled ? onfulfilled(userObj) : (userObj as unknown as TResult1);
        } catch (err) {
          if (onrejected) return onrejected(err);
          throw err;
        }
      },
    };

    return queryObj as unknown as ReturnType<typeof MongooseUserModel.findOne>;
  },

  async create(data: { name: string; email: string; passwordHash: string; role?: "USER" | "ADMIN" }) {
    if (!isUsingFallbackDb() && mongoose.connection.readyState === 1) {
      return MongooseUserModel.create(data);
    }

    const users = ensureDataFile();
    const newUser: IUser = {
      _id: "user_" + Date.now() + "_" + Math.random().toString(36).substring(2, 8),
      name: data.name,
      email: data.email.toLowerCase().trim(),
      passwordHash: data.passwordHash,
      role: data.role || "USER",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    users.push(newUser);
    saveUsers(users);

    return {
      _id: { toString: () => newUser._id },
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    };
  },

  async findById(id: string) {
    if (!isUsingFallbackDb() && mongoose.connection.readyState === 1) {
      return MongooseUserModel.findById(id);
    }

    const users = ensureDataFile();
    const found = users.find((u) => u._id === id);
    if (!found) return null;

    return {
      _id: { toString: () => found._id },
      name: found.name,
      email: found.email,
      role: found.role,
    };
  },

  async countDocuments() {
    if (!isUsingFallbackDb() && mongoose.connection.readyState === 1) {
      return MongooseUserModel.countDocuments();
    }
    return ensureDataFile().length;
  },

  async findAll() {
    if (!isUsingFallbackDb() && mongoose.connection.readyState === 1) {
      return MongooseUserModel.find({}).sort({ createdAt: -1 }).lean();
    }
    return ensureDataFile();
  },
};

export default User;
