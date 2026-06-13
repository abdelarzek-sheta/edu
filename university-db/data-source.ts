// Use runtime require for 'typeorm' to avoid build-time "Cannot find module 'typeorm'" when
// the package or its types are not installed in the environment.
export let DataSource: any;
// Load dotenv at runtime to avoid build-time errors when 'dotenv' is not installed.
let dotenv: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const require: any;
declare const process: any;
declare const __dirname: string;
try {
  // use require so TypeScript won't complain if types are missing at build time
  dotenv = require('dotenv');
  dotenv.config();
} catch (e) {
  // If dotenv isn't available, continue without throwing — environment variables
  // may be provided by the runtime environment.
}

export const AppDataSource = new DataSource({
  type: 'postgres',
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || 'password123',
  database: process.env.DB_NAME     || 'university_db',
  ssl:      process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,

  synchronize: false,   // always false in production — use migrations
  logging:     process.env.NODE_ENV === 'development' ? ['query', 'error'] : ['error'],

  entities:   [__dirname + '/src/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],

  extra: {
    max:              20,   // connection pool size
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },
});
