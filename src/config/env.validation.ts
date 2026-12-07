import Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development'),
  PORT: Joi.number().port().default(4000),
  MONGODB_URI: Joi.string().required(),
  JWT_ACCESS_SECRET: Joi.string().min(32).required(),
  JWT_ACCESS_EXPIRES: Joi.string().default('15m'),
  JWT_REFRESH_SECRET: Joi.string().min(32).required(),
  JWT_REFRESH_EXPIRES: Joi.string().default('30d'),
  CORS_ORIGINS: Joi.string().default(
    'http://localhost:3000,http://localhost:8081,http://localhost:8082',
  ),
  STORAGE_PROVIDER: Joi.string()
    .valid('local', 's3', 'cloudinary')
    .default('local'),
});
