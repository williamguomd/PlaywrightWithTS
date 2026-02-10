# Playwright TypeScript Automation Framework

A **production-level** end-to-end test automation framework built with [Playwright](https://playwright.dev/) and TypeScript. Supports **GUI**, **API**, and **video performance** testing with industry best practices baked in.

---

## Architecture

```
PlayWrightTypeScript/
├── .github/workflows/       # CI/CD pipeline (GitHub Actions)
├── src/
│   ├── api/                 # API client & typed endpoint wrappers
│   │   ├── api-client.ts    # Generic HTTP client (GET/POST/PUT/PATCH/DELETE)
│   │   └── endpoints/       # Per-resource API classes
│   ├── config/              # Environment configuration (dotenv)
│   ├── data/                # Test harness files
│   │   └── video-test-harness.html  # HTML page for video perf tests
│   ├── fixtures/            # Custom Playwright fixtures (DI for tests)
│   │   ├── base.fixture.ts  # GUI test fixtures (page objects + API)
│   │   ├── api.fixture.ts   # API-only test fixtures
│   │   └── video.fixture.ts # Video performance test fixtures
│   ├── models/              # TypeScript interfaces / types
│   │   ├── api.models.ts    # API request/response types
│   │   └── video-metrics.models.ts  # TTFF, CDN, readyState types
│   ├── pages/               # Page Object Model (POM)
│   │   ├── base.page.ts     # Abstract base page (common actions)
│   │   ├── home.page.ts     # Home page object
│   │   ├── login.page.ts    # Login page object
│   │   ├── checkboxes.page.ts # Checkboxes page object
│   │   ├── video-player.page.ts # Video performance instrumentation
│   │   └── components/      # Reusable UI components
│   └── utils/               # Helpers (logger, test data, constants)
├── tests/
│   ├── gui/                 # Browser-based UI tests
│   │   ├── home.spec.ts     # Home page tests
│   │   ├── login.spec.ts    # Login form tests
│   │   ├── checkboxes.spec.ts # Checkbox interaction tests
│   │   ├── video-ttff.spec.ts # Time to First Frame tests
│   │   └── video-cdn-performance.spec.ts # CDN readyState monitoring
│   └── api/                 # API-only tests (no browser)
│       ├── posts.spec.ts    # CRUD tests for /posts
│       ├── posts-advanced.spec.ts # Schema validation, performance
│       └── users.spec.ts    # User endpoint tests
├── playwright.config.ts     # Multi-project Playwright configuration
├── global-setup.ts          # Runs once before all tests
├── global-teardown.ts       # Runs once after all tests
├── Dockerfile               # Containerised test runner
├── docker-compose.yml       # Pre-defined suite services
└── .env                     # Environment variables (not committed)
```

## Target Applications

| Layer | Application | URL |
|---|---|---|
| **GUI** | The Internet (Herokuapp) | https://the-internet.herokuapp.com |
| **API** | JSONPlaceholder | https://jsonplaceholder.typicode.com |

Both are free, publicly available, and ideal for test automation practice.

---

## Key Features

| Feature | Details |
|---|---|
| **Page Object Model** | Abstract `BasePage` with built-in actions, waits, and assertions |
| **Custom Fixtures** | Dependency injection of page objects & API clients into every test |
| **Typed API Client** | Generic `ApiClient` wrapping Playwright's `APIRequestContext` |
| **Multi-browser** | Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari |
| **Environment Config** | `.env`-driven; switch between local / dev / staging / prod |
| **Tagging** | `@smoke`, `@regression`, `@e2e`, `@api`, `@gui` for selective runs |
| **Logging** | Winston logger with file + console transports |
| **Retries** | Configurable per-environment; 2 retries on CI |
| **Reporting** | HTML, list, and GitHub reporters; screenshots, video, trace on failure |
| **CI/CD** | GitHub Actions matrix strategy across browsers |
| **Video Performance** | TTFF measurement, CDN readyState monitoring, buffering stall detection |
| **Docker** | Dockerfile + Compose for reproducible, zero-setup test runs |
| **Linting** | ESLint + Prettier for consistent code style |

---

## Getting Started

### Prerequisites

- **Node.js** >= 18 (tested with v24)
- **npm** >= 9
- **Docker** (optional — for containerised runs)

### Installation

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install --with-deps
```

### Environment Setup

```bash
# Copy the example env file and adjust values as needed
cp .env.example .env
```

### Running Tests

```bash
# Run all tests (GUI + API + video)
npm test

# Run only GUI tests (all browsers)
npm run test:ui

# Run only API tests
npm run test:api

# Run smoke tests
npm run test:smoke

# Run regression tests
npm run test:regression

# Run in headed mode (see the browser)
npm run test:headed

# Run in debug mode (Playwright Inspector)
npm run test:debug

# Run a specific test file
npx playwright test tests/api/posts.spec.ts

# Run a specific project (browser)
npx playwright test --project=gui-chromium

# Run video performance tests
npx playwright test --project=video-performance

# View the HTML report
npm run test:report
```

### Running with Docker

Docker provides a fully isolated environment with all browsers pre-installed — no local Node.js or browser setup required.

```bash
# Build the image
docker build -t pw-tests .

# Run all tests
docker run --rm pw-tests

# Run smoke suite
docker run --rm pw-tests npx playwright test --grep @smoke

# Run API tests only
docker run --rm pw-tests npx playwright test --project=api

# Run a specific project
docker run --rm pw-tests npx playwright test --project=gui-chromium

# Override the target URL at runtime
docker run --rm -e BASE_URL=https://staging.myapp.com pw-tests

# Extract HTML report to your host machine
docker run --rm -v $(pwd)/playwright-report:/app/playwright-report pw-tests
```

#### Docker Compose

Pre-defined services are available for common suites:

```bash
# Run all tests
docker compose run --rm tests

# Run smoke suite
docker compose run --rm smoke

# Run API tests
docker compose run --rm api

# Run GUI tests (Chromium)
docker compose run --rm gui
```

Reports are automatically volume-mounted to `./playwright-report` and `./test-results` on your host.

---

## Writing Tests

### GUI Test (using Page Objects)

```typescript
import { test, expect } from '../../src/fixtures/base.fixture';

test.describe('Feature Name @smoke @gui', () => {
  test('should do something', async ({ homePage, page }) => {
    await homePage.navigate();
    await homePage.expectHeadingVisible();
  });
});
```

### API Test

```typescript
import { test, expect } from '../../src/fixtures/api.fixture';
import { HTTP_STATUS } from '../../src/utils/constants';

test.describe('Posts API @smoke @api', () => {
  test('should return post list', async ({ postsApi }) => {
    const response = await postsApi.getPosts();
    expect(response.status).toBe(HTTP_STATUS.OK);
  });
});
```

### Adding a New Page Object

1. Create a file in `src/pages/`, e.g. `dropdown.page.ts`
2. Extend `BasePage` and define locators + actions
3. Register it in `src/fixtures/base.fixture.ts`
4. Use it in tests via destructuring: `async ({ dropdownPage }) => { ... }`

### Video Performance Test

```typescript
import { test, expect } from '../../src/fixtures/video.fixture';
import { DEFAULT_VIDEO_THRESHOLDS } from '../../src/models/video-metrics.models';

test('should measure TTFF',
  { tag: ['@performance', '@video'] },
  async ({ videoPlayer }) => {
    await videoPlayer.loadVideo('https://your-app.com/player', 'https://cdn.example.com/stream.m3u8');
    const metrics = await videoPlayer.measureTTFF();
    expect(metrics.ttffMs).toBeLessThan(DEFAULT_VIDEO_THRESHOLDS.maxTTFFMs);
  },
);
```

### Adding a New API Endpoint

1. Add interfaces to `src/models/api.models.ts`
2. Create a file in `src/api/endpoints/`, e.g. `comments.api.ts`
3. Register it in `src/fixtures/api.fixture.ts`
4. Use it in tests: `async ({ commentsApi }) => { ... }`

---

## Test Tags

Use tags in `test.describe()` or `test()` titles to organise and filter:

| Tag | Purpose |
|---|---|
| `@smoke` | Quick health-check suite |
| `@regression` | Full regression suite |
| `@e2e` | End-to-end flows |
| `@api` | API-only tests |
| `@gui` | Browser UI tests |
| `@critical` | Business-critical paths |
| `@performance` | Performance measurement tests |
| `@video` | Video/streaming tests |

Run filtered:

```bash
npx playwright test --grep @smoke
npx playwright test --grep "@smoke|@critical"
```

---

## CI/CD

The GitHub Actions workflow (`.github/workflows/playwright.yml`) runs:

1. **Lint** — ESLint check on all source files
2. **Test** — Matrix strategy across `gui-chromium`, `gui-firefox`, `gui-webkit`, and `api`
3. **Artifacts** — HTML reports and test results uploaded for 14 days

Trigger manually via `workflow_dispatch` with optional project and tag filters.

---

## Video Performance Testing

The framework includes specialised tests for live video / streaming performance.

### What's Measured

| Metric | What it tells you |
|---|---|
| **TTFF (Time to First Frame)** | Total ms from `play()` to first visible frame — the primary startup quality metric |
| **Time to Metadata** | Network/CDN latency — how long to receive video headers |
| **Metadata to First Frame** | Decode/render time — codec and resolution impact |
| **readyState 2 Duration** | CDN health indicator — stuck here means CDN too slow or segment too large |
| **Time to readyState 4** | When enough data is buffered for uninterrupted playback |
| **Buffering Stalls** | Mid-playback interruptions — CDN can't sustain the bitrate |

### readyState Flow

```
0 HAVE_NOTHING        → No data at all
1 HAVE_METADATA       → Duration/dimensions known
2 HAVE_CURRENT_DATA   → Current frame OK, but NOT enough for next  ← CDN red flag if slow
3 HAVE_FUTURE_DATA    → Enough for current + at least one more frame
4 HAVE_ENOUGH_DATA    → Enough to play through without stalling
```

### Configurable Thresholds

Thresholds are defined in `src/models/video-metrics.models.ts` — tune per your SLA:

```typescript
export const DEFAULT_VIDEO_THRESHOLDS = {
  maxTTFFMs: 3000,           // max 3s to first frame
  maxReadyState2Ms: 2000,    // max 2s stuck at HAVE_CURRENT_DATA
  maxTimeToReadyState4Ms: 5000,
  maxTimeToPlayingMs: 4000,
  maxBufferingStalls: 0,     // zero tolerance for mid-playback stalls
};
```

### Testing Your Own Streams

Swap the URLs in the test files to point at your CDN:

```typescript
const TEST_STREAMS = {
  hls_live: 'https://your-cdn.com/live/stream.m3u8',
  dash_vod: 'https://your-cdn.com/vod/content.mpd',
  mp4_4k: 'https://your-cdn.com/assets/4k-trailer.mp4',
};
```

### Running Video Tests

```bash
# Run all video performance tests
npx playwright test --project=video-performance

# Run only TTFF tests
npx playwright test --project=video-performance --grep "TTFF"

# Run only CDN tests
npx playwright test --project=video-performance --grep "CDN"

# Run all performance-tagged tests
npx playwright test --grep @performance
```

---

## Project Structure Conventions

- **One page object per page/view** — keep them focused
- **Components for shared UI parts** — header, footer, nav, modals
- **One API class per resource** — mirrors REST endpoints
- **Fixtures for DI** — never instantiate page objects inside tests directly
- **Tags for test selection** — enables targeted CI runs
- **No hardcoded values** — use `constants.ts`, `.env`, or `TestData` helpers

---

## License

MIT
