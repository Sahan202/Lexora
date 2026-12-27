# Publish Lexora with GitHub and Vercel

## Repository

This folder is the application root. Commit only this folder, not the old React template above it.

The repository ignores `.env.local`, all other secret environment files, dependencies, local browser profiles in `.next`, npm cache and Vercel account metadata. `.env.example` contains variable names only.

Create an empty GitHub repository named `lexora`, then connect and push:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/lexora.git
git push -u origin main
```

Use the browser login prompt if Git Credential Manager requests authentication. Do not paste access tokens or API keys into chat.

## Free personal hosting

1. Sign into https://vercel.com with your GitHub account.
2. Select Add New → Project, then import the `lexora` repository.
3. Choose the Hobby plan for eligible personal/non-commercial use. Do not select a paid team or add paid services.
4. Root Directory: `.` when the repository contains just this app. Framework: Next.js. Build: `npm run build`. Install: `npm ci`.
5. Add the following server-side environment variables in Vercel before deploying:
   - `GEMINI_API_KEY`: the existing value from your local `.env.local`.
   - `GEMINI_MODEL`: `gemini-3.5-flash-lite`, or the model configured locally.
6. Deploy and open the HTTPS `.vercel.app` address.

Never prefix the API key with `NEXT_PUBLIC_` and never upload `.env.local` to GitHub. Environment-variable changes require a new deployment. Vercel hosting and Gemini usage have separate quotas; free hosting does not make Gemini usage unlimited or free.

## Check the live app

- The Lexora home page and Text scan section load.
- Camera permissions work on HTTPS.
- Object scanning and text translation each return a result.
- Browser developer tools show no API key in downloaded JavaScript or requests to your app.

Each push to the connected production branch triggers a new Vercel deployment. Before sharing widely, configure the project's Vercel Firewall rate limits and usage controls for the public recognition routes.

References: https://vercel.com/docs/plans/hobby and https://vercel.com/docs/projects/deploy-from-cli
