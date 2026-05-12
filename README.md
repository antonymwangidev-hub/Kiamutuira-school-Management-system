# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Secure User Management

Admins manage users from the browser through Supabase Edge Functions:

- `create-user` creates Supabase Auth users and profiles.
- `list-users` lists every registered Supabase Auth user, including users without profile rows.
- `set-user-role` assigns or changes roles by upserting the matching profile row.

The browser only uses the anon key and the signed-in admin session; the service role key must stay in Supabase function secrets.

Deploy the functions with:

```sh
npx supabase functions deploy create-user --no-verify-jwt --project-ref qgdlruljyactptmiqgwm
npx supabase functions deploy list-users --no-verify-jwt --project-ref qgdlruljyactptmiqgwm
npx supabase functions deploy set-user-role --no-verify-jwt --project-ref qgdlruljyactptmiqgwm
```

Set these function secrets in Supabase:

```sh
npx supabase secrets set SUPABASE_URL=your-project-url SUPABASE_ANON_KEY=your-anon-key SUPABASE_SERVICE_ROLE_KEY=your-service-role-key APP_ORIGIN=http://localhost:5173 --project-ref qgdlruljyactptmiqgwm
```

If the browser says `Failed to send a request to the Edge Function`, first check that the hosted endpoint exists:

```sh
npx supabase functions list --project-ref qgdlruljyactptmiqgwm
```

`create-user`, `list-users`, and `set-user-role` must appear in that list.

# Kiamutuira-school-Management-system
