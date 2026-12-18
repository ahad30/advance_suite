import { requireRole } from "@middlewares/demo-role.middleware";
import { OwnerCtrl } from "@modules/owner/controllers/owner.ctrl";
import { Router } from "express";

const ownerR: Router = Router();

ownerR.use("/owner", requireRole("owner"));
ownerR.get("/owner/overview", OwnerCtrl.overview);
ownerR.get("/owner/inquiries", OwnerCtrl.inquiries);
ownerR.get("/owner/inquiries/:reference", OwnerCtrl.inquiry);
ownerR.patch("/owner/inquiries/:reference/status", OwnerCtrl.move);
ownerR.post("/owner/inquiries/:reference/notes", OwnerCtrl.addNote);
ownerR.put("/owner/inquiries/:reference/follow-up", OwnerCtrl.followUp);
ownerR.post("/owner/inquiries/:reference/quotations", OwnerCtrl.createQuotation);
ownerR.get("/owner/attachments/:id", OwnerCtrl.attachment);
ownerR.get("/owner/quotations/:id", OwnerCtrl.quotation);
ownerR.put("/owner/quotations/:id", OwnerCtrl.updateQuotation);
ownerR.post("/owner/quotations/:id/send", OwnerCtrl.sendQuotation);

export default ownerR;
