const multer = require("multer");

const ALLOWED = [".pdf", ".docx", ".txt", ".md"];

// Files stay in memory: they are parsed, chunked and embedded, then discarded.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    const name = file.originalname.toLowerCase();
    if (ALLOWED.some((ext) => name.endsWith(ext))) return cb(null, true);
    cb(Object.assign(new Error("Only PDF, DOCX, TXT and MD files are allowed"), { status: 400 }));
  },
});

module.exports = upload;
