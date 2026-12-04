export const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
}&redirect_uri=${encodeURIComponent(
  process.env.NEXT_PUBLIC_GOOGLE_REDIRECT_URI ?? "",
)}&response_type=code&scope=${encodeURIComponent(
  "openid email profile",
)}&state=abc`;
