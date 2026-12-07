export default () => {
  const nodeEnv = process.env.NODE_ENV ?? 'development';
  const corsOrigins = (
    process.env.CORS_ORIGINS ?? 'http://localhost:3000,http://localhost:8081'
  )
    .split(',')
    .map((origin) => origin.trim());
  if (
    nodeEnv !== 'production' &&
    !corsOrigins.includes('http://localhost:8082')
  ) {
    corsOrigins.push('http://localhost:8082');
  }

  return {
    nodeEnv,
    port: Number(process.env.PORT ?? 4000),
    mongoUri: process.env.MONGODB_URI,
    corsOrigins,
    jwt: {
      accessSecret: process.env.JWT_ACCESS_SECRET,
      accessExpires: process.env.JWT_ACCESS_EXPIRES ?? '15m',
      refreshSecret: process.env.JWT_REFRESH_SECRET,
      refreshExpires: process.env.JWT_REFRESH_EXPIRES ?? '30d',
    },
  };
};
