require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Google Gen AI
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY // Ensure you have this set in a .env file
});

const PORT = process.env.PORT || 5000;

// Our real time data endpoint that generates content via Gemini
app.get('/api/state', async (req, res) => {
    try {
        const prompt = `You are an AI logistics network simulator.
Generate a JSON output with the exact following schema:
{
  "shipments": [
    {
      "id": "string", // Format e.g., SHP-[number]
      "label": "string",
      "origin": "string",
      "destination": "string",
      "position": [number, number, number], // 3D coordinates like [-15, 0.5, -5] (y should be 0.5, x and z between -30 and 30)
      "targetPosition": [number, number, number],
      "risk_score": number, // 0.0 to 1.0
      "status": "IN_TRANSIT" | "DELAYED" | "PENDING_HUMAN_APPROVAL" | "REROUTED" | "DELIVERED",
      "eta": "string", // ISO string of a future date
      "cargo": "string",
      "ai_recommendation": "string" // or null
    }
  ], // Generate 8 unique shipments
  "logs": [
    { "type": "PATTERN" | "HYPOTHESIS" | "ACTION" | "OBSERVE" | "LEARN", "message": "string" }
  ], // Generate 6 unique entries
  "recommendations": [
    {
      "id": "string", "action": "string", "tier": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
      "confidence": number, "costDelta": "string", "timeDelta": "string",
      "shipmentId": "string", "reasoning": ["string"], "createdAt": "string", // ISO Date
      "baseScores": { "route": number, "carrier": number, "weather": number, "historical": number }
    }
  ], // Generate 3 recommendation
  "decisions": [
    { "id": "string", "timestamp": "string", "action": "string", "shipmentId": "string", "outcome": "SUCCESS" | "PENDING" | "FAILED", "confidence": number }
  ], // Generate 3 decision
  "insights": [
    { "type": "string", "title": "string", "detail": "string", "confidence": number }
  ], // Generate 4 insights
  "warehouses": [
    { "id": "string", "name": "string", "capacity": number, "throughput": number, "items": number }
  ], // Generate 4 warehouses
  "carriers": [
    { "name": "string", "reliability": number, "onTime": number, "sparkline": [number, number, number, number, number, number] }
  ], // Generate 4 carriers
  "routes": [
    { "corridor": "string", "from": "string", "to": "string", "risk": "green"| "amber"| "red", "volume": number, "delay": "string" }
  ], // Generate 6 routes
  "notifications": [
    { "type": "STUCK" | "DELAY" | "AI_INSIGHT" | "REROUTE" | "CARRIER_SWAP" | "SLA_BREACH" | "WEATHER" | "CUSTOMS" | "TEMPERATURE" | "DELIVERY", "title": "string", "message": "string", "severity": "info" | "warning" | "critical" }
  ] // Generate 3
}
Do not include markdown code block syntax (like \`\`\`json). Just pure JSON. Provide highly variable geographic and logistics data.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                temperature: 0.9,
            }
        });
        
        let result = response.text;
        // Strip markdown just in case the model ignored the instruction
        result = result.replace(/^```[a-z]*\n/i, '').replace(/\n```$/i, '');
        const data = JSON.parse(result);
        return res.json(data);
    } catch (error) {
        console.error("Gemini API Error:", error);
        return res.status(500).json({ error: 'Failed to generate real-time data', details: error.message });
    }
});

// A dummy profession endpoint representing multi-tenant features mentioned
app.get('/api/professions/layouts', (req, res) => {
    // According to problem statement: creative writing team, legal team, journalistic teams
    res.json({
        professions: [
            { id: 'logistics', name: 'Logistics \u0026 Supply Chain', features: ['TacticalMap', 'ReasoningTerminal', 'NetworkIntelligence'] },
            { id: 'creative', name: 'Creative Writing', features: ['NarrativeMemory', 'StructuredTimelines', 'IdeaBoards'] },
            { id: 'legal', name: 'Legal Team', features: ['PrecedentTracking', 'StructuredCaseViews', 'RiskFlagging'] },
            { id: 'journalism', name: 'Journalistic Teams', features: ['EditorialPipelines', 'SchedulingViews', 'CollaborativeDrafting'] }
        ]
    });
});

app.listen(PORT, () => {
    console.log(`Smart Workspace Backend running on port ${PORT}`);
});
