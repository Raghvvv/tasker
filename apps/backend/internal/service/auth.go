package service

import (
	"crypto/sha256"
	"encoding/hex"

	"github.com/Raghvvv/tasker/internal/server"

	"github.com/clerk/clerk-sdk-go/v2"
)

type AuthService struct {
	server *server.Server
}

func NewAuthService(s *server.Server) *AuthService {
	clerk.SetKey(s.Config.Auth.SecretKey)

	// Log a safe fingerprint of the configured key so a deployment can be
	// checked against the local .env without printing the secret itself.
	// key_prefix should be "sk_test_" or "sk_live_" (never "pk_").
	s.Logger.Info().
		Str("clerk_key_prefix", keyPrefix(s.Config.Auth.SecretKey)).
		Int("clerk_key_length", len(s.Config.Auth.SecretKey)).
		Str("clerk_key_fingerprint", keyFingerprint(s.Config.Auth.SecretKey)).
		Msg("configured Clerk auth")

	return &AuthService{
		server: s,
	}
}

func keyPrefix(key string) string {
	if len(key) < 8 {
		return "invalid (shorter than 8 chars)"
	}
	return key[:8]
}

func keyFingerprint(key string) string {
	sum := sha256.Sum256([]byte(key))
	return hex.EncodeToString(sum[:])[:12]
}
