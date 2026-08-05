# Annotation Activity Console - Frontend

A production-ready Next.js (App Router) & Redux Toolkit application designed for real-time task management, data normalization, and safe SSE streaming.

---

## 🛠️ Tech Stack
* **Framework:** Next.js (App Router, React 18, TypeScript strict mode)
* **State:** Redux Toolkit (`createEntityAdapter`, slices, memoized selectors)
* **Styling:** Tailwind CSS
* **Sanitization:** DOMPurify
* **Testing:** Jest + React Testing Library

---

## 🚀 Quick Start

### 1. Environment Setup
Create a `.env` file in `annotation-assignment/frontend/`:
```env
NEXT_PUBLIC_BASE_URL=http://localhost:4000
NEXT_PUBLIC_WS_URL=ws://localhost:4000/ws