import multer from "multer";
import { getCloudinary } from "../config/cloudinary";

declare global {
  namespace Express.Multer {
    interface File {
      location?: string;
      publicId?: string;
    }
  }
}

const storage: multer.StorageEngine = {
  _handleFile(_req, file, callback) {
    try {
      let completed = false;
      const finish: typeof callback = (error, info) => {
        if (completed) return;
        completed = true;
        callback(error, info);
      };
      const stream = getCloudinary().uploader.upload_stream(
        { folder: process.env.CLOUDINARY_UPLOAD_FOLDER || "oxford", resource_type: "image" },
        (error, result) => {
          if (error || !result) return finish(error || new Error("Cloudinary upload failed"));
          finish(null, { location: result.secure_url, publicId: result.public_id });
        },
      );
      stream.on("error", (error) => finish(error));
      file.stream.on("error", (error) => stream.destroy(error));
      file.stream.pipe(stream);
    } catch (error) {
      callback(error as Error);
    }
  },
  _removeFile(_req, file, callback) {
    const publicId = file.publicId;
    if (!publicId) return callback(null);
    try {
      getCloudinary().uploader.destroy(publicId).then(() => callback(null), callback);
    } catch (error) {
      callback(error as Error);
    }
  },
};

export const upload = multer({ storage });
