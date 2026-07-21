# Application
# Environment: development, production
NODE_ENV=development
HOST=localhost
PORT=3000
APP_LANGUAGE=vi
FALLBACK_LANGUAGE=vi
TZ=Asia/Ho_Chi_Minh
REQUEST_BODY_LIMIT=50mb
ENABLE_CRON=false

# Database
DB_HOST=postgresql
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=
DB_DATABASE=nvqs_v1

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=1d
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
JWT_REFRESH_EXPIRES_IN=7d

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_PREFIX=nvqs_v1
