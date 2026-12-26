1. Prepare the repository
Push the project to GitHub.
Do not commit .env files or credentials. The backend’s .env.example lists the required backend variable names.
The project folders are nested under day19, so set each hosting service’s root directory accordingly.
2. Set up MongoDB Atlas
Create an Atlas cluster and a database user with a strong password.
Configure Network Access so Render can reach the cluster. Prefer Render’s static outbound IPs if your plan supports them; avoid leaving broad access such as 0.0.0.0/0 enabled permanently.
Copy the Atlas connection string and use it as MONGO_URI. URL-encode special characters in the database password.
3. Deploy the backend to Render
Create a Web Service from your GitHub repository.
Set Root Directory to day19/Backend.
Use:
Build command: npm install
Start command: npm start
Health check path: /health
Add these environment variables in Render’s dashboard:
MONGO_URI — Atlas connection string
JWT_SECRET — long, random secret
JWT_REFRESH_SECRET — a separate long, random secret
IMAGEKIT_PRIVATE_KEY — required for post/story media uploads
CLIENT_URL — your exact frontend origin, e.g. https://app.example.com
NODE_ENV — production
LOG_LEVEL — info
Let Render supply PORT; the server reads it in server.js.
Deploy, then confirm https://<your-render-service>/health returns a successful response.
4. Deploy the frontend to Vercel
Import the same GitHub repository as a Vercel project.
Set Root Directory to day19/Frontend and framework to Vite.
Use:
Build command: npm run build
Output directory: dist
Add these environment variables in Vercel:
VITE_API_URL — https://api.example.com/api/v1
VITE_SOCKET_URL — https://api.example.com
Deploy. Vite’s development proxy setting is not used for the production API URL; the frontend reads these values through client.js.
If refreshing a route such as /reels returns a 404, configure Vercel’s SPA fallback to serve index.html for app routes.
5. Connect custom domains and verify
Add app.example.com to Vercel and api.example.com to Render; configure DNS using the records each platform provides.
Set Render’s CLIENT_URL to the exact frontend origin, with no trailing slash. If you need multiple origins, separate them with commas.
Redeploy the backend after changing CLIENT_URL, and redeploy the frontend after changing either VITE_ variable.
Test registration/login, refresh after login, post/story uploads, saved collections, Reels, and Socket.IO messaging.