export const ROLE_LABELS = { customer: "Customer", tailor: "Tailor", admin: "Administrator" };

export const STATUS_LABELS = {
  approved: "Active",
  pending: "Pending Approval",
  rejected: "Rejected",
};

export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : "—";
