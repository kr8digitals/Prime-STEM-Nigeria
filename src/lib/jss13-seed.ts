import type { ExamQuestionRecord } from "@/lib/exam-store";

const SKC_UPPER_ID = "11111111-1111-4111-8111-111111111101";
const NOW = "2026-11-30T08:00:00.000Z";

const RAW_QUESTIONS: Array<[string, string, string, string, string, "A" | "B" | "C" | "D"]> = [
  ["Evaluate (3/4 − 2/5) ÷ (7/10).", "1/2", "2/5", "5/7", "7/20", "A"],
  ["If 2⁴ × 8³ = 2ⁿ, find n.", "7", "10", "13", "16", "C"],
  ["Solve 3(2x − 5) = 4x + 9.", "8", "10", "12", "14", "C"],
  ["A price increases by 25% and then decreases by 20%. What is the overall percentage change?", "5% increase", "5% decrease", "No change", "10% increase", "C"],
  ["The ratio of boys to girls is 5:7. If 18 more girls join, the ratio becomes 1:2. How many boys were there originally?", "15", "20", "25", "30", "D"],
  ["The mean of six numbers is 14. Five are 9, 11, 13, 16 and 18. Find the sixth.", "15", "16", "17", "18", "C"],
  ["Find the value of √196 + √81 − √25.", "16", "18", "20", "22", "B"],
  ["The roots of x² − 7x + 12 = 0 are:", "2 and 6", "3 and 4", "−3 and −4", "1 and 12", "B"],
  ["A cylinder has radius 4 cm and height 7 cm. Find its volume using π = 22/7.", "176 cm³", "264 cm³", "352 cm³", "448 cm³", "C"],
  ["A right triangle has shorter sides of 9 cm and 12 cm. Find its hypotenuse.", "13 cm", "14 cm", "15 cm", "16 cm", "C"],
  ["The exterior angle of a regular polygon is 24°. How many sides does it have?", "12", "15", "18", "24", "B"],
  ["A map scale is 1:250,000. What actual distance does 8 cm represent?", "2 km", "8 km", "20 km", "200 km", "C"],
  ["The sequence 5, 11, 19, 29, 41, ... continues. What is the next term?", "51", "53", "55", "57", "C"],
  ["Two fair dice are rolled. What is the probability that their sum is 7?", "1/12", "1/9", "1/6", "1/3", "C"],
  ["A sum earns ₦3,600 simple interest in 3 years at 8% per annum. Find the principal.", "₦12,000", "₦15,000", "₦18,000", "₦20,000", "B"],
  ["If y varies directly as x² and y = 45 when x = 3, find y when x = 5.", "75", "100", "125", "225", "C"],
  ["The area of a trapezium is 90 cm²; its parallel sides are 8 cm and 12 cm. Find its height.", "7 cm", "8 cm", "9 cm", "10 cm", "C"],
  ["A tank is 2/3 full. After 60 L is removed, it is 5/12 full. Find its capacity.", "180 L", "210 L", "240 L", "300 L", "C"],
  ["What is the remainder when 3³⁵ is divided by 4?", "0", "1", "2", "3", "D"],
  ["A two-digit number has digits summing to 12. Reversing its digits makes it 18 greater. Find the original number.", "48", "57", "66", "75", "B"],
  ["Which organelle is the principal site of aerobic respiration in eukaryotic cells?", "Ribosome", "Mitochondrion", "Nucleus", "Chloroplast", "B"],
  ["Which blood vessel carries oxygenated blood from the lungs to the heart?", "Pulmonary artery", "Vena cava", "Pulmonary vein", "Aorta", "C"],
  ["Which structure in the small intestine increases surface area for absorption?", "Alveoli", "Villi", "Nephrons", "Tendons", "B"],
  ["Which tissue transports dissolved sugars from leaves to other plant parts?", "Xylem", "Phloem", "Epidermis", "Cortex", "B"],
  ["In a food web, organisms that obtain energy by breaking down dead matter are:", "Producers", "Primary consumers", "Decomposers", "Predators", "C"],
  ["Which observation provides the strongest evidence of a chemical reaction?", "Ice changing to water", "A new precipitate forming", "Salt dissolving", "Glass breaking", "B"],
  ["Which method best separates ethanol from water based on different boiling points?", "Filtration", "Magnetism", "Fractional distillation", "Sieving", "C"],
  ["A 12 N net force acts on a 3 kg object. Find its acceleration.", "2 m/s²", "3 m/s²", "4 m/s²", "9 m/s²", "C"],
  ["A machine produces 180 J of useful work from 240 J of input energy. Its efficiency is:", "60%", "70%", "75%", "80%", "C"],
  ["A lever has an effort arm of 80 cm and a load arm of 20 cm. Its ideal mechanical advantage is:", "2", "3", "4", "5", "C"],
  ["Which process directly converts liquid water into water vapour below boiling point?", "Condensation", "Evaporation", "Freezing", "Deposition", "B"],
  ["Excess nitrates washed into lakes may cause algal blooms and oxygen depletion. This is called:", "Eutrophication", "Photosynthesis", "Neutralization", "Sedimentation", "A"],
  ["Which of the following is a communicable disease?", "Scurvy", "Diabetes mellitus", "Tuberculosis", "Rickets", "C"],
  ["A student tests the effect of light intensity on photosynthesis. Which factor should be controlled?", "Light intensity", "Oxygen bubbles counted", "Water temperature", "Observed rate", "C"],
  ["A plant cell placed in a concentrated salt solution loses water mainly by:", "Diffusion of salt", "Osmosis", "Active transport", "Respiration", "B"],
  ["Which component of a CPU performs arithmetic and logical comparisons?", "ALU", "RAM", "SSD", "Network adapter", "A"],
  ["Which combination contains one input device and one output device, respectively?", "Scanner and printer", "Monitor and keyboard", "Speaker and mouse", "Projector and microphone", "A"],
  ["Which memory is volatile and holds data actively used by programs?", "ROM", "SSD", "RAM", "Flash drive", "C"],
  ["What is the primary role of an operating system?", "Create only slides", "Manage hardware and software resources", "Replace the CPU", "Provide internet access without hardware", "B"],
  ["Which file format is commonly used for an editable spreadsheet workbook?", ".png", ".xlsx", ".mp3", ".html", "B"],
  ["A network connecting computers within one school building is usually a:", "WAN", "LAN", "MAN", "Satellite network", "B"],
  ["An email imitates a bank and requests a password through a link. This is:", "Encryption", "Phishing", "Compression", "Debugging", "B"],
  ["Which practice most improves account security?", "Reuse one password", "Disable updates", "Use multi-factor authentication", "Share recovery codes", "C"],
  ["In a spreadsheet, what does =AVERAGE(C2:C6) calculate?", "Sum of five cells", "Mean of five cells", "Largest value", "Number of empty cells", "B"],
  ["What decimal value does binary 1101 represent?", "11", "12", "13", "14", "C"],
  ["In programming, which structure repeats instructions while a condition remains true?", "Sequence", "Selection", "Loop", "Variable", "C"],
  ["What is the output of the pseudocode: x ← 2; x ← x × 3; x ← x + 4; OUTPUT x?", "6", "8", "10", "14", "C"],
  ["Which statement about HTTPS is correct?", "It guarantees a website is trustworthy", "It encrypts data in transit between browser and website", "It removes all malware", "It hides all activity from the website", "B"],
  ["Which action best respects intellectual property in a school presentation?", "Copy images without credit", "Cite sources and use appropriately licensed images", "Claim downloaded text as original", "Remove authors’ names", "B"],
  ["Which backup strategy best protects against loss of a laptop?", "Keep only one local copy", "Store an additional secure copy off the device", "Rename files daily", "Disable automatic saving", "B"],
];

// The published JSS paper is grouped in the source bank as Mathematics (1–20),
// Basic Science (21–35), and Computing & Digital Literacy (36–50).
function getJss13SubjectForQuestionNumber(questionNumber: number): string | null {
  if (questionNumber >= 1 && questionNumber <= 20) return "Mathematics";
  if (questionNumber >= 21 && questionNumber <= 35) return "Basic Science";
  if (questionNumber >= 36 && questionNumber <= 50) {
    return "Computing & Digital Literacy";
  }
  return null;
}

/** Tags the imported 50-question JSS result paper using its stable seed IDs. */
export function getJss13QuestionSubject(
  questionId: string,
  examId: string
): string | null {
  if (examId !== SKC_UPPER_ID) return null;
  const match = questionId.match(
    /^22222222-2222-4222-8222-(\d{12})$/
  );
  if (!match) return null;
  return getJss13SubjectForQuestionNumber(Number(match[1]));
}

export function getJss13SeedQuestions(): ExamQuestionRecord[] {
  return RAW_QUESTIONS.map(([prompt, optionA, optionB, optionC, optionD, correctOption], idx) => ({
    id: `22222222-2222-4222-8222-${String(idx + 1).padStart(12, "0")}`,
    examId: SKC_UPPER_ID,
    prompt,
    optionA,
    optionB,
    optionC,
    optionD,
    correctOption,
    points: 2,
    subject: getJss13SubjectForQuestionNumber(idx + 1),
    explanation: "",
    createdAt: NOW,
    updatedAt: NOW,
  }));
}
