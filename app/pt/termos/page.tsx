import { LegalPagePt, legalMetadataPt } from "@/components/legal-page-pt";

export const metadata = legalMetadataPt("termos");

export default function Page() {
  return <LegalPagePt kind="termos" />;
}
