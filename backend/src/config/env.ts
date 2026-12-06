// dotenv debe iniciarse antes que cualquier otro módulo que lea process.env
import { config } from 'dotenv';
config({ quiet: true });
import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  MONGO_URI: z.string().min(1, 'MONGO_URI es requerido'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET debe tener al menos 32 caracteres'),
  JWT_EXPIRES_IN: z.string().default('72h'),
  GOOGLE_CLIENT_ID: z.string().min(1, 'GOOGLE_CLIENT_ID es requerido'),
  CORS_ORIGIN: z.string().default('http://localhost:4200'),
  // Saltos de proxy de confianza para req.ip (límite de intentos por IP). Render define RENDER=true
  // y pone un proxy delante: sin esto todos los clientes comparten la IP del proxy y el límite.
  TRUST_PROXY: z.coerce
    .number()
    .int()
    .min(0)
    .default(process.env['RENDER'] ? 1 : 0),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Variables de entorno inválidas:');
  for (const issue of parsed.error.issues) {
    console.error(` - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;
