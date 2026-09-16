import { Router } from "express";
import { pool } from "../db.js";
import { instagramOAuth } from "../integrations/instagram/instagram.oauth.js";
import { linkedinOAuth } from "../integrations/linkedin/linkedin.oauth.js";
import crypto from "crypto";

const router = Router();

router.get("/instagram", (req, res) => {
  const state = crypto.randomBytes(32).toString("hex");
  res.cookie("oauth_state", state);
  const url = instagramOAuth.getAuthorizationUrl(state);
  res.redirect(url);
});

router.get("/instagram/callback", async (req, res) => {
  const code = req.query.code as string;
  const returnedState = req.query.state as string;
  const cookieState = req.cookies.oauth_state;

  if (returnedState !== cookieState) {
    res.status(403).json({ error: "Invalid state parameter" });
    return;
  }

  const exchangedToken = await instagramOAuth.exchangeCode(code);

  try {
    await pool.query(
      `INSERT INTO social_accounts (user_id, platform, platform_account_id, access_token, token_expires_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, platform)
       DO UPDATE SET
         platform_account_id = EXCLUDED.platform_account_id,
         access_token = EXCLUDED.access_token,
         token_expires_at = EXCLUDED.token_expires_at`,
      [
        "01a0732b-4871-7507-ba7c-708ad6604448",
        "instagram",
        exchangedToken.platformAccountId,
        exchangedToken.accessToken,
        exchangedToken.expiresAt,
      ]
    );
    res.json({ status: "connected" });
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/linkedin", (req, res) => {
  const state = crypto.randomBytes(32).toString("hex");
  res.cookie("oauth_state", state);
  const url = linkedinOAuth.getAuthorizationUrl(state);
  res.redirect(url);
})

router.get("/linkedin/callback", async (req, res) => {
  const code = req.query.code as string;
  const returnedState = req.query.state as string;
  const cookieState = req.cookies.oauth_state;

  if (returnedState !== cookieState) {
    res.status(403).json({ error: "Invalid state parameter" });
    return;
  }

  const exchangedToken = await linkedinOAuth.exchangeCode(code)

  try {
    await pool.query(
      `INSERT INTO social_accounts (user_id, platform, platform_account_id, access_token, token_expires_at)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, platform)
       DO UPDATE SET
         platform_account_id = EXCLUDED.platform_account_id,
         access_token = EXCLUDED.access_token,
         token_expires_at = EXCLUDED.token_expires_at`,
      [
        "01a0732b-4871-7507-ba7c-708ad6604448",
        "linkedin",
        exchangedToken.platformAccountId,
        exchangedToken.accessToken,
        exchangedToken.expiresAt,
      ]
    )
    res.json({ status: "connected" });
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
})

export default router;