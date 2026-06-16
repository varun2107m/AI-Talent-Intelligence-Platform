import fs from "fs";
import mammoth from "mammoth";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

export const extractTextFromFile = async (file) => {
  const filePath = file.path;
  const fileName = file.originalname.toLowerCase();

  if (fileName.endsWith(".pdf")) {
    return await extractPdfText(filePath);
  }

  if (fileName.endsWith(".docx")) {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  }

  if (fileName.endsWith(".txt")) {
    return fs.readFileSync(filePath, "utf8");
  }

  throw new Error("Unsupported file format. Upload PDF, DOCX, or TXT only.");
};

const extractPdfText = async (filePath) => {
  const data = new Uint8Array(fs.readFileSync(filePath));

  const loadingTask = pdfjsLib.getDocument({
    data,
    useWorkerFetch: false,
    isEvalSupported: false,
    disableFontFace: true
  });

  const pdf = await loadingTask.promise;
  let fullText = "";

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();

    const pageText = content.items
      .map((item) => item.str)
      .join(" ");

    fullText += pageText + "\n";
  }

  return fullText.trim();
};
