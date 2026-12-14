import { ensureGuestToken } from "@middlewares/ensure-guest-token.middleware";
import { draftLimiter, inquiryLimiter } from "@middlewares/rate-limit.middleware";
import { WholesaleCtrl } from "@modules/wholesale/controllers/wholesale.ctrl";
import { Router } from "express";

const wholesaleR: Router = Router();

//? no route returns a submitted inquiry: once sent, its contact details are only visible to the owner (W2)
wholesaleR.get("/wholesale/rules", WholesaleCtrl.rules);
wholesaleR.get("/wholesale/draft", WholesaleCtrl.showDraft);
wholesaleR.put("/wholesale/draft", draftLimiter, ensureGuestToken, WholesaleCtrl.saveDraft);
wholesaleR.delete("/wholesale/draft", WholesaleCtrl.discardDraft);
wholesaleR.get("/wholesale/attachments", WholesaleCtrl.listAttachments);
wholesaleR.post("/wholesale/attachments", draftLimiter, ensureGuestToken, WholesaleCtrl.uploadAttachment);
wholesaleR.delete("/wholesale/attachments/:id", WholesaleCtrl.removeAttachment);
wholesaleR.post("/wholesale/inquiries", inquiryLimiter, ensureGuestToken, WholesaleCtrl.submitInquiry);

export default wholesaleR;
