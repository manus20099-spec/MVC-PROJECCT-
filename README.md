# mvc-setup

Express, MongoDB, JWT, and a small frontend in `public/`.

## Configure
1. Copy `.env.example` to `.env`.
2. Set `MONGO_URI` to your MongoDB connection string.
3. Replace `JWT_SECRET_KEY` with a long random secret. Never commit `.env`.
4. Set `EXPIRES_IN` (for example, `1h`) and optionally `PORT`.

## Run

```sh
npm install
npm run start:dev
```

Open http://localhost:3000 (or the configured port).

## Tests

```sh
npm test
```

New passwords are stored using salted scrypt hashes. Existing plain-text passwords are upgraded to hashes after a successful login. Password reset endpoints are unavailable until an email and token flow is configured.
