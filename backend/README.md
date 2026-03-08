# Intelligent Workspace Backend

This backend implements the intelligence layer for the hackathon problem statement, specifically customized for the Logistics/Supply Chain use case demonstrated in your frontend. 

## How it Addresses the Problem Statement

- **Real-time Dynamic Output**: Generates live, non-repeating data for Shipments, AI Recommendations, Decisions, and Contextual Logs using Google's **Gemini 2.5 Flash** model.
- **Multi-Tenant Architecture Foundation**: Built-in endpoint `/api/professions/layouts` exposes how the system scales across different professions (Logistics, Creative Writing, Legal, Journalism) dynamically configuring their layouts, features, and required AI contexts. 
- **Integrated Intelligence**: By shifting the mock static shipments to the `useLogiStore.ts` via Server-Sent dynamic responses, the frontend now legitimately visualizes autonomous decision trees, bottleneck pattern recognition, and multi-variable reasoning in an integrated, non-intrusive way.

## Setup Instructions

1. **Add your Gemini API Key**:
   Open `.env` in the `backend/` folder and paste your key inside:
   ```env
   GEMINI_API_KEY=your_actual_key_here
   PORT=5000
   ```
2. **Start the Backend**:
   Ensure you're inside the `backend` folder and run:
   ```bash
   npm install
   node index.js
   ```
   The backend will start on `http://localhost:5000`.

3. **Start the Frontend**:
   The frontend has been successfully updated to poll the new real-time endpoint automatically. Make sure dependencies are installed, then run:
   ```bash
   cd ../frontend
   npm i
   npm run dev
   ```

Enjoy your real-time intelligent workspace!
