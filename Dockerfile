# ─────────────────────────────────────────────────────────────
# Playwright Test Runner — Docker Image
#
# Usage:
#   docker build -t pw-tests .
#
#   # Run all tests
#   docker run --rm pw-tests
#
#   # Run smoke suite
#   docker run --rm pw-tests npx playwright test --grep @smoke
#
#   # Run a specific project
#   docker run --rm pw-tests npx playwright test --project=api
#
#   # Run with env overrides
#   docker run --rm -e BASE_URL=https://staging.myapp.com pw-tests
#
#   # Extract HTML report after run
#   docker run --rm -v $(pwd)/reports:/app/playwright-report pw-tests
# ─────────────────────────────────────────────────────────────

# Use Playwright's official image — includes browsers + OS deps
FROM mcr.microsoft.com/playwright:v1.50.0-noble

# Set working directory
WORKDIR /app

# Copy dependency files first (leverages Docker layer caching)
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy the rest of the project
COPY . .

# Default environment variables (can be overridden at runtime)
ENV CI=true
ENV ENV=staging
ENV BASE_URL=https://the-internet.herokuapp.com
ENV API_BASE_URL=https://jsonplaceholder.typicode.com
ENV WORKERS=2

# Default command — run all tests
CMD ["npx", "playwright", "test"]
