
# ProcessVenue - Annotation Activity Console

Full-stack technical assessment submission featuring a Next.js (App Router) frontend and a Node.js mock server with WebSockets and Server-Sent Events (SSE).


### Folder Structure
src/
├── app/                  # Next.js App Router (page.tsx, StoreProvider.tsx)
├── components/           # TaskTable, TaskDetailSidebar, TaskSummary, TaskTicker
│   └── __tests__/        # RTL component test suites
├── domain/               # Domain models, normalize.ts & data contracts
│   └── __tests__/        # Normalizer unit tests
├── hooks/                # useWebSocket custom stream hook
├── store/                # Redux Toolkit store & tasksSlice (Entity Adapter)
│   └── __tests__/        # Redux slice unit tests
└── utils/                # Helpers (baseUrl, statusHelpers, streamParser)


### Start Mock Server
cd mock-server
npm install
node server.js


### Start Frontend Application
cd frontend
npm install
npm run dev


### Run Tests
cd frontend
npm test
