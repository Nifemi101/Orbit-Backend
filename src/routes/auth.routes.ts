import { Router } from "express";
const router = Router();
import { instagramOAuth } from "../integrations/instagram/instagram.oauth.js";

router.get("/instagram", (req, res) => {
    const URL = instagramOAuth.getAuthorizationUrl()
    res.redirect(URL)
});

router.get("/instagram/callback", async (req, res) => {
    const code = req.query.code as string;
    console.log("code", code);

    const exchangedToken = await instagramOAuth.exchangeCode(code);
    console.log("exchangedToken", exchangedToken);
})

export default router;