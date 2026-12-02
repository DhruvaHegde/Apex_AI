export interface ProgressScoreResponse {
  progress_score: number;
  study_minutes: number;
  total_study_seconds?: number;
  total_study_minutes?: number;
  today_study_seconds?: number;
  range_study_seconds?: number;
  range_study_minutes?: number;
  questions_asked: number;
  quizzes_completed: number;
  quiz_accuracy: number;
  topics_studied: number;
  streak: number;
  date: string;
  subject_progress?: { subject: string; progress: number }[];
  recommendations?: string[];
  weekly_activity?: number[];
  study_time_trend?: { day: string; minutes: number }[];
  recent_quizzes?: { id: number; title: string; score: number; date: string }[];
  recent_activities?: { id: number; activity_type: string; topic?: string; subject?: string; created_at: string }[];
  recent_documents?: { id: number; filename: string; created_at: string }[];
  activity_distribution?: Record<string, number>;
}

export interface ChatRequest {
  conversation_id: number;
  message: string;
  mode: string;
}

export interface TranslateRequest {
  text: string;
  source_lang?: string;
  target_lang?: string;
}

export interface ActivityRequest {
  activity_type: string;
  duration_seconds: number;
  subject?: string;
  topic?: string;
}

export interface HealthResponse {
  status: string;
  application: string;
  mode: string;
  database: string;
  database_status: string;
}
