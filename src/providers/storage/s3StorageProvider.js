const path = require("path");
const fs = require("fs");
const { S3Client, PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const env = require("../../config/env");

const s3Client = new S3Client({
  region: env.storage.s3Region,
  credentials: {
    accessKeyId: env.storage.s3AccessKeyId,
    secretAccessKey: env.storage.s3SecretAccessKey,
  },
});

async function uploadFile(localPath, key, contentType) {
  const body = fs.createReadStream(localPath);
  await s3Client.send(
    new PutObjectCommand({
      Bucket: env.storage.s3Bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );

  return key;
}

async function getSignedFileUrl(key, expiresInSeconds = 3600) {
  const command = new GetObjectCommand({
    Bucket: env.storage.s3Bucket,
    Key: key,
  });

  return getSignedUrl(s3Client, command, { expiresIn: expiresInSeconds });
}

async function saveUpload(tempPath, targetFileName) {
  const key = path.posix.join("uploads", targetFileName);
  await uploadFile(tempPath, key, "application/pdf");
  const publicUrl = await getSignedFileUrl(key);
  return { key, publicUrl };
}

async function saveAudio(tempPath, targetFileName) {
  const key = path.posix.join("audio", targetFileName);
  await uploadFile(tempPath, key, "audio/mpeg");
  const publicUrl = await getSignedFileUrl(key, 60 * 60 * 24);
  return { key, publicUrl };
}

module.exports = {
  saveUpload,
  saveAudio,
  getSignedFileUrl,
};
