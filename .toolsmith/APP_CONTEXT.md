# Application Context: BrainQuiz-React Visual Storefront

## 1. Product Vision
Full-stack visual e-commerce store with search, category filtering, shopping cart, and order summary.

## 2. Target Users
Developers, teams, and end-users needing an intuitive, production-grade interface.

## 3. Core Features
- **F-001**: Product Catalog Grid & Search (in-progress) - Searchable grid with price badges and category chips
- **F-002**: Interactive Slide-over Cart Drawer (in-progress) - Item quantity adjustments, subtotal tally, and remove actions
- **F-003**: One-Click Checkout Modal (planned) - Shipping details form with order confirmation modal
- **F-004**: MERN REST API Backend Sync (planned) - Express endpoints for product inventory and order creation

## 4. Architecture & Tech Stack
- Frontend: React + Vite
- Backend: None (browser-only app)
- Database: Browser localStorage
- UI & Styling: Tailwind CSS + Framer Motion Animations

## 5. File Structure
- `src/App.tsx`: E-commerce store with catalog, filter tabs, and cart sidebar

- `.toolsmith/`: Repository memory and specification tracking

## 6. Project layout
browser app at the project root (no API).


## 7. Development Workflow
1. Toolsmith writes code through the selected AI model (Develop page: plan, diff, apply, undo)
2. TypeScript type-check of the app
3. The app's own test script runs when one exists
4. Live preview from the dev server
