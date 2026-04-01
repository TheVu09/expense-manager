import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralized environment configuration.
 * Fails fast in production if critical vars are missing.
 */
function required(name, value) {
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  db: {
    host: required('DB_HOST', process.env.DB_HOST),
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: required('DB_USER', process.env.DB_USER),
    password: process.env.DB_PASSWORD ?? '',
    database: required('DB_NAME', process.env.DB_NAME),
  },
};
