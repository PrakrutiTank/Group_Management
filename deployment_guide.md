# GroupHub Deployment & Setup Guide

This document describes how to configure, run, and deploy the **GroupHub** MERN stack application.

---

## 1. Local Development Setup

### Prerequisites
- **Node.js** (v18 or higher recommended)
- **MongoDB** (Local instance running on `mongodb://localhost:27017` or a MongoDB Atlas cloud URI)

### Backend Configuration
1. Open the `backend/` directory.
2. Verify the `.env` file exists (or create one copying `.env.example`).
3. Set your configuration keys:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/grouphub
   JWT_SECRET=your_jwt_secret_key_here
   NODE_ENV=development
   ```

### Frontend Configuration
The frontend communicates with the backend via `http://localhost:5000/api`. If you run your server on a custom port, make sure to update `API_URL` and Socket connection URI in `frontend/src/context/AuthContext.jsx` and `frontend/src/pages/GroupDetailsPage.jsx`.

### Running the Application

1. **Start the Backend Server**:
   ```bash
   cd backend
   npm run dev
   ```
   The backend will start on port `5000`.

2. **Start the Frontend Development Client**:
   ```bash
   cd frontend
   npm run dev
   ```
   Vite will spin up the hot-reloading development server (typically on `http://localhost:5173`). Open this URL in your browser.

---

## 2. Production Deployment

### MongoDB Cloud Setup (MongoDB Atlas)
1. Register at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free shared cluster.
3. Under **Database Access**, create a user with read/write permissions.
4. Under **Network Access**, whitelist your deployment platform IP (or allow access from anywhere `0.0.0.0/0` for initial ease).
5. Retrieve your cluster connection string (e.g. `mongodb+srv://<username>:<password>@cluster.mongodb.net/grouphub?retryWrites=true&w=majority`).

---

### Backend Deployment (e.g., Render, Heroku, Railway)

#### Deploying on Render:
1. Push the repository to GitHub.
2. Sign in to [Render](https://render.com) and create a new **Web Service**.
3. Select your repository.
4. Set the following details:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Under **Environment**, add the environment variables:
   - `PORT`: `10000` (or leave empty, Render assigns this automatically)
   - `MONGODB_URI`: *Your MongoDB Atlas connection string*
   - `JWT_SECRET`: *A secure random secret phrase*
   - `NODE_ENV`: `production`
6. Click **Deploy Web Service**. Render will output a live URL (e.g. `https://grouphub-api.onrender.com`).

---

### Frontend Deployment (e.g., Vercel, Netlify, Render Static)

#### Deploying on Vercel:
1. Install Vercel CLI or link your GitHub account on [Vercel](https://vercel.com).
2. Create a new project pointing to your repository.
3. Configure the settings:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Set up the Environment Variables in your Vercel project dashboard:
   - `VITE_API_URL`: Set this to your live Express backend API URL (e.g., `https://grouphub-api.onrender.com/api`).
   - `VITE_SOCKET_URL` (optional): If your Socket.io WebSocket connection URL is different from the base API URL. If left empty, it automatically defaults to `VITE_API_URL` without the `/api` path.
5. Deploy. Vercel will output a live URL (e.g., `https://grouphub.vercel.app`).
   *Note: Client-side routing is handled automatically via the included `vercel.json` rewrite configuration.*

---

## 3. Production File Upload Configuration (Optional)
Currently, file uploads default to saving local files in the `backend/uploads` directory. For production cloud deployments (where filesystem storage is ephemeral), we recommend integrating **Cloudinary** or **AWS S3**:

To switch to Cloudinary:
1. Install `cloudinary` and `multer-storage-cloudinary` inside the backend.
2. Configure environment keys:
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
3. Modify `backend/middleware/upload.js` to upload directly to Cloudinary instead of diskStorage.
