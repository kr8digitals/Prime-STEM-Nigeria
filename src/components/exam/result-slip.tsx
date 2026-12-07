"use client";

import { Award, CheckCircle2, Printer, ShieldCheck, XCircle } from "lucide-react";

export interface ResultCandidate {
  fullName: string;
  email: string;
  schoolName: string;
  classLevel: string;
}

export interface ResultExam {
  title: string;
  competitionLabel: string;
  category?: string;
  passMarkPercent: number;
}

export interface ResultAttempt {
  id: string;
  status: string;
  submittedAt: string | null;
  score: number | null;
  maxScore: number | null;
  percentage: number | null;
}

export interface ResultQuestion {
  questionNumber: number;
  prompt: string;
  selectedOption: "A" | "B" | "C" | "D" | null;
  selectedAnswer: string | null;
  correctOption: "A" | "B" | "C" | "D";
  correctAnswer: string;
  explanation: string;
  points: number;
  earnedPoints: number;
  isCorrect: boolean;
}

interface OfficialResultSlipProps {
  candidate: ResultCandidate;
  exam: ResultExam;
  attempt: ResultAttempt;
  questionBreakdown: ResultQuestion[];
}

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(date);
}

export default function OfficialResultSlip({
  candidate,
  exam,
  attempt,
  questionBreakdown,
}: OfficialResultSlipProps) {
  const percentage = Math.max(0, Math.min(100, attempt.percentage ?? 0));
  const passed = percentage >= exam.passMarkPercent;
  const correctCount = questionBreakdown.filter((question) => question.isCorrect).length;
  const unansweredCount = questionBreakdown.filter(
    (question) => question.selectedOption === null
  ).length;
  const resultReference = attempt.id.slice(0, 8).toUpperCase();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <article className="result-print-sheet overflow-hidden rounded-[2rem] border border-slate-200 bg-white text-slate-900 shadow-2xl shadow-slate-950/15">
        <div className="relative overflow-hidden bg-[#10214B] px-6 py-7 text-white sm:px-10 sm:py-9">
          <div className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full border-[38px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-32 right-28 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 to-blue-500 text-[#10214B] shadow-lg shadow-cyan-950/30">
                <Award className="h-8 w-8" />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.22em] text-cyan-200">
                  Prime STEM Nigeria
                </p>
                <p className="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-white/65">
                  Examination Board · Official Candidate Record
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
              <div className="text-left sm:text-right">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/25 bg-emerald-300/10 px-3 py-1.5 text-[0.65rem] font-black uppercase tracking-[0.16em] text-emerald-200">
                  <ShieldCheck className="h-3.5 w-3.5" /> Official · Released
                </span>
                <p className="mt-2 font-mono text-[0.65rem] text-white/55">
                  Record ref. PSN-{resultReference}
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="result-no-print inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-extrabold text-[#10214B] shadow-lg transition hover:bg-cyan-50 focus:outline-none focus:ring-4 focus:ring-white/30"
                aria-label="Print official examination result"
              >
                <Printer className="h-4 w-4" /> Print result
              </button>
            </div>
          </div>

          <div className="relative mt-8 border-t border-white/10 pt-6 sm:mt-9 sm:pt-7">
            <p className="text-[0.68rem] font-extrabold uppercase tracking-[0.2em] text-cyan-200">
              Candidate result statement
            </p>
            <h1 className="mt-2 max-w-3xl text-2xl font-black leading-tight sm:text-3xl">
              {exam.title}
            </h1>
            <p className="mt-2 text-sm font-medium text-white/70">
              {exam.competitionLabel}
              {exam.category ? ` · ${exam.category}` : ""}
            </p>
          </div>
        </div>

        <div className="space-y-7 px-5 py-6 sm:px-10 sm:py-9">
          <section aria-labelledby="result-candidate-heading">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2
                id="result-candidate-heading"
                className="text-xs font-black uppercase tracking-[0.16em] text-slate-500"
              >
                Candidate details
              </h2>
              <span className="text-[0.68rem] font-semibold text-slate-400">
                Submitted {formatDate(attempt.submittedAt)} WAT
              </span>
            </div>
            <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 sm:p-5">
              <div>
                <p className="text-[0.64rem] font-extrabold uppercase tracking-wider text-slate-400">
                  Full name
                </p>
                <p className="mt-1 text-sm font-extrabold text-slate-900">
                  {candidate.fullName}
                </p>
              </div>
              <div>
                <p className="text-[0.64rem] font-extrabold uppercase tracking-wider text-slate-400">
                  School
                </p>
                <p className="mt-1 text-sm font-bold text-slate-800">
                  {candidate.schoolName || "—"}
                </p>
              </div>
              <div>
                <p className="text-[0.64rem] font-extrabold uppercase tracking-wider text-slate-400">
                  Class / level
                </p>
                <p className="mt-1 text-sm font-bold text-slate-800">
                  {candidate.classLevel || exam.category || "—"}
                </p>
              </div>
              <div>
                <p className="text-[0.64rem] font-extrabold uppercase tracking-wider text-slate-400">
                  Candidate email
                </p>
                <p className="mt-1 break-all text-sm font-bold text-slate-800">
                  {candidate.email}
                </p>
              </div>
            </div>
          </section>

          <section aria-label="Official score" className="grid gap-4 lg:grid-cols-[1.1fr_2fr]">
            <div className="flex items-center gap-5 rounded-3xl bg-gradient-to-br from-[#10214B] to-[#1D3B75] p-5 text-white sm:p-6">
              <div
                className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full p-[7px]"
                style={{
                  background: `conic-gradient(#5eead4 ${percentage}%, rgba(255,255,255,.15) ${percentage}% 100%)`,
                }}
                aria-label={`${percentage}% score`}
              >
                <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#122958]">
                  <span className="text-2xl font-black leading-none">{percentage}%</span>
                  <span className="mt-1 text-[0.58rem] font-extrabold uppercase tracking-widest text-cyan-100/70">
                    Score
                  </span>
                </div>
              </div>
              <div>
                <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.17em] text-cyan-100/70">
                  Final mark
                </p>
                <p className="mt-1 text-3xl font-black tracking-tight">
                  {attempt.score ?? 0}
                  <span className="ml-1 text-lg font-bold text-white/50">
                    / {attempt.maxScore ?? 0}
                  </span>
                </p>
                <span
                  className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.65rem] font-black uppercase tracking-wider ${
                    passed
                      ? "bg-emerald-300 text-emerald-950"
                      : "bg-amber-200 text-amber-950"
                  }`}
                >
                  {passed ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                  {passed ? "Passed" : "Not passed"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4">
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-slate-400">
                  Correct
                </p>
                <p className="mt-2 text-2xl font-black text-emerald-700">{correctCount}</p>
                <p className="mt-1 text-[0.65rem] text-slate-500">
                  of {questionBreakdown.length} questions
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4">
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-slate-400">
                  Unanswered
                </p>
                <p className="mt-2 text-2xl font-black text-amber-600">{unansweredCount}</p>
                <p className="mt-1 text-[0.65rem] text-slate-500">questions</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4">
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-slate-400">
                  Pass mark
                </p>
                <p className="mt-2 text-2xl font-black text-[#10214B]">
                  {exam.passMarkPercent}%
                </p>
                <p className="mt-1 text-[0.65rem] text-slate-500">minimum required</p>
              </div>
            </div>
          </section>

          <section aria-labelledby="answer-review-heading">
            <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2
                  id="answer-review-heading"
                  className="text-sm font-black text-slate-900"
                >
                  Answer and marking review
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Each response is shown against the answer used to calculate the official mark.
                </p>
              </div>
              <p className="text-[0.68rem] font-bold text-slate-500">
                Total available: {attempt.maxScore ?? 0} marks
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-[#10214B] text-white">
                  <tr>
                    <th className="px-3 py-3 font-extrabold">Question</th>
                    <th className="px-3 py-3 font-extrabold">Your answer</th>
                    <th className="px-3 py-3 font-extrabold">Correct answer</th>
                    <th className="px-3 py-3 text-right font-extrabold">Mark</th>
                    <th className="px-3 py-3 text-right font-extrabold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {questionBreakdown.map((question) => (
                    <tr
                      key={question.questionNumber}
                      className="result-table-row align-top odd:bg-white even:bg-slate-50/70"
                    >
                      <td className="min-w-[16rem] px-3 py-3">
                        <p className="font-extrabold text-slate-800">
                          Q{question.questionNumber}. {question.prompt}
                        </p>
                      </td>
                      <td className="max-w-[15rem] px-3 py-3 text-slate-700">
                        {question.selectedOption ? (
                          <>
                            <p className="font-extrabold">
                              Option {question.selectedOption}
                            </p>
                            <p className="mt-1 whitespace-pre-wrap break-words font-medium text-slate-600">
                              {question.selectedAnswer || "—"}
                            </p>
                          </>
                        ) : (
                          <span className="font-bold text-amber-700">Not answered</span>
                        )}
                      </td>
                      <td className="max-w-[17rem] px-3 py-3 text-slate-700">
                        <p className="font-extrabold">
                          Option {question.correctOption}
                        </p>
                        <p className="mt-1 whitespace-pre-wrap break-words font-medium text-slate-600">
                          {question.correctAnswer || "—"}
                        </p>
                        {question.explanation && (
                          <p className="mt-2 whitespace-pre-wrap break-words text-[0.68rem] leading-relaxed text-slate-500">
                            <strong>Explanation: </strong>{question.explanation}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-extrabold text-slate-800">
                        {question.earnedPoints} / {question.points}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <span
                          className={`inline-flex items-center gap-1 font-extrabold ${
                            question.isCorrect ? "text-emerald-700" : "text-rose-700"
                          }`}
                        >
                          {question.isCorrect ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          {question.isCorrect ? "Correct" : "Incorrect"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="flex flex-col gap-4 border-t border-slate-200 pt-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-black uppercase tracking-[0.16em] text-[#10214B]">
                Prime STEM Nigeria · Examination Board
              </p>
              <p className="mt-1 text-[0.68rem] leading-relaxed text-slate-500">
                This computer-generated statement is based on the candidate responses and the verified answer key used for marking. Keep this record for your files.
              </p>
            </div>
            <div className="text-left text-[0.68rem] text-slate-400 sm:text-right">
              <p>Pass threshold: {exam.passMarkPercent}%</p>
              <p>Printed on {formatDate(new Date().toISOString())} WAT</p>
            </div>
          </footer>
        </div>
      </article>
    </div>
  );
}
