//* Display labels for the owner dashboard; the keys match the server's INQUIRY_STATUSES and QUOTATION_STATUSES.

export const INQUIRY_STATUS_OPTIONS = [
	{ key: "new", label: "New" },
	{ key: "qualified", label: "Qualified" },
	{ key: "quoting", label: "Quoting" },
	{ key: "quoted", label: "Quoted" },
	{ key: "negotiating", label: "Negotiating" },
	{ key: "won", label: "Won" },
	{ key: "lost", label: "Lost" },
	{ key: "archived", label: "Archived" },
];

export const QUOTATION_STATUS_LABELS = {
	draft: "Draft",
	sent: "Sent",
	accepted: "Accepted",
	declined: "Declined",
	expired: "Expired",
	superseded: "Superseded",
};

export const DEMO_ROLE_OPTIONS = [
	{ key: "visitor", label: "Visitor" },
	{ key: "owner", label: "Owner" },
	{ key: "wholesale", label: "Wholesale customer" },
	{ key: "retail", label: "Retail customer" },
];

export const EVENT_LABELS = {
	created: "Request received",
	status_changed: "Moved",
	note: "Note",
	follow_up: "Follow-up",
	quotation: "Quotation",
};

export const inquiryStatusLabel = (key) => INQUIRY_STATUS_OPTIONS.find((o) => o.key === key)?.label ?? key;
