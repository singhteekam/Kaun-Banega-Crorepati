# Application Context: BrainQuiz-React Task Flow Studio

## 1. Product Vision
Full-stack task and project management Kanban board with drag-and-drop, priority tags, and status columns.

## 2. Target Users
Developers, teams, and end-users needing an intuitive, production-grade interface.

## 3. Core Features
- **F-001**: Kanban Column Workflow (in-progress) - Todo, In Progress, and Completed task columns
- **F-002**: Quick Task Creation & Inline Edit (in-progress) - Create task modal with priority chips and due dates
- **F-003**: Priority Filtering & Search (planned) - Instant search filtering by keyword and priority tag

## 4. Architecture & Tech Stack
- Frontend: React + TypeScript + Tailwind CSS
- Backend: None (browser-only app)
- Database: Browser localStorage
- UI & Styling: Tailwind CSS Dark Theme + Lucide Icons

## 5. File Structure
- `src/App.tsx`: Main board state, columns (Todo, In Progress, Done), and modal

- `.toolsmith/`: Repository memory and specification tracking

## 6. Project layout
browser app at the project root (no API).


## 7. Development Workflow
1. Toolsmith writes code through the selected AI model (Develop page: plan, diff, apply, undo)
2. TypeScript type-check of the app
3. The app's own test script runs when one exists
4. Live preview from the dev server
