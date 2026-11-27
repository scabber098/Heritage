import ARExperience from "@/features/ar/ARExperience";
import { getAllArtifacts } from "@/lib/artifacts";

export const metadata = {
  title: "AR Guide",
  description:
    "Scan an exhibit QR code with your camera to see its story appear over the live view.",
};

export default async function ARPage({ searchParams }) {
  const [{ artifact }, artifacts] = await Promise.all([searchParams, getAllArtifacts()]);
  return <ARExperience artifacts={artifacts} initialArtifactId={artifact} />;
}
