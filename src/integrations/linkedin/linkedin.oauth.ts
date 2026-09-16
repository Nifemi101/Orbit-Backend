import type { SocialOAuth } from "../social-platform.types.js"
import { jwtDecode } from "jwt-decode";
export const linkedinOAuth: SocialOAuth = {
    getAuthorizationUrl: (state: string) => {
        const params = new URLSearchParams({
            client_id: process.env.LINKEDIN_CLIENT_ID as string,
            redirect_uri: process.env.LINKEDIN_REDIRECT_URI as string,
            response_type: "code",
            scope: "openid profile email w_member_social",
            state: state
        })
        return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`
    },
    exchangeCode: async (code: string) => {
        const response = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
            method: "POST",
            body: new URLSearchParams({
                client_id: process.env.LINKEDIN_CLIENT_ID as string,
                client_secret: process.env.LINKEDIN_CLIENT_SECRET as string,
                grant_type: "authorization_code",
                redirect_uri: process.env.LINKEDIN_REDIRECT_URI as string,
                code: code,
            }),
        })
        const data = await response.json()
        const decodedToken: any = jwtDecode(data.id_token);
        return {
            accessToken: data.access_token,
            expiresAt: new Date(Date.now() + data.expires_in * 1000),
            platformAccountId: decodedToken.sub,
        };
    },

    refreshToken: async (token) => {
        throw new Error("LinkedIn does not support refresh tokens. Please re-authenticate to obtain a new access token.");
        
    }
};