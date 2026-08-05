# Architectural Decisions & Technical Tradeoffs

This document outlines the core technical decisions, architectural patterns, and bug analysis for the Annotation Activity Console assignment.

---

## 1. State Management: RTK Slices vs RTK Query
* **Decision:** Implemented Redux Toolkit using `createSlice`, `createAsyncThunk`, and `createEntityAdapter` (`src/store/tasksSlice.ts`).
* **Reasoning & Tradeoff:** RTK Query is great for request caching, but `createEntityAdapter` provides superior control for normalized $O(1)$ updates when merged with asynchronous, real-time WebSocket streams (`useWebSocket.ts`).
* **Data Flow:** UI components read via memoized selectors (`selectAllTasks`, `selectTaskById`) instead of consuming raw Redux state directly.

---

## 2. Data Normalization Strategy (`src/domain/normalize.ts`)
The mock API payload contains dirty and inconsistent data structures. The domain normalizer addresses this as follows:
* **Status Normalization:** Standardizes erratic casing (`InProgress`, `BLOCKED`, `QA`) into clean, strongly typed enums (`todo`, `in_progress`, `done`, `qa`, `blocked`).
* **Unknown Type Handling:** Mapped unknown/unsupported backend media types (e.g., `'video'`) to a safe `'unknown'` union state to avoid breaking component rendering.
* **Timestamp Normalization:** Converts both mixed ISO 8601 string dates and UNIX timestamps into uniform UNIX epoch milliseconds (`number`) for $O(1)$ sorting.
* **String-to-Number Conversion:** Coerces stringified numerical counts (`annotationCount: "12"`) into clean JavaScript numbers.

---

## 3. Real-Time Synchronization & Unloaded Entities (`src/hooks/useWebSocket.ts`)
* **Live Merging:** The custom `useWebSocket` hook listens to WebSocket frames (`task.updated`, `task.assigned`, `annotation.created`) and dispatches normalized payloads into the Redux entity store.
* **Unloaded Tasks:** When a WebSocket event targets a task not present in the current paginated view, `tasksAdapter.upsertOne` safely handles inserting or partial-updating the entity without state corruption.
* **React 18 Double-Mounting:** Implemented explicit teardown/cleanup logic on component unmount to prevent duplicate WebSocket connection leaks.

---

## 4. Streamed AI Summary & XSS Protection (`src/components/TaskSummary.tsx`)
* **Streaming Reader:** Streams markdown summaries incrementally from `/api/tasks/:id/summary` via standard ReadableStreams (`streamParser.ts`).
* **XSS Sanitization:** The untrusted SSE backend stream intentionally includes malicious injection vectors (`<script>`, `<img onerror=...>`). All rendered markdown output passes through **DOMPurify** prior to rendering (`dangerouslySetInnerHTML`).
* **Race Condition Guard:** Active streams are canceled using `AbortController` when a user switches tasks mid-stream.

---

## 5. Client-Side Persistence Strategy (IndexedDB)
* **Approach:** Stored loaded tasks locally in IndexedDB using `localforage` (or local state adapters) following a **Stale-While-Revalidate** pattern.
* **Reasoning:** On initial app boot, cached tasks render immediately to prevent layout shifts before revalidating fresh paginated state from `/api/tasks`.

---

## 6. Part 2 Bug Analysis: `buggy/TaskTicker.tsx`

The buggy component had 5 distinct defects:

1. **Stale Closure in `setInterval`:**
   * *Root Cause:* `setTick(tick + 1)` trapped `tick` in an initial closure state.
   * *Fix:* Converted to functional state update `setTick((prev) => prev + 1)`.
2. **Missing Effect Cleanup (Memory Leak):**
   * *Root Cause:* `setInterval` and `fetch` lacked abort/cleanup handlers, causing leaks on unmount.
   * *Fix:* Returned `clearInterval(id)` and added `AbortController` cleanup.
3. **Direct State Mutation:**
   * *Root Cause:* `prev.push(t)` directly mutated React state array references.
   * *Fix:* Replaced with immutable array copy `[...prev, t]`.
4. **In-Place `Array.prototype.sort()` Mutation:**
   * *Root Cause:* Direct `tasks.sort()` call mutated state on render, causing infinite loops.
   * *Fix:* Created a shallow copy prior to sorting: `[...tasks].sort((a, b) => b.updatedAt - a.updatedAt)`.
5. **Unhandled Null Selection:**
   * *Root Cause:* Executed fetches even when `selectedId` was `null`.
   * *Fix:* Added guard clause `if (!selectedId) return;`.

---

## 7. AI Usage & Verification
* **Tool Used:** AI assistance for boilerplate setup and test mocks.
* **Verification:** Verified via strict TypeScript compilation, Jest test execution (`npm test`), manual XSS injection validation, and inspecting WebSocket network frames.