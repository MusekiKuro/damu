import { OpenRouter } from "@openrouter/sdk";
import { normalizeGeneratedQuest, type GeneratedQuest } from "@/lib/rewards";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

function extractJson(text: string) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);

  if (fenced?.[1]) {
    return fenced[1].trim();
  }

  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");

  if (start >= 0 && end > start) {
    return trimmed.slice(start, end + 1);
  }

  return trimmed;
}

function createOpenRouterClient() {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  return new OpenRouter({
    apiKey,
    httpReferer: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
    appTitle: "DAMU MVP",
    appCategories: "productivity,education"
  });
}

async function chat(messages: ChatMessage[]) {
  const openrouter = createOpenRouterClient();
  const result = await openrouter.chat.send({
    chatRequest: {
      model: process.env.OPENROUTER_MODEL ?? "deepseek/deepseek-v4-flash:free",
      messages,
      temperature: 0.4,
      maxTokens: 1800,
      stream: false
    }
  });

  const content = result.choices[0]?.message?.content;

  if (typeof content !== "string" || !content.trim()) {
    throw new Error("OpenRouter returned an empty response");
  }

  return content;
}

function parseGeneratedQuest(content: string, fallbackGoal: string) {
  const json = JSON.parse(extractJson(content));
  return normalizeGeneratedQuest(json, fallbackGoal);
}

export async function generateQuestWithOpenRouter(params: {
  goal: string;
  dailyTime: string;
  deadline: string;
  context: string;
}): Promise<GeneratedQuest> {
  const system =
    "Ты AI-планировщик внутри приложения DAMU. Верни только валидный JSON без Markdown. Квест должен быть на русском языке, из 7-14 конкретных шагов, от простого к сложному. duration_weeks всегда от 1 до 12. duration_min каждого шага всегда от 15 до 60. Первый шаг должен быть очень простым, последний - финальной демонстрацией результата.";
  const user = JSON.stringify({
    goal: params.goal,
    daily_time: params.dailyTime,
    deadline: params.deadline,
    context: params.context,
    required_shape: {
      quest_title: "string",
      duration_weeks: "number between 1 and 12",
      steps: [
        {
          order_num: "number",
          title: "string",
          description: "string",
          duration_min: "number between 15 and 60"
        }
      ]
    }
  });

  const first = await chat([
    { role: "system", content: system },
    { role: "user", content: user }
  ]);

  try {
    return parseGeneratedQuest(first, params.goal);
  } catch {
    const repaired = await chat([
      {
        role: "system",
        content:
          "Исправь ответ в строго валидный JSON по схеме. Ограничения: duration_weeks 1-12, steps 7-14, duration_min 15-60. Верни только JSON."
      },
      { role: "user", content: first }
    ]);

    return parseGeneratedQuest(repaired, params.goal);
  }
}
