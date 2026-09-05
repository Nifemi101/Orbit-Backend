import type { SocialOAuth } from "../social-platform.types.js"

export const instagramOAuth: SocialOAuth = {
    getAuthorizationUrl: () => {
        const params = new URLSearchParams({
            client_id: process.env.INSTAGRAM_APP_ID as string,
            redirect_uri: process.env.INSTAGRAM_REDIRECT_URI as string,
            response_type: "code",
            scope: "instagram_business_basic,instagram_business_manage_comments,instagram_business_manage_messages"
        })
        return `https://www.instagram.com/oauth/authorize?${params.toString()}`
    },
    exchangeCode: async (code: string) => {
        const response = await fetch("https://api.instagram.com/oauth/access_token", {
            method: "POST",
            body: new URLSearchParams({
                client_id: process.env.INSTAGRAM_APP_ID as string,
                client_secret: process.env.INSTAGRAM_APP_SECRET as string,
                grant_type: "authorization_code",
                redirect_uri: process.env.INSTAGRAM_REDIRECT_URI as string,
                code: code,
            }),
        })
        const data = await response.json()
        console.log(data.access_token)
        const params = new URLSearchParams({
            grant_type: "ig_exchange_token",
            client_secret: process.env.INSTAGRAM_APP_SECRET as string,
            access_token: data.access_token
        })
        const userResponse = await fetch(`https://graph.instagram.com/access_token?${params.toString()}`, {
            method: "GET",
        })
        const userData = await userResponse.json()
        return {
            accessToken: userData.access_token,
            expiresAt: new Date(Date.now() + userData.expires_in * 1000),
            platformAccountId: data.user_id,
        }
    },

    refreshToken: async (token) => {
        const params = new URLSearchParams({
            grant_type: "ig_refresh_token",
            access_token: token.accessToken,
        });

        const response = await fetch(`https://graph.instagram.com/refresh_access_token?${params.toString()}`, {
            method: "GET",
        });

        const data = await response.json();

        return {
            accessToken: data.access_token,
            expiresAt: new Date(Date.now() + data.expires_in * 1000),
        };
    }

};