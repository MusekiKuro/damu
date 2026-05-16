export type AvatarType = "hacker" | "climber" | "mage" | "ninja";

export type QuestStatus = "active" | "completed" | "paused";

export type QuestType = "regular" | "financial" | "detox";

export type ActivityDay = {
  date: string;
  steps_completed: number;
  financial_actions: number;
};

export type UserProfile = {
  id: string;
  name: string | null;
  avatar: AvatarType | null;
  level: number;
  xp: number;
  coins: number;
  finance_enabled: boolean;
  created_at: string;
};

export type Quest = {
  id: string;
  user_id: string;
  goal: string;
  type: QuestType;
  status: QuestStatus;
  total_steps: number;
  created_at: string;
};

export type Step = {
  id: string;
  quest_id: string;
  order_num: number;
  title: string;
  description: string;
  duration_min: number;
  xp_reward: number;
  coins_reward: number;
  completed_at: string | null;
};

export type QuestWithSteps = Quest & {
  steps: Step[];
};
