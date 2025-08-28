import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import { v4 as uuidv4 } from "uuid";
import OpenAI from "openai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Import the actual parse function without running the debug code
const pdfParser = require("pdf-parse/lib/pdf-parse");

// Export a function that wraps the original
export async function parsePdf(pdfBuffer: Buffer): Promise<string> {
  try {
    const data = await pdfParser(pdfBuffer);
    return data;
  } catch (error) {
    console.error("Error parsing PDF:", error);
    throw error;
  }
}

const readOpenAI = async (coverLetterText: any, jobInfo: any) => {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const prompt = `Using the following resume and job description, generate a tailored cover letter.\n\nResume:\n${coverLetterText}\n\nJob Description:\n${jobInfo}\n\nCover Letter:`;
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }],
      max_completion_tokens: 500,
    });
    console.log("OpenAI response:", response.choices[0].message.content);
    return { coverLetter: response.choices[0].message.content };
  } catch (error) {
    console.error("OpenAI error:", error);
    throw new Error("OpenAI error");
  }
};

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const uploadedFiles = formData.getAll("resume");
    const jobInfo = formData.get("jobInfo")?.toString() || "";
    let fileName = "";
    let parsedText = "";

    if (uploadedFiles && uploadedFiles.length > 0) {
      const uploadedFile = uploadedFiles[0];
      if (uploadedFile instanceof File) {
        fileName = uuidv4();
        const tempFilePath = `/tmp/${fileName}.pdf`;
        const fileBuffer = Buffer.from(await uploadedFile.arrayBuffer());
        await fs.writeFile(tempFilePath, fileBuffer);

        try {
          const dataBuffer = await fs.readFile(tempFilePath);
          const pdfData = await parsePdf(dataBuffer);
          parsedText = pdfData;

          const response = await readOpenAI(parsedText, jobInfo);

          return NextResponse.json({ coverLetter: response.coverLetter });
        } catch (err) {
          console.error("PDF parsing error:", err);
          return NextResponse.json(
            { error: "Failed to parse PDF" },
            { status: 500 }
          );
        }
      } else {
        return NextResponse.json(
          { error: "Invalid file format" },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { error: "No resume file uploaded" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Server error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
