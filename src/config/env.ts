import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

const databaseUrl = process.env.DATABASE_URL;
const jwtSecret = process.env.JWT_SECRET;

if (!databaseUrl) {
  throw new Error("Missing required environment variable: DATABASE_URL");
}

if (!jwtSecret) {
  throw new Error("Missing required environment variable: JWT_SECRET");
}

const config = {
  port: process.env.PORT || "5000",
  database_url: databaseUrl,
  jwt_secret: jwtSecret,
  jwt_expires_in: process.env.JWT_EXPIRES_IN || "7d",
};

export default config;
