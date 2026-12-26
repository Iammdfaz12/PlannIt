# PlannIt

A task manager. Users sign in and add, edit, delete, pin, search and filter their own tasks.

- **Frontend:** React, Vite, Tailwind CSS, Firebase Authentication and Firestore (user names)
- **Backend:** Express, MongoDB (tasks), Firebase Admin (checks who is calling)

## Setup

You need Node.js 22 or later, a MongoDB database, and a Firebase project with email/password sign-in and Firestore turned on.

1. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`. Fill in the values.
2. Start the backend:

   ```sh
   cd backend
   npm install
   npm run dev
   ```

3. In a second terminal, start the frontend:

   ```sh
   cd frontend
   npm install
   npm run dev
   ```

4. Open http://localhost:5173.

`node_modules` is specific to the operating system. Reinstall it if you move the project between Windows and Linux.

## Scripts

| Folder | Command | Purpose |
| --- | --- | --- |
| backend | `npm run dev` | Run and restart on changes |
| backend | `npm start` | Run in production |
| backend | `npm test` | Run the API tests (no database needed) |
| frontend | `npm run dev` | Run the development server |
| frontend | `npm run build` | Build to `dist` |
| frontend | `npm run lint` | Check the code |

## API

Every request needs an `Authorization: Bearer <Firebase ID token>` header. The user comes from the token, so users can only reach their own tasks.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/tasks` | List tasks |
| POST | `/tasks` | Add a task |
| PUT | `/tasks/:id` | Edit a task |
| PUT | `/tasks/:id/pin` | Pin or unpin a task |
| DELETE | `/tasks/:id` | Delete a task |

## Deployment

- Deploy the backend and frontend together. They must agree on the token header.
- **Backend:** set `DATABASE_URL`, `FIREBASE_PROJECT_ID` and `FRONTEND_URL` (the exact address of the deployed site).
- **Frontend:** set all the `VITE_APP_*` values before building.
- Set Firestore rules so users can read and write only their own `users/<uid>` document.
