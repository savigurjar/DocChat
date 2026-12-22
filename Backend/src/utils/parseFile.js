const pdfParse = require("pdf-parse/lib/pdf-parse.js");
const mammoth = require("mammoth");

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });

// Returns an array of pages: [{ page: 1, text: "..." }, ...]
// DOCX and TXT have no real pages, so they come back as a single page.
const parseFile = async (file) => {
  const { buffer, mimetype, originalname } = file;
  const name = originalname.toLowerCase();

  if (mimetype === "application/pdf" || name.endsWith(".pdf")) {
    const pages = [];
    try {
      await pdfParse(buffer, {
        pagerender: async (pageData) => {
          const content = await pageData.getTextContent();
          const text = content.items.map((item) => item.str).join(" ");
          pages.push(text);
          return text;
        },
      });
    } catch (err) {
      throw badRequest("Could not read this PDF. It may be corrupted, encrypted or a scan.");
    }
    return pages.map((text, i) => ({ page: i + 1, text }));
  }

  if (name.endsWith(".docx")) {
    try {
      const { value } = await mammoth.extractRawText({ buffer });
      return [{ page: 1, text: value }];
    } catch (err) {
      throw badRequest("Could not read this DOCX file.");
    }
  }

  if (mimetype === "text/plain" || name.endsWith(".txt") || name.endsWith(".md")) {
    return [{ page: 1, text: buffer.toString("utf-8") }];
  }

  throw badRequest("Unsupported file type. Upload a PDF, DOCX or TXT file.");
};

module.exports = parseFile;
