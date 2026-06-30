import OpenAI from "openai";

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "missing-openai-api-key"
});

export const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o";
export const OPENAI_FALLBACK_MODEL = "gpt-4o-mini";
