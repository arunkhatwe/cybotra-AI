// User & Auth Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: "user" | "admin";
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Organization & Workspace Types
export interface Organization {
  id: string;
  name: string;
  plan: "starter" | "pro" | "business";
  createdAt: string;
}

export interface Workspace {
  id: string;
  organizationId: string;
  name: string;
}

// Chat & Conversation Types
export interface Conversation {
  id: string;
  userId: string;
  workspaceId: string;
  title: string;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  modelUsed?: string;
  createdAt: string;
}

// Document Types
export interface Document {
  id: string;
  workspaceId: string;
  fileName: string;
  mimeType: string;
  sourceType: string;
  objectPath: string;
  extractionStatus: "pending" | "processing" | "success" | "failed";
  createdAt: string;
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  chunkIndex: number;
  content: string;
  embedding?: number[];
  metadataJson?: Record<string, unknown>;
}

// Analysis Types
export interface Citation {
  source: string;
  snippet: string;
}

export interface AttackMapping {
  tactic: string;
  technique: string;
  justification: string;
}

export interface AnalysisResponse {
  summary: string;
  category: "cve" | "phishing" | "incident" | "general" | "mapping";
  severity: "low" | "medium" | "high" | "critical" | "unknown";
  confidence: number;
  attackMapping?: AttackMapping[];
  recommendations: string[];
  citations: Citation[];
  uncertainty: string;
}

export interface Analysis {
  id: string;
  userId: string;
  inputType: string;
  structuredOutput: AnalysisResponse;
  confidenceScore: number;
  createdAt: string;
}

// Feedback Types
export interface Feedback {
  id: string;
  messageId: string;
  userId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  notes?: string;
}

// API Request/Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
