import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

/*
    Publicadores pueden subir contendio y eliminar su contetenido
    administradores pueden subir su contendio y borrar contenido
*/

export const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? '',
  },
});

const bucket = process.env.AWS_BUCKET_NAME;
const region = process.env.AWS_REGION;

/*
    SUPUESTO (revisar cuando lleguen las llaves): bucket con lectura pública, igual que
    `cover`, que ya se guarda como URL directa.
*/

function publicUrl(key: string): string {
  return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
}

// Sube una página de capítulo (imagen) o el PDF del capítulo; regresa la URL pública final.
export async function uploadObject(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<string> {
  await s3.send(
    new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }),
  );
  return publicUrl(key);
}

// Borra un objeto a partir de su URL pública (la inversa de `publicUrl`).
export async function deleteObject(url: string): Promise<void> {
  const key = url.split('.amazonaws.com/')[1];
  if (!key) return;
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: decodeURIComponent(key) }));
}
