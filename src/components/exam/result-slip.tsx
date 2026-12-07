"use client";

import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Printer,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Image from "next/image";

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
  startedAt?: string | null;
  submittedAt: string | null;
  score: number | null;
  maxScore: number | null;
  percentage: number | null;
}

export interface ResultQuestion {
  questionNumber: number;
  prompt: string;
  subject?: string | null;
  selectedOption: "A" | "B" | "C" | "D" | null;
  selectedAnswer: string | null;
  correctOption: "A" | "B" | "C" | "D";
  correctAnswer: string;
  explanation: string;
  points: number;
  earnedPoints: number;
  isCorrect: boolean;
}

export interface ResultStanding {
  rank: number;
  totalCandidates: number;
}

interface OfficialResultSlipProps {
  candidate: ResultCandidate;
  exam: ResultExam;
  attempt: ResultAttempt;
  questionBreakdown: ResultQuestion[];
  standing: ResultStanding | null;
}

interface SubjectPerformance {
  subject: string;
  earnedPoints: number;
  totalPoints: number;
  questionCount: number;
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(date);
}

function formatDuration(startedAt?: string | null, submittedAt?: string | null): string {
  if (!startedAt || !submittedAt) return "—";
  const elapsedSeconds = Math.floor(
    (new Date(submittedAt).getTime() - new Date(startedAt).getTime()) / 1000
  );
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) return "—";
  const hours = Math.floor(elapsedSeconds / 3600);
  const minutes = Math.floor((elapsedSeconds % 3600) / 60);
  const seconds = elapsedSeconds % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
}

function formatOrdinal(rank: number): string {
  const remainder100 = rank % 100;
  if (remainder100 >= 11 && remainder100 <= 13) return `${rank}th`;
  switch (rank % 10) {
    case 1:
      return `${rank}st`;
    case 2:
      return `${rank}nd`;
    case 3:
      return `${rank}rd`;
    default:
      return `${rank}th`;
  }
}

export default function OfficialResultSlip({
  candidate,
  exam,
  attempt,
  questionBreakdown,
  standing,
}: OfficialResultSlipProps) {
  const percentage = Math.max(0, Math.min(100, attempt.percentage ?? 0));
  const passed = percentage >= exam.passMarkPercent;
  const correctCount = questionBreakdown.filter((question) => question.isCorrect).length;
  const unansweredCount = questionBreakdown.filter(
    (question) => question.selectedOption === null
  ).length;
  const resultReference = attempt.id.slice(0, 8).toUpperCase();
  const startedAt = attempt.startedAt;
  const subjectTotals = new Map<string, SubjectPerformance>();

  for (const question of questionBreakdown) {
    const subject = question.subject?.trim();
    if (!subject) continue;
    const current = subjectTotals.get(subject) || {
      subject,
      earnedPoints: 0,
      totalPoints: 0,
      questionCount: 0,
    };
    current.earnedPoints += question.earnedPoints;
    current.totalPoints += question.points;
    current.questionCount += 1;
    subjectTotals.set(subject, current);
  }

  const subjectOrder = [
    "Mathematics",
    "Basic Science",
    "Computing & Digital Literacy",
  ];
  const subjectPerformance = [...subjectTotals.values()].sort((a, b) => {
    const orderA = subjectOrder.indexOf(a.subject);
    const orderB = subjectOrder.indexOf(b.subject);
    if (orderA !== orderB) {
      return (orderA === -1 ? Number.MAX_SAFE_INTEGER : orderA) -
        (orderB === -1 ? Number.MAX_SAFE_INTEGER : orderB);
    }
    return a.subject.localeCompare(b.subject);
  });
  const unclassifiedQuestionCount = questionBreakdown.length - subjectPerformance.reduce(
    (total, item) => total + item.questionCount,
    0
  );

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4">
      <article className="result-print-sheet overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white text-slate-900 shadow-xl shadow-slate-950/10">
        <header className="border-b-4 border-cyan-400 bg-white px-5 py-5 sm:px-9 sm:py-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-[4.25rem] w-24 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-white p-1.5">
                <Image
                  src="/images/logo-tight.png"
                  alt="Prime STEM Nigeria"
                  width={120}
                  height={70}
                  priority
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.19em] text-[#10214B] sm:text-sm">
                  Prime STEM Nigeria
                </p>
                <p className="mt-1 text-[0.62rem] font-bold uppercase tracking-[0.11em] text-slate-500 sm:text-[0.68rem]">
                  Examination Board · Official Candidate Record
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[0.65rem] font-black uppercase tracking-[0.12em] text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5" /> Official · Released
                </span>
                <p className="mt-1.5 font-mono text-[0.62rem] text-slate-500 sm:text-right">
                  Record ref. PSN-{resultReference}
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="result-no-print inline-flex items-center gap-2 rounded-full border border-[#10214B]/15 bg-white px-4 py-2.5 text-xs font-extrabold text-[#10214B] shadow-sm transition hover:border-cyan-400 hover:bg-cyan-50 focus:outline-none focus:ring-4 focus:ring-cyan-100"
                aria-label="Print official examination result"
              >
                <Printer className="h-4 w-4" /> Print result
              </button>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <p className="text-[0.65rem] font-extrabold uppercase tracking-[0.2em] text-cyan-700">
              Official result statement
            </p>
            <h1 className="mt-2 max-w-3xl text-xl font-black leading-tight text-[#10214B] sm:text-2xl">
              {exam.title}
            </h1>
            <p className="mt-1.5 text-sm font-semibold text-slate-500">
              {exam.competitionLabel}
              {exam.category ? ` · ${exam.category}` : ""}
            </p>
          </div>
        </header>

        <div className="space-y-5 px-5 py-5 sm:px-9 sm:py-7">
          <section aria-labelledby="result-candidate-heading">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h2
                id="result-candidate-heading"
                className="text-[0.68rem] font-black uppercase tracking-[0.16em] text-slate-500"
              >
                Candidate details
              </h2>
              <span className="text-[0.65rem] font-semibold text-slate-400">
                Official examination record
              </span>
            </div>
            <div className="grid gap-x-6 gap-y-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-2 sm:p-5">
              <div>
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-slate-400">
                  Full name
                </p>
                <p className="mt-1 text-sm font-extrabold text-slate-900">
                  {candidate.fullName}
                </p>
              </div>
              <div>
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-slate-400">
                  School
                </p>
                <p className="mt-1 text-sm font-bold text-slate-800">
                  {candidate.schoolName || "—"}
                </p>
              </div>
              <div>
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-slate-400">
                  Class / level
                </p>
                <p className="mt-1 text-sm font-bold text-slate-800">
                  {candidate.classLevel || exam.category || "—"}
                </p>
              </div>
              <div>
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-slate-400">
                  Candidate email
                </p>
                <p className="mt-1 break-all text-sm font-bold text-slate-800">
                  {candidate.email}
                </p>
              </div>
            </div>
          </section>

          <section aria-label="Examination date and time">
            <div className="grid gap-3 rounded-2xl border border-cyan-100 bg-cyan-50/50 p-4 sm:grid-cols-3 sm:p-5">
              <div>
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-slate-500">
                  Exam date &amp; time · WAT
                </p>
                <p className="mt-1 text-sm font-extrabold text-[#10214B]">
                  {formatDate(startedAt)}
                </p>
              </div>
              <div>
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-slate-500">
                  Submission received · WAT
                </p>
                <p className="mt-1 text-sm font-bold text-slate-800">
                  {formatDate(attempt.submittedAt)}
                </p>
              </div>
              <div>
                <p className="text-[0.6rem] font-extrabold uppercase tracking-wider text-slate-500">
                  Time taken
                </p>
                <p className="mt-1 text-sm font-bold text-slate-800">
                  {formatDuration(attempt.startedAt, attempt.submittedAt)}
                </p>
              </div>
            </div>
          </section>

          <section aria-label="Official score and rank" className="space-y-3">
            <div className="grid gap-3 lg:grid-cols-[1.3fr_2fr]">
              <div className="flex items-center gap-4 rounded-2xl border border-blue-100 bg-blue-50/80 p-4 sm:gap-5 sm:p-5">
                <div
                  className="flex h-[5.25rem] w-[5.25rem] shrink-0 items-center justify-center rounded-full p-[5px]"
                  style={{
                    background: `conic-gradient(#16b8d4 ${percentage}%, #dbeafe ${percentage}% 100%)`,
                  }}
                  aria-label={`${percentage}% score`}
                >
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white">
                    <span className="text-xl font-black leading-none text-[#10214B]">{percentage}%</span>
                    <span className="mt-1 text-[0.52rem] font-extrabold uppercase tracking-widest text-slate-500">
                      Score
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-[0.62rem] font-extrabold uppercase tracking-[0.15em] text-slate-500">
                    Actual score
                  </p>
                  <p className="mt-1 text-3xl font-black tracking-tight text-[#10214B]">
                    {attempt.score ?? 0}
                    <span className="ml-1 text-base font-bold text-slate-400">
                      / {attempt.maxScore ?? 0}
                    </span>
                  </p>
                  <span
                    className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6rem] font-black uppercase tracking-wider ${
                      passed
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {passed ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}
                    {passed ? "Passed" : "Not passed"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-3.5">
                  <p className="text-[0.57rem] font-extrabold uppercase tracking-wider text-slate-400">
                    Rank
                  </p>
                  <p className="mt-1.5 text-xl font-black text-[#10214B]">
                    {standing ? formatOrdinal(standing.rank) : "—"}
                  </p>
                  <p className="mt-0.5 text-[0.58rem] text-slate-500">
                    {standing ? `of ${standing.totalCandidates} submitted` : "Final ranking"}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-3.5">
                  <p className="text-[0.57rem] font-extrabold uppercase tracking-wider text-slate-400">
                    Correct
                  </p>
                  <p className="mt-1.5 text-xl font-black text-emerald-700">{correctCount}</p>
                  <p className="mt-0.5 text-[0.58rem] text-slate-500">
                    of {questionBreakdown.length} questions
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-3.5">
                  <p className="text-[0.57rem] font-extrabold uppercase tracking-wider text-slate-400">
                    Unanswered
                  </p>
                  <p className="mt-1.5 text-xl font-black text-amber-600">{unansweredCount}</p>
                  <p className="mt-0.5 text-[0.58rem] text-slate-500">questions</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-3.5">
                  <p className="text-[0.57rem] font-extrabold uppercase tracking-wider text-slate-400">
                    Pass mark
                  </p>
                  <p className="mt-1.5 text-xl font-black text-[#10214B]">
                    {exam.passMarkPercent}%
                  </p>
                  <p className="mt-0.5 text-[0.58rem] text-slate-500">minimum required</p>
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="subject-performance-heading" className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2
                  id="subject-performance-heading"
                  className="text-sm font-black text-[#10214B]"
                >
                  Subject-by-subject performance
                </h2>
                <p className="mt-1 text-[0.7rem] text-slate-500">
                  Marks earned and percentage for each tagged subject.
                </p>
              </div>
              {subjectPerformance.length > 0 && (
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[0.6rem] font-bold text-slate-600">
                  {subjectPerformance.length} subjects
                </span>
              )}
            </div>

            {subjectPerformance.length > 0 ? (
              <div className="space-y-4">
                {subjectPerformance.map((item) => {
                  const subjectPercentage = item.totalPoints
                    ? Math.round((item.earnedPoints / item.totalPoints) * 100)
                    : 0;
                  return (
                    <div key={item.subject}>
                      <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
                        <div>
                          <p className="text-xs font-extrabold text-slate-800">{item.subject}</p>
                          <p className="text-[0.6rem] text-slate-500">
                            {item.questionCount} {item.questionCount === 1 ? "question" : "questions"}
                          </p>
                        </div>
                        <p className="text-xs font-extrabold tabular-nums text-[#10214B]">
                          {item.earnedPoints} / {item.totalPoints} marks · {subjectPercentage}%
                        </p>
                      </div>
                      <div
                        className="h-2 overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-label={`${item.subject} score`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={subjectPercentage}
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-600"
                          style={{ width: `${subjectPercentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                {unclassifiedQuestionCount > 0 && (
                  <p className="border-t border-slate-100 pt-3 text-[0.65rem] text-slate-500">
                    Subject tags are missing for {unclassifiedQuestionCount} question{unclassifiedQuestionCount === 1 ? "" : "s"}; those marks are not included in the subject breakdown.
                  </p>
                )}
              </div>
            ) : (
              <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
                Subject tags are not available for this examination, so subject-level marks cannot be calculated.
              </p>
            )}
          </section>

          <footer className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-xl">
              <p className="text-[0.68rem] font-black uppercase tracking-[0.14em] text-[#10214B]">
                Prime STEM Nigeria · Examination Board
              </p>
              <p className="mt-1 text-[0.63rem] leading-relaxed text-slate-500">
                This computer-generated official result records the mark released by the Examination Board. Keep it for your files.
              </p>
            </div>
            <div className="text-left text-[0.62rem] text-slate-400 sm:text-right">
              <p>Pass threshold: {exam.passMarkPercent}%</p>
              <p>Printed on {formatDate(new Date().toISOString())} WAT</p>
            </div>
          </footer>
        </div>
      </article>

      <details className="result-no-print group overflow-hidden rounded-2xl border border-white/15 bg-white text-slate-900 shadow-xl shadow-slate-950/10">
        <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-4 px-5 py-4 focus:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300 sm:px-6">
          <span>
            <span className="block text-sm font-black text-[#10214B]">
              Optional answer and correction review
            </span>
            <span className="mt-1 block text-xs text-slate-500">
              Your official result above does not include answers. Open this section only if you want to review them.
            </span>
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-3.5 py-2 text-xs font-extrabold text-cyan-800">
            <BookOpen className="h-4 w-4" /> View corrections
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
          </span>
        </summary>

        <section aria-labelledby="answer-review-heading" className="border-t border-slate-200 px-4 py-5 sm:px-6">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="answer-review-heading" className="text-sm font-black text-[#10214B]">
                Answer and marking review
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Each response is shown against the verified answer used to calculate the official mark.
              </p>
            </div>
            <p className="text-[0.68rem] font-bold text-slate-500">
              Total available: {attempt.maxScore ?? 0} marks
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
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
                    className="align-top odd:bg-white even:bg-slate-50/70"
                  >
                    <td className="min-w-[16rem] px-3 py-3">
                      <p className="font-extrabold text-slate-800">
                        Q{question.questionNumber}. {question.prompt}
                      </p>
                      {question.subject && (
                        <span className="mt-1.5 inline-flex rounded-full bg-cyan-50 px-2 py-0.5 text-[0.6rem] font-bold text-cyan-800">
                          {question.subject}
                        </span>
                      )}
                    </td>
                    <td className="max-w-[15rem] px-3 py-3 text-slate-700">
                      {question.selectedOption ? (
                        <>
                          <p className="font-extrabold">Option {question.selectedOption}</p>
                          <p className="mt-1 whitespace-pre-wrap break-words font-medium text-slate-600">
                            {question.selectedAnswer || "—"}
                          </p>
                        </>
                      ) : (
                        <span className="font-bold text-amber-700">Not answered</span>
                      )}
                    </td>
                    <td className="max-w-[17rem] px-3 py-3 text-slate-700">
                      <p className="font-extrabold">Option {question.correctOption}</p>
                      <p className="mt-1 whitespace-pre-wrap break-words font-medium text-slate-600">
                        {question.correctAnswer || "—"}
                      </p>
                      {question.explanation && (
                        <p className="mt-2 whitespace-pre-wrap break-words text-[0.68rem] leading-relaxed text-slate-500">
                          <strong>Correction: </strong>{question.explanation}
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
      </details>
    </div>
  );
}
