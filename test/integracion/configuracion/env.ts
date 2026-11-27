// Variables de prueba. Se importa ANTES que cualquier módulo del backend porque
// config/env.ts las valida al cargarse. No son credenciales reales.
process.env['NODE_ENV'] = 'test';
process.env['MONGO_URI'] = 'mongodb://127.0.0.1:27017/dondo_test';
process.env['JWT_SECRET'] = 'secreto-solo-para-pruebas-de-integracion-0000';
process.env['GOOGLE_CLIENT_ID'] = 'cliente-de-prueba';
