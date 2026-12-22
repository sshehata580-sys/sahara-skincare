const fs = require("fs");
const path = require("path");
const multer = require("multer");

const uploadsFolder = "uploads";

const allowedTypes = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp"
};

const storage = multer.diskStorage({
    destination: uploadsFolder,
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueName + allowedTypes[file.mimetype]);
    }
});

const fileFilter = (req, file, cb) => {
    if (allowedTypes[file.mimetype]) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, PNG and WEBP images are allowed"));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10 MB
});

const uploadImage = (req, res, next) => {
    upload.single("image")(req, res, (error) => {
        if (!error) return next();

        const message =
            error.code === "LIMIT_FILE_SIZE"
                ? "The image must be smaller than 10 MB"
                : error.message;
        res.status(400).json({ message });
    });
};

const deleteImage = async (image) => {
    if (!image) return;
    try {
        await fs.promises.unlink(path.join(uploadsFolder, path.basename(image)));
    } catch (error) {
        console.error("Could not delete image:", error.message);
    }
};

module.exports = { uploadImage, deleteImage };
