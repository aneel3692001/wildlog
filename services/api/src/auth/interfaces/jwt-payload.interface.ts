export interface JwtPayload {
  sub: string; // user ID
  email: string;
  role: string;
  isVerified: boolean;
}

// Request user extracted from JWT
export interface RequestUser {
  userId: string;
  email: string;
  role: string;
  isVerified: boolean;
}
