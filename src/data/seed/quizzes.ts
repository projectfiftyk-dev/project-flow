import { Quiz } from '@/domain/models/quiz';

export const quizzes: Quiz[] = [
  {
    id: 'quiz-space-astronomy',
    title: 'Space & Astronomy',
    category: 'Science',
    questions: [
      {
        id: 'sa-q1',
        type: 'multiple-choice',
        text: 'Which planet in our solar system has the most moons?',
        options: [
          { id: 'a', text: 'Jupiter' },
          { id: 'b', text: 'Saturn' },
          { id: 'c', text: 'Uranus' },
          { id: 'd', text: 'Neptune' },
        ],
        correctOptionId: 'b',
      },
      {
        id: 'sa-q2',
        type: 'true-false',
        text: 'The Sun accounts for more than 99% of the total mass of the solar system.',
        correctAnswer: true,
      },
      {
        id: 'sa-q3',
        type: 'numeric',
        text: 'In what year did humans first land on the Moon?',
        correctAnswer: 1969,
      },
      {
        id: 'sa-q4',
        type: 'multiple-choice',
        text: 'What is the name of the largest volcano in the solar system?',
        options: [
          { id: 'a', text: 'Mauna Kea' },
          { id: 'b', text: 'Olympus Mons' },
          { id: 'c', text: 'Maxwell Montes' },
          { id: 'd', text: 'Rheasilvia' },
        ],
        correctOptionId: 'b',
      },
      {
        id: 'sa-q5',
        type: 'true-false',
        text: 'A light-year is a measure of time.',
        correctAnswer: false,
      },
      {
        id: 'sa-q6',
        type: 'numeric',
        text: 'How many known planets are in our solar system?',
        correctAnswer: 8,
      },
    ],
  },
  {
    id: 'quiz-human-biology',
    title: 'Human Biology',
    category: 'Science',
    questions: [
      {
        id: 'hb-q1',
        type: 'multiple-choice',
        text: 'Which organ produces insulin?',
        options: [
          { id: 'a', text: 'Liver' },
          { id: 'b', text: 'Kidney' },
          { id: 'c', text: 'Pancreas' },
          { id: 'd', text: 'Spleen' },
        ],
        correctOptionId: 'c',
      },
      {
        id: 'hb-q2',
        type: 'true-false',
        text: 'Red blood cells contain a nucleus.',
        correctAnswer: false,
      },
      {
        id: 'hb-q3',
        type: 'numeric',
        text: 'How many bones are in the adult human body?',
        correctAnswer: 206,
      },
      {
        id: 'hb-q4',
        type: 'multiple-choice',
        text: 'Which blood type is known as the universal donor?',
        options: [
          { id: 'a', text: 'A positive' },
          { id: 'b', text: 'B negative' },
          { id: 'c', text: 'AB positive' },
          { id: 'd', text: 'O negative' },
        ],
        correctOptionId: 'd',
      },
      {
        id: 'hb-q5',
        type: 'true-false',
        text: 'The human brain uses approximately 20% of the body\'s total energy.',
        correctAnswer: true,
      },
      {
        id: 'hb-q6',
        type: 'numeric',
        text: 'How many pairs of chromosomes does a typical human cell contain?',
        correctAnswer: 23,
      },
    ],
  },
  {
    id: 'quiz-world-history',
    title: 'World History',
    category: 'History',
    questions: [
      {
        id: 'wh-q1',
        type: 'multiple-choice',
        text: 'Which empire was ruled by Genghis Khan?',
        options: [
          { id: 'a', text: 'Ottoman Empire' },
          { id: 'b', text: 'Mongol Empire' },
          { id: 'c', text: 'Byzantine Empire' },
          { id: 'd', text: 'Mughal Empire' },
        ],
        correctOptionId: 'b',
      },
      {
        id: 'wh-q2',
        type: 'true-false',
        text: 'The Berlin Wall fell in 1989.',
        correctAnswer: true,
      },
      {
        id: 'wh-q3',
        type: 'numeric',
        text: 'In what year did World War I begin?',
        correctAnswer: 1914,
      },
      {
        id: 'wh-q4',
        type: 'multiple-choice',
        text: 'Who was the first Emperor of unified China?',
        options: [
          { id: 'a', text: 'Kublai Khan' },
          { id: 'b', text: 'Emperor Wu' },
          { id: 'c', text: 'Qin Shi Huang' },
          { id: 'd', text: 'Emperor Taizong' },
        ],
        correctOptionId: 'c',
      },
      {
        id: 'wh-q5',
        type: 'true-false',
        text: 'Napoleon Bonaparte was born in France.',
        correctAnswer: false,
      },
      {
        id: 'wh-q6',
        type: 'numeric',
        text: 'How many amendments does the United States Constitution currently have?',
        correctAnswer: 27,
      },
    ],
  },
];
