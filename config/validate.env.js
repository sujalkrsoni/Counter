import dotenv from "dotenv";
import Joi from "joi";
import { fileURLToPath } from "url"; 
import { dirname,resolve } from "path";

// Get current file's directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Configure dotenv with path relative to project root
dotenv.config({ path: resolve(__dirname, "../.env") });

// Define schema for required env vars
const envSchema = Joi.object({
  PORT: Joi.number().default(3000),
  NODE_ENV: Joi.string().valid("development", "production", "test").default("development"),
}).unknown(true); // allow extra vars

// Validate
const { value: envVars, error } = envSchema.validate(process.env);

if (error) {
  throw new Error(`❌ Env validation error: ${error.message}`);
}

// Export validated config
export default {
  port: envVars.PORT,
  env: envVars.NODE_ENV,
};
