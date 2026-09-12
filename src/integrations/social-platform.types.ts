export interface Token {
  accessToken: string;
  expiresAt?: Date;
  platformAccountId?: string;
}

export interface SocialOAuth {
  getAuthorizationUrl(state: string): string;
  exchangeCode(code: string): Promise<Token>;
  refreshToken(token: Token): Promise<Token>;
}

