export const starterColumns = [
  {
    id: 'todo',
    title: 'To do',
    color: '#8b9bb4',
    limit: 6,
    cards: [
      {
        id: 'c1',
        title: 'Plan the project homepage',
        description: 'Decide the sections and collect a few visual references.',
        label: 'Design',
        dueDate: '2026-12-18',
        assignee: 'A',
        checklist: [
          { text: 'Choose colour palette', done: true },
          { text: 'Sketch layout', done: false },
        ],
        comments: [],
      },
      {
        id: 'c2',
        title: 'Create sign up form',
        description: 'Add name, email and password fields with simple validation.',
        label: 'Frontend',
        dueDate: '2026-12-20',
        assignee: 'M',
        checklist: [],
        comments: [],
      },
      {
        id: 'c3',
        title: 'Write project documentation',
        description: 'Add setup steps and explain the main features.',
        label: 'Other',
        dueDate: '',
        assignee: 'S',
        checklist: [],
        comments: [],
      },
    ],
  },
  {
    id: 'progress',
    title: 'In progress',
    color: '#e8a44d',
    limit: 4,
    cards: [
      {
        id: 'c4',
        title: 'Build the board layout',
        description: 'Make the columns responsive and easy to use.',
        label: 'Frontend',
        dueDate: '2026-12-16',
        assignee: 'A',
        checklist: [
          { text: 'Create column component', done: true },
          { text: 'Add responsive styles', done: false },
        ],
        comments: ['Started with the basic layout.'],
      },
      {
        id: 'c5',
        title: 'Connect local storage',
        description: 'Keep board data after the page is refreshed.',
        label: 'Development',
        dueDate: '2026-12-19',
        assignee: 'R',
        checklist: [],
        comments: [],
      },
    ],
  },
  {
    id: 'done',
    title: 'Done',
    color: '#59a88d',
    limit: 8,
    cards: [
      {
        id: 'c6',
        title: 'Choose project idea',
        description: 'Selected a Kanban board to track project tasks.',
        label: 'Planning',
        dueDate: '2026-12-12',
        assignee: 'M',
        checklist: [],
        comments: [],
      },
    ],
  },
]

export function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`
}

export function createEmptyBoard() {
  return [
    { id: `todo-${makeId()}`, title: 'To do', color: '#8b9bb4', limit: 6, cards: [] },
    { id: `progress-${makeId()}`, title: 'In progress', color: '#e8a44d', limit: 4, cards: [] },
    { id: `done-${makeId()}`, title: 'Done', color: '#59a88d', limit: 8, cards: [] },
  ]
}
