// localStorage wrapper for persistence

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  category?: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  completedDates: string[];
  streak: number;
  color: string;
}

export interface RoutineItem {
  id: string;
  time: string;
  title: string;
  duration: number; // minutes
  category: string;
  completed: boolean;
  day: string; // ISO date
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  color: string;
}

export interface StudySession {
  id: string;
  subject: string;
  topic: string;
  duration: number; // minutes
  date: string;
  type: 'pomodoro' | 'free';
}

export interface StudySubject {
  id: string;
  name: string;
  icon: string;
  color: string;
  topics: StudyTopic[];
}

export interface StudyTopic {
  id: string;
  name: string;
  status: 'not_started' | 'in_progress' | 'review' | 'mastered';
  lastReview?: string;
  nextReview?: string;
  notes: string;
}

export interface StudyNote {
  id: string;
  subjectId: string;
  topicId?: string;
  title: string;
  content: string;
  createdAt: string;
}

// Ministry / Spiritual types
export interface PreachingEntry {
  id: string;
  date: string; // ISO date
  hours: number;
  minutes: number;
  placements: number;
  videos: number;
  returnVisits: number;
  studies: number;
  notes: string;
}

export interface BibleReadingEntry {
  id: string;
  date: string;
  chapters: string; // e.g. "Mateus 5-7"
  completed: boolean;
}

export interface MeetingPrep {
  id: string;
  date: string;
  type: 'midweek' | 'weekend'; // quinta ou sábado
  title: string;
  notes: string;
  completed: boolean;
}

export interface BibleStudent {
  id: string;
  name: string;
  publication: string; // material de estudo
  currentLesson: string;
  lastStudyDate: string;
  notes: string;
  active: boolean;
}

export interface SpiritualGoal {
  id: string;
  title: string;
  description: string;
  category: 'service' | 'personal' | 'theocratic'; 
  status: 'not_started' | 'in_progress' | 'achieved';
  targetDate?: string;
  createdAt: string;
}

export interface WeeklyStudy {
  id: string;
  type: 'personal' | 'family';
  date: string;
  topic: string;
  notes: string;
  completed: boolean;
}

function get<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function set<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  getTasks: () => get<Task[]>('routine_tasks', []),
  setTasks: (tasks: Task[]) => set('routine_tasks', tasks),
  
  getHabits: () => get<Habit[]>('routine_habits', defaultHabits),
  setHabits: (habits: Habit[]) => set('routine_habits', habits),
  
  getRoutine: () => get<RoutineItem[]>('routine_schedule', []),
  setRoutine: (items: RoutineItem[]) => set('routine_schedule', items),
  
  getNotes: () => get<Note[]>('routine_notes', []),
  setNotes: (notes: Note[]) => set('routine_notes', notes),
  
  getStudySessions: () => get<StudySession[]>('study_sessions', []),
  setStudySessions: (sessions: StudySession[]) => set('study_sessions', sessions),
  
  getStudySubjects: () => get<StudySubject[]>('study_subjects', defaultSubjects),
  setStudySubjects: (subjects: StudySubject[]) => set('study_subjects', subjects),
  
  getStudyNotes: () => get<StudyNote[]>('study_notes', []),
  setStudyNotes: (notes: StudyNote[]) => set('study_notes', notes),

  // Ministry / Spiritual
  getPreachingEntries: () => get<PreachingEntry[]>('ministry_preaching', []),
  setPreachingEntries: (entries: PreachingEntry[]) => set('ministry_preaching', entries),

  getBibleReadings: () => get<BibleReadingEntry[]>('ministry_bible_reading', []),
  setBibleReadings: (entries: BibleReadingEntry[]) => set('ministry_bible_reading', entries),

  getMeetingPreps: () => get<MeetingPrep[]>('ministry_meeting_prep', []),
  setMeetingPreps: (preps: MeetingPrep[]) => set('ministry_meeting_prep', preps),

  getBibleStudents: () => get<BibleStudent[]>('ministry_bible_students', []),
  setBibleStudents: (students: BibleStudent[]) => set('ministry_bible_students', students),

  getSpiritualGoals: () => get<SpiritualGoal[]>('ministry_goals', []),
  setSpiritualGoals: (goals: SpiritualGoal[]) => set('ministry_goals', goals),

  getWeeklyStudies: () => get<WeeklyStudy[]>('ministry_weekly_studies', []),
  setWeeklyStudies: (studies: WeeklyStudy[]) => set('ministry_weekly_studies', studies),
  
  getMotivation: () => {
    const quotes = [
      "O sucesso é a soma de pequenos esforços repetidos dia após dia.",
      "Não pare quando estiver cansado. Pare quando tiver terminado.",
      "Disciplina é escolher entre o que você quer agora e o que você mais quer.",
      "Cada dia é uma nova chance de mudar sua vida.",
      "O único lugar onde o sucesso vem antes do trabalho é no dicionário.",
      "Acredite em si mesmo e tudo será possível.",
      "A persistência é o caminho do êxito.",
      "Não tenha medo de crescer lentamente, tenha medo apenas de ficar parado.",
      "A educação é a arma mais poderosa que você pode usar para mudar o mundo.",
      "Estudar é plantar sementes que um dia darão frutos incríveis.",
    ];
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem('motivation_date');
    let index = get<number>('motivation_index', 0);
    if (lastDate !== today) {
      index = (index + 1) % quotes.length;
      set('motivation_index', index);
      localStorage.setItem('motivation_date', today);
    }
    return quotes[index];
  },
};

const defaultHabits: Habit[] = [
  { id: '1', name: 'Estudar', icon: '📚', completedDates: [], streak: 0, color: 'primary' },
  { id: '2', name: 'Exercício', icon: '💪', completedDates: [], streak: 0, color: 'success' },
  { id: '3', name: 'Ler', icon: '📖', completedDates: [], streak: 0, color: 'info' },
  { id: '4', name: 'Meditar', icon: '🧘', completedDates: [], streak: 0, color: 'accent' },
  { id: '5', name: 'Beber água', icon: '💧', completedDates: [], streak: 0, color: 'info' },
];

const defaultSubjects: StudySubject[] = [
  {
    id: 'math', name: 'Matemática', icon: '📐', color: 'primary',
    topics: [
      { id: 'm1', name: 'Álgebra', status: 'not_started', notes: '' },
      { id: 'm2', name: 'Geometria', status: 'not_started', notes: '' },
      { id: 'm3', name: 'Trigonometria', status: 'not_started', notes: '' },
      { id: 'm4', name: 'Funções', status: 'not_started', notes: '' },
      { id: 'm5', name: 'Probabilidade e Estatística', status: 'not_started', notes: '' },
    ],
  },
  {
    id: 'physics', name: 'Física', icon: '⚡', color: 'warning',
    topics: [
      { id: 'p1', name: 'Cinemática', status: 'not_started', notes: '' },
      { id: 'p2', name: 'Dinâmica', status: 'not_started', notes: '' },
      { id: 'p3', name: 'Termodinâmica', status: 'not_started', notes: '' },
      { id: 'p4', name: 'Óptica', status: 'not_started', notes: '' },
      { id: 'p5', name: 'Eletricidade', status: 'not_started', notes: '' },
    ],
  },
  {
    id: 'chemistry', name: 'Química', icon: '🧪', color: 'success',
    topics: [
      { id: 'c1', name: 'Química Orgânica', status: 'not_started', notes: '' },
      { id: 'c2', name: 'Química Inorgânica', status: 'not_started', notes: '' },
      { id: 'c3', name: 'Estequiometria', status: 'not_started', notes: '' },
      { id: 'c4', name: 'Termoquímica', status: 'not_started', notes: '' },
      { id: 'c5', name: 'Eletroquímica', status: 'not_started', notes: '' },
    ],
  },
  {
    id: 'programming', name: 'Programação/TI', icon: '💻', color: 'info',
    topics: [
      { id: 'pr1', name: 'Lógica de Programação', status: 'not_started', notes: '' },
      { id: 'pr2', name: 'Estrutura de Dados', status: 'not_started', notes: '' },
      { id: 'pr3', name: 'Algoritmos', status: 'not_started', notes: '' },
      { id: 'pr4', name: 'Banco de Dados', status: 'not_started', notes: '' },
      { id: 'pr5', name: 'Redes', status: 'not_started', notes: '' },
    ],
  },
];
