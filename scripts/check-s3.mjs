import 'dotenv/config';
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

const { AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_BUCKET_NAME } = process.env;
const ejemplos = ['', 'tu-access-key', 'tu-secret-key', 'nombre-del-bucket'];

const faltan = Object.entries({
  AWS_REGION,
  AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY,
  AWS_BUCKET_NAME,
}).filter(([, valor]) => !valor || ejemplos.includes(valor.trim()));

if (faltan.length > 0) {
  console.log('❌ Faltan o siguen con valor de ejemplo:', faltan.map(([k]) => k).join(', '));
  process.exit(1);
}

const s3 = new S3Client({
  region: AWS_REGION,
  credentials: { accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY },
});

const key = 'comics/_healthcheck/ping.txt';
const url = `https://${AWS_BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com/${key}`;

try {
  await s3.send(
    new PutObjectCommand({ Bucket: AWS_BUCKET_NAME, Key: key, Body: 'ok', ContentType: 'text/plain' }),
  );
  console.log('✅ 1/3 Escritura en S3 correcta');

  const respuesta = await fetch(url);
  console.log(
    respuesta.ok
      ? '✅ 2/3 Lectura pública correcta'
      : `⚠️ 2/3 La lectura pública falla (HTTP ${respuesta.status}): revisa la política del paso 2`,
  );

  await s3.send(new DeleteObjectCommand({ Bucket: AWS_BUCKET_NAME, Key: key }));
  console.log('✅ 3/3 Borrado correcto');
} catch (error) {
  console.log('❌', error.name, '-', error.message);
  process.exit(1);
}