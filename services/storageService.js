const fs = require("fs");
const {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} = require("@aws-sdk/client-s3");

const r2Client = require("../config/r2");

async function uploadFile(file) {
  const fileContent = fs.createReadStream(file.path);

  const result = await r2Client.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: `uploads/${file.filename}`,
      Body: fileContent,
      ContentType: file.detectedMimeType,
    }),
  );

  return {
    key: `uploads/${file.filename}`,
    etag: result.ETag,
  };
}

async function deleteFile(key) {
  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
    }),
  );
}

async function getFile(key) {
  const result = await r2Client.send(
    new GetObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
    }),
  );

  return result;
}

module.exports = {
  uploadFile,
  getFile,
  deleteFile,
};