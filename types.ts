export interface Stakeholder {
  name: string;
  role: string;
  avatarUrl?: string;
}

export interface AgendaItem {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  speaker?: string;
}

export interface MeetingData {
  title: string;
  summary: string;
  stakeholders: Stakeholder[];
  agenda: AgendaItem[];
  totalDuration: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface UploadedFile {
  name: string;
  type: string;
  data: string; // Base64
  size: number;
}
