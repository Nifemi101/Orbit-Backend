export interface Token {
  accessToken: string;
  expiresAt?: Date;
}

export interface SocialOAuth{
    getAuthorizationUrl():string;
    exchangeCode(code: string): Promise<Token>;
    refreshToken(token: Token): Promise<Token>;
}

