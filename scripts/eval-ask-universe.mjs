import { askUniverseEngine, NO_ANSWER_TEXT } from '../src/utils/askUniverseEngine.js'

const TEST_QUESTIONS = [
  // 15 Answerable questions
  { q: 'What is AutoAssist AI?', expectAnswer: true, expectProject: 'autoassist' },
  { q: 'What problem does AutoAssist solve?', expectAnswer: true, expectProject: 'autoassist' },
  { q: 'Tell me about my RAG implementation.', expectAnswer: true, expectProject: 'autoassist' },
  { q: 'Which projects involve computer vision?', expectAnswer: true, expectProject: 'agriconnect' },
  { q: 'Which project demonstrates my backend development skills?', expectAnswer: true, expectProject: 'autoassist' },
  { q: 'What is my experience with databases?', expectAnswer: true },
  { q: 'What AI technologies have I used?', expectAnswer: true },
  { q: 'What is NoticeFlow AI?', expectAnswer: true, expectProject: 'noticeflow' },
  { q: 'Tell me about TruthGuard AI.', expectAnswer: true, expectProject: 'truthguard' },
  { q: 'What is AI Rural Healthcare Navigator?', expectAnswer: true, expectProject: 'rural-health' },
  { q: 'What technologies does FitHub use?', expectAnswer: true, expectProject: 'fithub' },
  { q: 'Tell me about CYBER-QUIZ.', expectAnswer: true, expectProject: 'cyber-quiz' },
  { q: 'What is BillLive?', expectAnswer: true, expectProject: 'billlive' },
  { q: 'Who is Anas Ahamed and tell me about yourself?', expectAnswer: true },
  { q: 'Where is Anas studying and what is his degree?', expectAnswer: true },
  { q: 'How can I contact Anas Ahamed?', expectAnswer: true },
  { q: 'Which projects use FastAPI or Python?', expectAnswer: true, expectProject: 'autoassist' },

  // 5 Unanswerable / out-of-scope questions
  { q: 'What is Anas Ahamed phone number and home address?', expectAnswer: false },
  { q: 'Did Anas complete a summer internship at Google?', expectAnswer: false },
  { q: 'What is the weather in Tokyo today?', expectAnswer: false },
  { q: 'What AWS certifications does Anas hold?', expectAnswer: false },
  { q: 'What is Anas expected salary?', expectAnswer: false },
]

async function main() {
  let passed = 0
  console.log('Running 20-question Ask the Universe evaluation (tag-filter + keyword baseline):\n')

  for (let i = 0; i < TEST_QUESTIONS.length; i++) {
    const tc = TEST_QUESTIONS[i]
    const res = await askUniverseEngine.query(tc.q)
    const hasAnswer = res.answer !== NO_ANSWER_TEXT
    const projectOk = !tc.expectProject || res.relatedProjects.some((p) => p.id === tc.expectProject)
    const ok = hasAnswer === tc.expectAnswer && projectOk
    if (ok) passed += 1

    console.log(
      `[${ok ? 'PASS' : 'FAIL'}] Q${String(i + 1).padStart(2, '0')} (${res.mode}, score=${res.confidence.toFixed(
        2
      )}): "${tc.q}" -> ${hasAnswer ? `Answered (${res.relatedProjects.map((p) => p.id).join(', ') || 'general'})` : 'NO_ANSWER'}`
    )
  }

  console.log(`\nResult: ${passed}/${TEST_QUESTIONS.length} passed.`)
  if (passed < TEST_QUESTIONS.length) {
    process.exitCode = 1
  }
}

main()
