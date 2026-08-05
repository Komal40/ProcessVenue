# Architectural Decisions & Technical Tradeoffs

## 1. State Management: RTK Slices vs RTK Query
* **Decision:** Used Redux Toolkit with `createSlice`, `createAsyncThunk`, and `createEntityAdapter`.
* **Tradeoff:** RTK Query provides out-of-the-box caching and auto-revalidation, but managing a hybrid state where WebSocket events arbitrarily update items (including items not currently in the paginated response window) is much cleaner with `createEntityAdapter`.
* **Reasoning:** `createEntityAdapter` provides $O(1)$ lookup for task updates via WS (`upsertOne`/`updateOne`) without invalidating query caches or causing whole-tree re-renders.

---

## 2. Data Normalization & Messy Data Strategy
* **Location:** `src/utils/normalize.ts`
* **Handling Irregular Types:** The backend sends `'video'` which isn't in the standard types enum. Mapped non-standard types to an `'unknown'` fallback rather than throwing runtime errors or dropping the task.
* **Status Normalization:** Case/spelling inconsistencies (`InProgress`, `in_progress`, `QA`, `BLOCKED`) are converted to strict lower-snake-case enums (`todo`, `in_progress`, `done`, `qa`, `blocked`).
* **Mixed Timestamps:** Normalized ISO 8601 string dates and UNIX epoch numbers into consistent epoch milliseconds (`number`) for $O(1)$ date sorting.
* **Type Narrowing:** Used discriminated unions for tasks so TypeScript enforces valid metadata fields depending on media type.

---

## 3. Real-Time WebSocket Merge Strategy & Unloaded Tasks
* **Location:** `src/hooks/useTaskFeed.ts`
* **Handling Unloaded Tasks:** When a WebSocket event (e.g. `task.updated` for `t125`) arrives for a task not present in the current paginated view:
  * If the full entity payload exists, `upsertOne` merges it into the Redux store seamlessly.
  * If the payload is partial (e.g. only `annotation.created`), the event is stored in an unmerged queue or safely fetched on-demand via `/api/tasks/:id` to prevent corrupting state with incomplete objects.
* **Strict Mode Memory Leaks:** Cleanly handled WebSocket teardown in `useEffect` cleanup to avoid duplicate subscriptions during React 18 double-mounting.

---

## 4. Safe Streamed Markdown Rendering & XSS Protection
* **Location:** `src/components/TaskSummaryStream.tsx`
* **XSS Sanitization:** The SSE endpoint streams raw HTML tags (`<img onerror=...>`, `<script>`).
* **Sanitization Layer:** Streamed chunks are appended to a buffer and processed through **`DOMPurify.sanitize()`** before being passed to `react-markdown` via `dangerouslySetInnerHTML` or custom elements.
* **Stream Cancellation:** Uses `AbortController` on the SSE stream. Switching selected tasks aborts active fetch/reader connections instantly to prevent race conditions.

---

## 5. Client-Side Persistence & Revalidation Strategy
* **Location:** `src/utils/storage.ts` using `localforage` (IndexedDB).
* **Approach:** Stored the normalized task list in IndexedDB asynchronously.
* **Stale-While-Revalidate:** On app mount, cached tasks from IndexedDB render immediately while a background HTTP request fetches fresh server data.
* **UI Indicator:** Displayed a subtle `Cached / Revalidating...` badge on top of the task list to prevent stale data confusion.

---

## 6. Bug Hunt Findings in `buggy/TaskTicker.tsx` (Part 2 Analysis)

### Bug 1: Stale Enclosure in `setInterval` (Clock Bug)
* **Root Cause:** `setInterval` closure captured `tick` state (`setTick(tick + 1)`), causing `tick` to never increment past `1`.
* **Fix:** Replaced with functional state update `setTick((prev) => prev + 1)`.

### Bug 2: Missing Cleanup in Effects (Memory Leak)
* **Root Cause:** Neither the `setInterval` in Effect A nor fetch effect had proper cleanup/abort functions on unmount.
* **Fix:** Returned `clearInterval(id)` and added `AbortController` to fetch calls.

### Bug 3: Direct Array Mutation in State Setter
* **Root Cause:** `prev.push(t)` directly mutates React state array reference instead of returning a new array copy.
* **Fix:** Replaced with immutable updater: `setTasks((prev) => [...prev, t])`.

### Bug 4: In-Place `Array.prototype.sort()` Mutation
* **Root Cause:** `tasks.sort(...)` mutates state array directly on every render cycle, triggering infinite re-render loops or unexpected UI jumps.
* **Fix:** Sorted a shallow copy: `[...tasks].sort((a, b) => b.updatedAt - a.updatedAt)`.

### Bug 5: Missing Null Check & Unhandled Async Operations
* **Root Cause:** Fetching `${apiBase}/api/tasks/${selectedId}` executes even when `selectedId` is `null`, producing 404 errors.
* **Fix:** Added guard clause `if (!selectedId) return;`.

---

## 7. AI Tool Usage & Verification
* **Tool Used:** Gemini / ChatGPT for initial boilerplate generation and test scenario mocks.
* **Verification:** Code was verified by running `npm test`, testing edge cases against dirty server payloads manually, and inspecting browser console network logs.