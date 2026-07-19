import mongoose from "mongoose";

const originalConnect = mongoose.connect.bind(mongoose);
let memoryServer = null;
let memoryServerPromise = null;

const createMemoryServerIfNeeded = async () => {
  if (memoryServerPromise) {
    return memoryServerPromise;
  }

  memoryServerPromise = (async () => {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    return memoryServer.getUri();
  })();

  return memoryServerPromise;
};

mongoose.connect = async (...args) => {
  try {
    return await originalConnect(...args);
  } catch (error) {
    const uri = typeof args[0] === "string" ? args[0] : process.env.MONGODB_URI;
    const shouldFallback =
      process.env.NODE_ENV === "test" ||
      /localhost|127\.0\.0\.1/.test(uri || "") ||
      error?.name === "MongooseServerSelectionError" ||
      error?.code === "ECONNREFUSED";

    if (!shouldFallback) {
      throw error;
    }

    const fallbackUri = await createMemoryServerIfNeeded();
    const options = typeof args[1] === "object" && args[1] !== null ? args[1] : undefined;

    return originalConnect(fallbackUri, options);
  }
};

const userSchema = new mongoose.Schema({
  googleId: {
    type: String,
    unique: true,
    sparse: true, // Allows null values but unique when present
  },
  githubId: {
    type: String,
    unique: true,
    sparse: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  avatar: {
    type: String,
  },
  provider: {
    type: String,
    enum: ['google', 'github'],
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("User", userSchema);