import type { ChipProps } from "@heroui/react";

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

export const columns = [
    { name: "FILE NAME", uid: "fileName", sortable: true },
    { name: "FILE TYPE", uid: "fileType", sortable: true },
    { name: "STATUS", uid: "status", sortable: true },
    { name: "DESCRIPTION", uid: "fileDescription", sortable: true },
    { name: "LAST MODIFIED", uid: "lastModifyTime", sortable: true },
    { name: "TAGS", uid: "tags", sortable: true },
    { name: "SIZE", uid: "fileSize", sortable: true },
    { name: "ACTIONS", uid: "actions", sortable: true },
];

export const statusOptions = [
    { name: "Approval", uid: "approval" },
    { name: "Pending", uid: "pending" },
    { name: "Expired", uid: "expired" },
];

export const statusColorMap: Record<string, ChipProps["color"]> = {
    approval: "success",
    pending: "warning",
    expired: "danger",
};

export const INITIAL_VISIBLE_COLUMNS = ["fileName", "fileType", "status", "fileDescription", "lastModifyTime", "tags", "fileSize", "actions"];

export const docs = [
    { id: 1, fileName: "report_q3_2024.pdf", fileType: "PDF", status: "approval", fileDescription: "Quarterly financial report", lastModifyTime: "2024-08-14T10:00:00Z", tags: ["Finance", "Report", "Q3"], fileSize: 1250000 },
    { id: 2, fileName: "project_notes.docx", fileType: "DOCX", status: "pending", fileDescription: "Notes for the new project launch", lastModifyTime: "2024-08-13T15:30:00Z", tags: ["Project", "Notes"], fileSize: 80000 },
    { id: 3, fileName: "meeting_summary.txt", fileType: "TXT", status: "approval", fileDescription: "Summary of last week's meeting", lastModifyTime: "2024-08-12T09:00:00Z", tags: ["Meeting", "Summary"], fileSize: 5400 },
    { id: 4, fileName: "marketing_plan_2025.xlsx", fileType: "XLSX", status: "expired", fileDescription: "Marketing plan for the upcoming year", lastModifyTime: "2024-08-10T14:45:00Z", tags: ["Marketing", "Plan", "2025"], fileSize: 225000 },
    { id: 5, fileName: "logo_design.png", fileType: "PNG", status: "pending", fileDescription: "High-resolution company logo", lastModifyTime: "2024-08-09T18:20:00Z", tags: ["Design", "Logo"], fileSize: 350000 },
    { id: 6, fileName: "employee_handbook.pdf", fileType: "PDF", status: "approval", fileDescription: "Updated employee handbook", lastModifyTime: "2024-08-08T08:00:00Z", tags: ["HR", "Handbook"], fileSize: 975000 },
    { id: 7, fileName: "data_backup_20240807.zip", fileType: "ZIP", status: "approval", fileDescription: "Full data backup", lastModifyTime: "2024-08-07T23:59:00Z", tags: ["Backup", "Data"], fileSize: 452000000 },
    { id: 8, fileName: "presentation_launch.pptx", fileType: "PPTX", status: "pending", fileDescription: "Presentation slides for product launch", lastModifyTime: "2024-08-06T11:00:00Z", tags: ["Presentation", "Launch"], fileSize: 1150000 },
    { id: 9, fileName: "customer_feedback.csv", fileType: "CSV", status: "approval", fileDescription: "Survey results from customers", lastModifyTime: "2024-08-05T16:15:00Z", tags: ["Customer", "Feedback"], fileSize: 64000 },
    { id: 10, fileName: "video_advert.mp4", fileType: "MP4", status: "pending", fileDescription: "30-second advertisement video", lastModifyTime: "2024-08-04T19:30:00Z", tags: ["Video", "Advertisement"], fileSize: 25200000 },
    { id: 11, fileName: "supplier_contract.pdf", fileType: "PDF", status: "approval", fileDescription: "Contract with main supplier", lastModifyTime: "2024-08-03T13:00:00Z", tags: ["Contract", "Supplier"], fileSize: 890000 },
    { id: 12, fileName: "bug_report_082024.json", fileType: "JSON", status: "approval", fileDescription: "System bug reports for August", lastModifyTime: "2024-08-02T10:10:00Z", tags: ["Bug", "Report"], fileSize: 43000 },
    { id: 13, fileName: "training_materials.pdf", fileType: "PDF", status: "pending", fileDescription: "Employee training materials", lastModifyTime: "2024-08-01T15:00:00Z", tags: ["Training", "HR"], fileSize: 1500000 },
    { id: 14, fileName: "invoice_10023.pdf", fileType: "PDF", status: "approval", fileDescription: "Invoice for July 2024", lastModifyTime: "2024-07-31T12:00:00Z", tags: ["Finance", "Invoice"], fileSize: 120000 },
    { id: 15, fileName: "code_archive.tar.gz", fileType: "TAR.GZ", status: "approval", fileDescription: "Archived source code", lastModifyTime: "2024-07-30T22:00:00Z", tags: ["Code", "Archive"], fileSize: 8000000 },
    { id: 16, fileName: "security_policy.docx", fileType: "DOCX", status: "pending", fileDescription: "Updated security policy document", lastModifyTime: "2024-07-29T09:45:00Z", tags: ["Security", "Policy"], fileSize: 99000 },
    { id: 17, fileName: "analytics_dashboard.png", fileType: "PNG", status: "approval", fileDescription: "Screenshot of analytics dashboard", lastModifyTime: "2024-07-28T17:00:00Z", tags: ["Analytics", "Screenshot"], fileSize: 210000 },
    { id: 18, fileName: "legal_disclaimer.txt", fileType: "TXT", status: "approval", fileDescription: "Company legal disclaimer text", lastModifyTime: "2024-07-27T07:20:00Z", tags: ["Legal", "Disclaimer"], fileSize: 3200 },
    { id: 19, fileName: "team_photo.jpg", fileType: "JPG", status: "pending", fileDescription: "Group photo of the team", lastModifyTime: "2024-07-26T20:00:00Z", tags: ["Team", "Photo"], fileSize: 1400000 },
    { id: 20, fileName: "api_documentation.md", fileType: "MD", status: "approval", fileDescription: "Markdown API documentation", lastModifyTime: "2024-07-25T08:40:00Z", tags: ["API", "Documentation"], fileSize: 55000 }
];

export type Doc = (typeof docs)[0];
