import type { Collection, Document, DocumentStatus, Tag } from "@/types";

interface DocumentSeed {
  name: string;
  documentType: string;
  status?: DocumentStatus;
}

const DOCUMENT_SEEDS: DocumentSeed[] = [
  { name: "Invoice 2026-001.pdf", documentType: "invoice" },
  { name: "Resume Rahul.docx", documentType: "resume" },
  { name: "Contract Alpha.pdf", documentType: "contract" },
  { name: "Report Q3.xlsx", documentType: "report" },
  { name: "Certificate ISO-27001.pdf", documentType: "certificate" },
  { name: "Meeting Notes Kickoff.txt", documentType: "other" },
  { name: "Invoice 2026-002.pdf", documentType: "invoice" },
  { name: "Resume Priya Sharma.pdf", documentType: "resume" },
  { name: "Contract Beta NDA.pdf", documentType: "contract", status: "FAILED" },
  { name: "Report Monthly Revenue.xlsx", documentType: "report" },
  { name: "Certificate SOC2 Type II.pdf", documentType: "certificate" },
  { name: "Vendor Onboarding Checklist.docx", documentType: "other" },
  { name: "Invoice 2026-003.pdf", documentType: "invoice" },
  { name: "Resume Arjun Mehta.pdf", documentType: "resume" },
  { name: "Contract Master Services.pdf", documentType: "contract" },
  { name: "Report Q2 Expenses.xlsx", documentType: "report" },
  { name: "Certificate GST Registration.pdf", documentType: "certificate" },
  { name: "Architecture Overview.pdf", documentType: "other" },
  { name: "Invoice 2026-004.pdf", documentType: "invoice", status: "PROCESSING" },
  { name: "Resume Sneha Nair.docx", documentType: "resume" },
  { name: "Contract SaaS License.pdf", documentType: "contract" },
  { name: "Report Annual Audit.pdf", documentType: "report" },
  { name: "Certificate Compliance 2026.pdf", documentType: "certificate" },
  { name: "Brand Guidelines.pdf", documentType: "other" },
  { name: "Invoice 2026-005.pdf", documentType: "invoice" },
  { name: "Resume Vikram Patel.pdf", documentType: "resume", status: "FAILED" },
  { name: "Contract Employment Offer.pdf", documentType: "contract" },
  { name: "Report Engineering Velocity.xlsx", documentType: "report" },
  { name: "Certificate Cloud Security.pdf", documentType: "certificate" },
  { name: "Product Roadmap Draft.docx", documentType: "other" },
  { name: "Invoice 2026-006.pdf", documentType: "invoice" },
  { name: "Resume Ananya Iyer.pdf", documentType: "resume" },
  { name: "Contract Lease Agreement.pdf", documentType: "contract" },
  { name: "Report Customer Churn.xlsx", documentType: "report", status: "PROCESSING" },
  { name: "Certificate Data Privacy.pdf", documentType: "certificate" },
  { name: "Incident Postmortem 04.md", documentType: "other" },
  { name: "Invoice 2026-007.pdf", documentType: "invoice", status: "FAILED" },
  { name: "Resume Kabir Verma.docx", documentType: "resume" },
  { name: "Contract Partner SLA.pdf", documentType: "contract" },
  { name: "Report Q4 Forecast.xlsx", documentType: "report", status: "PROCESSING" },
];

const NOW_MS = Date.now();
const SIXTY_DAYS_MS = 60 * 24 * 60 * 60 * 1000;

export const mockDocuments: Document[] = DOCUMENT_SEEDS.map((seed, index) => {
  const id = index + 1;
  const ageRatio = (DOCUMENT_SEEDS.length - id) / (DOCUMENT_SEEDS.length - 1);
  const createdMs = NOW_MS - Math.round(ageRatio * SIXTY_DAYS_MS);
  const createdAt = new Date(createdMs).toISOString();
  const updatedAt = new Date(createdMs + 5 * 60 * 1000).toISOString();

  return {
    id,
    name: seed.name,
    documentType: seed.documentType,
    status: seed.status ?? "READY",
    createdAt,
    updatedAt,
  };
}).reverse();

export const mockTags: Tag[] = [
  { id: 1, name: "invoice" },
  { id: 2, name: "legal" },
  { id: 3, name: "hr" },
  { id: 4, name: "finance" },
  { id: 5, name: "urgent" },
];

export const mockCollections: Collection[] = [
  {
    id: 1,
    name: "Q3 Finance",
    createdAt: new Date(NOW_MS - 30 * 24 * 60 * 60 * 1000).toISOString(),
    documents: mockDocuments
      .filter((doc) => doc.documentType === "invoice" || doc.documentType === "report")
      .slice(0, 3),
  },
  {
    id: 2,
    name: "Hiring",
    createdAt: new Date(NOW_MS - 20 * 24 * 60 * 60 * 1000).toISOString(),
    documents: mockDocuments
      .filter((doc) => doc.documentType === "resume")
      .slice(0, 3),
  },
  {
    id: 3,
    name: "Contracts",
    createdAt: new Date(NOW_MS - 10 * 24 * 60 * 60 * 1000).toISOString(),
    documents: mockDocuments
      .filter((doc) => doc.documentType === "contract")
      .slice(0, 3),
  },
];

export const tagsByDocument: Record<number, Tag[]> = {};
