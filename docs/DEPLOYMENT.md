# Deployment Guide

This guide covers various deployment options for CodeFlow Editor.

## Local Development

### Prerequisites
- Node.js 18 or higher
- npm 9 or higher

### Steps

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Application available at http://localhost:3000
```

## Production Build

```bash
# Build optimized production bundle
npm run build

# Preview the production build
npm run preview
```

The production build outputs to the `dist/` directory with:
- Minified JavaScript bundles
- Optimized CSS
- Source maps for debugging

## Docker Deployment

### Using Docker Compose (Recommended)

```bash
# Build and start
docker-compose up --build

# Run in background
docker-compose up -d --build

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### Using Docker Directly

```bash
# Build the image
docker build -t codeflow-editor .

# Run the container
docker run -p 3000:3000 codeflow-editor

# Run in background
docker run -d -p 3000:3000 --name codeflow codeflow-editor
```

### Health Monitoring

The Docker Compose configuration includes a health check:

```yaml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:3000"]
  interval: 10s
  timeout: 5s
  retries: 5
  start_period: 30s
```

Check container health:
```bash
docker ps
# Look for (healthy) in the STATUS column
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `APP_PORT` | `3000` | Port the application runs on |
| `NODE_ENV` | `development` | Environment mode |
| `HOST` | `0.0.0.0` | Host binding address |

Copy `.env.example` to `.env` and adjust as needed:
```bash
cp .env.example .env
```

## Troubleshooting

### Port Already in Use
```bash
# Find and kill the process using port 3000
npx kill-port 3000
```

### Docker Build Fails
```bash
# Clean Docker cache and rebuild
docker-compose build --no-cache
```

### Node Modules Issues
```bash
# Remove and reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```
