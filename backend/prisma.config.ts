import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Use DIRECT_URL (session pooler port 5432) for schema pushes & migrations on Supabase
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? '',
  },
});

