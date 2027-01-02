import { LegalPagePt, legalMetadataPt } from "@/components/legal-page-pt";

export const metadata = legalMetadataPt("privacidad");

export default function Page() {
  return <LegalPagePt kind="privacidad" />;
}
