# Vercel deployment

Import this repository as a separate Vercel project. The framework preset should be Next.js and the repository root is the project root.

Configure this environment variable for Production (and Preview only if preview deployments should call the production API):

```dotenv
NEXT_PUBLIC_API_URL=https://api.example.com/api
```

After assigning the final store domain, set the same origin (without a trailing slash) as `FRONTEND_AUTOS_URL` in the backend `deployment/api.env`. This value is also used for Paystack marketplace callback URLs. Recreate the backend containers after changing it.

The API must be reachable over HTTPS before building this project. Store images are served by the API `/storage/` endpoint; the Next configuration derives the permitted image hostname from `NEXT_PUBLIC_API_URL` at build time.

Run `npm run lint` and `npm run build` before promoting a deployment. After deployment, test customer registration, login, cart, checkout, Paystack callback, and order history from the final custom domain.
