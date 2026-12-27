export interface ShowcaseRecord {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  status: string;
  value: number;
  tag: string;
  notes: string;
}

export interface QuizCardItem {
  prompt: string;
  answer: string;
  hint: string;
}

export const SHOWCASE_CONFIG = {
  id: "school-library-book-catalog",
  title: "School Library Book Catalog",
  shortLabel: "Library Catalog",
  categoryLabel: "Campus, Event & Everyday Apps",
  description: "Search shelves, check copy availability, reserve popular titles, and track return status.",
  badge: "Catalog",
  accent: "#0F766E",
  secondary: "#B45309",
  widgetKind: "tracker",
  tabs: ["Catalog","Availability","Shelf Guide"],
  kpiLabels: ["Titles","Available","Shelf Score"],
  itemNoun: "Title",
  searchPlaceholder: "Search book, author, or shelf code...",
  addButtonLabel: "Add Title",
  statuses: ["Checked Out","Reserved","Available"],
  highlights: ["Instant shelf code lookup","Available vs Reserved filters","Quick reservation status cycle"],
  quickActions: ["Reserve book copy","Add new arrival","Filter available now"],
  timerMinutes: 25,
  storageKey: "nairova_showcase_school-library-book-catalog",
  notesStorageKey: "nairova_showcase_notes_school-library-book-catalog",
};

export const INITIAL_RECORDS: ShowcaseRecord[] = [
  {
    "id": "lib-1",
    "title": "Brief Answers to Big Questions",
    "subtitle": "Stephen Hawking · Shelf SCI-12",
    "meta": "3 copies",
    "status": "Available",
    "value": 94,
    "tag": "Science",
    "notes": "Located in Senior Science aisle, row 2."
  },
  {
    "id": "lib-2",
    "title": "Amari and the Night Brothers",
    "subtitle": "B. B. Alston · Shelf FIC-04",
    "meta": "1 copy left",
    "status": "Reserved",
    "value": 82,
    "tag": "Fantasy",
    "notes": "Held at front desk for Grade 6 pickup."
  },
  {
    "id": "lib-3",
    "title": "Illustrated World Atlas",
    "subtitle": "DK Publishing · Shelf REF-01",
    "meta": "Reference Only",
    "status": "Available",
    "value": 100,
    "tag": "Reference",
    "notes": "Use in reading hall for geography projects."
  },
  {
    "id": "lib-4",
    "title": "Coding Games in Python",
    "subtitle": "Carol Vorderman · Shelf TEC-07",
    "meta": "Due Friday",
    "status": "Checked Out",
    "value": 60,
    "tag": "Tech",
    "notes": "Waitlist open; notify when returned."
  }
];

export const QUIZ_CARDS: QuizCardItem[] = [
  {
    "prompt": "Key detail for: Brief Answers to Big Questions?",
    "answer": "Stephen Hawking · Shelf SCI-12 (Available)",
    "hint": "Located in Senior Science aisle, row 2."
  },
  {
    "prompt": "Key detail for: Amari and the Night Brothers?",
    "answer": "B. B. Alston · Shelf FIC-04 (Reserved)",
    "hint": "Held at front desk for Grade 6 pickup."
  },
  {
    "prompt": "Key detail for: Illustrated World Atlas?",
    "answer": "DK Publishing · Shelf REF-01 (Available)",
    "hint": "Use in reading hall for geography projects."
  },
  {
    "prompt": "Key detail for: Coding Games in Python?",
    "answer": "Carol Vorderman · Shelf TEC-07 (Checked Out)",
    "hint": "Waitlist open; notify when returned."
  }
];