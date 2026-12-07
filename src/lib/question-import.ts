import { parse } from "csv-parse/sync";
import type { AnswerChoice } from "@/lib/exam-store";

export type ImportedQuestion = {
  prompt: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: AnswerChoice | null;
  points: number;
  subject?: string;
};

const BASE_HEADERS = [
  "question",
  "option_a",
  "option_b",
  "option_c",
  "option_d",
  "answer",
  "points",
];

/** CSV UTF-8, one row per question. Subject is an optional final column. */
export function parseQuestionCsv(csv: string): ImportedQuestion[] {
  if (Buffer.byteLength(csv, "utf8") > 1024 * 1024) {
    throw new Error("CSV file must be 1 MB or smaller.");
  }

  let rows: string[][];
  try {
    rows = parse(csv, {
      bom: true,
      skip_empty_lines: true,
      relax_column_count: false,
      trim: true,
      max_record_size: 30000,
    });
  } catch {
    throw new Error(
      "Invalid CSV syntax or inconsistent column count. Save as UTF-8 CSV and use the template."
    );
  }

  if (rows.length < 2 || rows.length > 501) {
    throw new Error("Provide between 1 and 500 question rows.");
  }

  const header = rows[0].map((value) => value.toLowerCase());
  const hasSubjectColumn =
    header.length === BASE_HEADERS.length + 1 &&
    header[header.length - 1] === "subject";
  const validBaseHeader =
    header.length === BASE_HEADERS.length &&
    BASE_HEADERS.every((value, index) => header[index] === value);
  const validExtendedHeader =
    hasSubjectColumn &&
    BASE_HEADERS.every((value, index) => header[index] === value);

  if (!validBaseHeader && !validExtendedHeader) {
    throw new Error(
      "CSV header must match the downloaded template exactly; the optional subject column must be last."
    );
  }

  return rows.slice(1).map((row, i) => {
    const [prompt, optionA, optionB, optionC, optionD, rawAnswer, rawPoints, rawSubject] = row;
    if ([prompt, optionA, optionB, optionC, optionD].some((value) => !value || value.length > 5000)) {
      throw new Error(
        `Row ${i + 2}: question and all four options are required (maximum 5,000 characters each).`
      );
    }

    const answer = rawAnswer.toUpperCase();
    if (answer && !["A", "B", "C", "D"].includes(answer)) {
      throw new Error(`Row ${i + 2}: answer must be A, B, C, D, or blank.`);
    }

    const points = rawPoints === "" ? 1 : Number(rawPoints);
    if (!Number.isInteger(points) || points < 1 || points > 100) {
      throw new Error(`Row ${i + 2}: points must be an integer from 1 to 100.`);
    }

    const subject = rawSubject?.trim() || undefined;
    if (subject && subject.length > 80) {
      throw new Error(`Row ${i + 2}: subject must be 80 characters or fewer.`);
    }

    return {
      prompt,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption: (answer || null) as AnswerChoice | null,
      points,
      subject,
    };
  });
}
