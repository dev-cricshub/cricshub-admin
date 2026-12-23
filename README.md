# CricsHub Admin

Admin panel for admin.cricshub.com. Only accounts listed in the backend's `ADMIN_USER_IDS` can sign in (phone + OTP).

- Dashboard: users, matches, tournaments, auctions, revenue
- Users, purchases, auctions, tournaments, matches
- UPI approvals (approve / reject manual payments)
- Prices (real and struck-through) for bundles, add-ons, subscriptions and the auction fee — live without a deploy
- Free overlay access by phone number
- Minimum app version (force update)

## Run

```bash
npm install
NEXT_PUBLIC_API_URL=http://localhost:8080 npm run dev   # http://localhost:3100
```

`NEXT_PUBLIC_API_URL` defaults to `https://prod.cricshub.com`. The backend must allow this site's origin in `CORS_ALLOWED_ORIGINS`.
