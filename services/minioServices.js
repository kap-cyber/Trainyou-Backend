require("dotenv").config();
const minioClient = require("../config/minio");
const { v4: uuidv4 } = require("uuid");

const uploadToMinio = async (file, folder) => {
  try {
    const ext = file.mimetype.split("/")[1];
    const fileName = `${folder}/${uuidv4()}.${ext}`;

    await minioClient.putObject(
      process.env.MINIO_BUCKET,
      fileName,
      file.buffer,
      {
        "Content-Type": file.mimetype,
      },
    );

    // return object key only
    return fileName;
  } catch (error) {
    console.error("Error uploading to MinIO:", error);
    // throw new Error("File upload failed");
  }
};

const getPresignedUrl = async (filePath, expiry = 60 * 60 * 24) => {
  try {
    const url = await minioClient.presignedGetObject(
      process.env.MINIO_BUCKET,
      filePath,
      expiry,
    );

    return url;
  } catch (error) {
    console.error("Error generating presigned URL:", error);
    throw new Error("Could not generate Presigned URL");
  }
};

const deleteFromMinio = async (oldImagePath) => {
  console.log(oldImagePath);
  try {
    if (!oldImagePath) {
      throw new Error("File path is required for deletion");
    }

    await minioClient.removeObject(process.env.MINIO_BUCKET, oldImagePath);

    // console.log("File deleted successfully:", oldImagePath);
  } catch (error) {
    console.error("Error deleting file from MinIO:", error.message);

    // Optional: handle specific MinIO errors
    if (error.code === "NoSuchKey") {
      console.log("File not found in bucket:", oldImagePath);
      return false;
    }

    throw new Error("File deletion failed");
  }
};

const uploadVoiceIntro = async (file, folder) => {
  try {
    
    if (!file || !file.buffer) {
      throw new Error("Invalid file");
    }

    const ext = file.mimetype.split("/")[1];

    const fileName = `${folder}/voice-intro.${ext}`;

    // 4. Upload to MinIO
    await minioClient.putObject(
      process.env.MINIO_BUCKET,
      fileName,
      file.buffer,
      {
        "Content-Type": file.mimetype,
      },
    );

    // 5. Return key
    return fileName;
  } catch (error) {
    console.error("uploadVoiceIntro Error:", error);
    throw new Error("Audio upload failed");
  }
};

module.exports = { uploadToMinio, getPresignedUrl, deleteFromMinio,uploadVoiceIntro };
