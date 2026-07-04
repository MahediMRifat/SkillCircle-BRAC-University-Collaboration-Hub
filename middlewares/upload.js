// middlewares/upload.js
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const dest = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, dest),
  filename: (_req, file, cb) => {
    const ext = (file.originalname && path.extname(file.originalname)) || '';
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  if (!file.mimetype || file.mimetype.startsWith('image/')) return cb(null, true);
  cb(new Error('Only image files are allowed'));
};

module.exports = multer({ storage, fileFilter });
