import mammoth from "mammoth";
import { extractText, getDocumentProxy } from "unpdf";
import { UserError } from "./errors.ts";

/** Turns an uploaded PDF, DOCX or TXT file into plain text. The file stays in memory only. */
export async function readCv(fileName: string, data: Buffer): Promise<string> {
  const extension = fileName.toLowerCase().split(".").pop();
  let text: string;
  try {
    if (extension === "pdf") {
      const pdf = await getDocumentProxy(new Uint8Array(data));
      text = (await extractText(pdf, { mergePages: true })).text;
    } else if (extension === "docx") {
      text = (await mammoth.extractRawText({ buffer: data })).value;
    } else if (extension === "txt") {
      text = data.toString("utf8");
    } else {
      throw new UserError(415, "Please upload a PDF, DOCX or TXT file.");
    }
  } catch (error) {
    if (error instanceof UserError) throw error;
    throw new UserError(422, "This file could not be read. Try another format or paste the text.");
  }
  if (!text.trim()) {
    throw new UserError(422, "No text was found in this file. Scanned CVs need to be pasted as text.");
  }
  return text.trim();
}
