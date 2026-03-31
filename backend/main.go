package main

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/joho/godotenv"
	"google.golang.org/genai"
)

type ChatRequest struct {
	Message string `json:"message"`
}

type ChatResponse struct {
	Response string `json:"response"`
	Error    string `json:"error,omitempty"`
}

func main() {
	_ = godotenv.Load()

	apiKey := os.Getenv("GEMINI_API_KEY")
	if apiKey == "" {
		log.Fatal("GEMINI_API_KEY is not set")
	}

	mux := http.NewServeMux()
	mux.HandleFunc("/api/chat", chatHandler(apiKey))
	mux.HandleFunc("/api/health", healthHandler)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	server := &http.Server{
		Addr:         ":" + port,
		Handler:      withCORS(mux),
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 60 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	log.Printf("Cybotra backend running on http://localhost:%s", port)
	log.Fatal(server.ListenAndServe())
}

func healthHandler(w http.ResponseWriter, _ *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{
		"status": "ok",
	})
}

func chatHandler(apiKey string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			writeJSON(w, http.StatusMethodNotAllowed, ChatResponse{
				Error: "method not allowed",
			})
			return
		}

		var req ChatRequest
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			writeJSON(w, http.StatusBadRequest, ChatResponse{
				Error: "invalid JSON body",
			})
			return
		}

		if req.Message == "" {
			writeJSON(w, http.StatusBadRequest, ChatResponse{
				Error: "message is required",
			})
			return
		}

		ctx := context.Background()
		client, err := genai.NewClient(ctx, &genai.ClientConfig{
			APIKey:  apiKey,
			Backend: genai.BackendGeminiAPI,
		})
		if err != nil {
			log.Printf("client init error: %v", err)
			writeJSON(w, http.StatusInternalServerError, ChatResponse{
				Error: "failed to initialize Gemini client",
			})
			return
		}

		systemPrompt := `
You are Cybotra, a cybersecurity AI assistant by ReDefen.
Be clear, concise, and practical.
Focus on defensive cybersecurity guidance.
Do not provide destructive or illegal offensive instructions.
When relevant, structure the answer as:
1. Summary
2. Analysis
3. Recommended actions
`

		fullPrompt := systemPrompt + "\n\nUser request:\n" + req.Message

		resp, err := client.Models.GenerateContent(
			ctx,
			"gemini-2.5-flash",
			genai.Text(fullPrompt),
			nil,
		)
		if err != nil {
			log.Printf("Gemini generate error: %v", err)
			writeJSON(w, http.StatusInternalServerError, ChatResponse{
				Error: "failed to generate response",
			})
			return
		}

		writeJSON(w, http.StatusOK, ChatResponse{
			Response: resp.Text(),
		})
	}
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(payload); err != nil {
		log.Printf("writeJSON error: %v", err)
	}
}

func withCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "http://localhost:3000")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}

		next.ServeHTTP(w, r)
	})
}
