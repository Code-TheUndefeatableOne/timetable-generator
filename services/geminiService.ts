import { GoogleGenAI, Type } from "@google/genai";
import { SchoolData, TimetableResponse } from "../types";

export const generateTimetable = async (data: SchoolData): Promise<TimetableResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Generate a highly optimized, conflict-free school timetable.
    
    Infrastructure: ${JSON.stringify(data.structure)}
    Curriculum: ${JSON.stringify(data.subjects)}
    Workforce: ${JSON.stringify(data.teachers)}
    Institutional Structure: ${JSON.stringify(data.classes)}
    Synchronized Clusters: ${JSON.stringify(data.synchronizedSessions)}
    Operational Days: ${JSON.stringify(data.workingDays)}

    CRITICAL CONSTRAINTS (MANDATORY):
    1. STRICT DAILY QUOTA: A teacher MUST NOT exceed their 'maxPeriodsPerDay'. If a teacher has a limit of 5, they can have at most 5 assignments across all classes per day.
    2. SUBJECT DAILY LIMIT: A class MUST NOT have a specific subject more than its 'maxPeriodsPerDay' value in one day.
    3. EXCLUSIVITY: A teacher cannot be assigned to multiple classes at the same time unless it's a Synchronized Session.
    4. WEEKLY TOTALS: Every subject must meet its exact 'periodsPerWeek' target for the assigned classes.
    5. BREAKS: Slots marked 'isBreak': true MUST remain empty in the output.
    6. CONSECUTIVE PERIODS: For subjects with 'allowBackToBack': true, if they appear twice in a day for a class, they MUST be scheduled consecutively (Double Period).

    THINKING PROCESS:
    - Step 1: Initialize a 3D grid [Class][Day][Period].
    - Step 2: Track 'Daily Used Periods' for every teacher to ensure they NEVER exceed 'maxPeriodsPerDay'.
    - Step 3: Prioritize Synchronized Blocks.
    - Step 4: Distribute subjects with 'allowBackToBack': false across different days to avoid clumping.
    - Step 5: Fill the grid while checking teacher availability and daily load limits.

    Output valid JSON ONLY:
    {
      "assignments": [{"subjectId", "teacherId", "classId", "day", "periodId"}],
      "score": 0-100,
      "conflicts": ["string list of any logic violations"]
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      thinkingConfig: { thinkingBudget: 32000 },
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          assignments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                subjectId: { type: Type.STRING },
                teacherId: { type: Type.STRING },
                classId: { type: Type.STRING },
                day: { type: Type.STRING },
                periodId: { type: Type.STRING }
              },
              required: ["subjectId", "teacherId", "classId", "day", "periodId"]
            }
          },
          score: { type: Type.NUMBER },
          conflicts: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["assignments", "score", "conflicts"]
      }
    }
  });

  return JSON.parse(response.text.trim()) as TimetableResponse;
};