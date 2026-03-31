import axios, { AxiosInstance, AxiosError } from "axios";
import { ApiResponse } from "@/types";

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080",
      timeout: parseInt(process.env.NEXT_PUBLIC_API_TIMEOUT || "30000"),
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Add request interceptor to include auth token
    this.client.interceptors.request.use((config) => {
      const token = this.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Add response interceptor to handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Clear token and redirect to login
          this.clearToken();
          if (typeof window !== "undefined") {
            window.location.href = "/login";
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("authToken");
  }

  private setToken(token: string): void {
    if (typeof window !== "undefined") {
      localStorage.setItem("authToken", token);
    }
  }

  private clearToken(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem("authToken");
    }
  }

  // Auth endpoints
  async register(email: string, password: string, name: string) {
    const response = await this.client.post<ApiResponse<any>>(
      "/auth/register",
      { email, password, name }
    );
    if (response.data.data?.token) {
      this.setToken(response.data.data.token);
    }
    return response.data;
  }

  async login(email: string, password: string) {
    const response = await this.client.post<ApiResponse<any>>(
      "/auth/login",
      { email, password }
    );
    if (response.data.data?.token) {
      this.setToken(response.data.data.token);
    }
    return response.data;
  }

  async logout() {
    this.clearToken();
    return this.client.post("/auth/logout");
  }

  async getCurrentUser() {
    const response = await this.client.get("/auth/me");
    return response.data;
  }

  // Chat endpoints
  async sendMessage(conversationId: string, content: string) {
    const response = await this.client.post(`/chat/${conversationId}/messages`, {
      content,
    });
    return response.data;
  }

  async getConversations(workspaceId: string) {
    const response = await this.client.get("/chat/conversations", {
      params: { workspaceId },
    });
    return response.data;
  }

  async getConversation(conversationId: string) {
    const response = await this.client.get(
      `/chat/conversations/${conversationId}`
    );
    return response.data;
  }

  async createConversation(workspaceId: string, title: string) {
    const response = await this.client.post("/chat/conversations", {
      workspaceId,
      title,
    });
    return response.data;
  }

  // Document endpoints
  async uploadDocument(workspaceId: string, file: File) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("workspaceId", workspaceId);

    const response = await this.client.post(
      "/documents/upload",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return response.data;
  }

  async getDocuments(workspaceId: string) {
    const response = await this.client.get("/documents", {
      params: { workspaceId },
    });
    return response.data;
  }

  async deleteDocument(documentId: string) {
    const response = await this.client.delete(`/documents/${documentId}`);
    return response.data;
  }

  // Analysis endpoints
  async analyzeCVE(content: string, workspaceId: string) {
    const response = await this.client.post("/analysis/cve", {
      content,
      workspaceId,
    });
    return response.data;
  }

  async analyzePhishing(content: string, workspaceId: string) {
    const response = await this.client.post("/analysis/phishing", {
      content,
      workspaceId,
    });
    return response.data;
  }

  async analyzeIncident(content: string, workspaceId: string) {
    const response = await this.client.post("/analysis/incident", {
      content,
      workspaceId,
    });
    return response.data;
  }

  async analyzeMapping(content: string, workspaceId: string) {
    const response = await this.client.post("/analysis/mapping", {
      content,
      workspaceId,
    });
    return response.data;
  }
}

export default new ApiClient();
