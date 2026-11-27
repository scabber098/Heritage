import QRSheet from "@/features/ar/QRSheet";
import { getAllArtifacts } from "@/lib/artifacts";
import { requireAdminPage } from "@/lib/auth";

export const metadata = { title: "QR sheet" };

export const dynamic = "force-dynamic";

export default async function QRSheetPage() {
  await requireAdminPage();
  const artifacts = await getAllArtifacts();
  return <QRSheet artifacts={artifacts} />;
}
