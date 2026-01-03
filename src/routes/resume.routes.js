const express = require("express");
const router = express.Router();
const uploadcontroller = require("../controller/resume.controller");
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/resume'),
    filename: (req, file, cb) => {
        cb(null, 'uploads-' + Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

module.exports = (app) => {

    router.post("/upload", upload.single('resume'), uploadcontroller.upload);

    app.use("/api/resume", router);
};