import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { artifactSchema } from "@/lib/artifact-schema";
import {
  ArtifactError,
  deleteArtifact,
  getArtifactById,
  updateArtifact,
} from "@/lib/artifacts";
import { requireAdminApi } from "@/lib/auth";

function errorResponse(error) {
  if (error instanceof ArtifactError) {
    const status =
      error.code === "NOT_FOUND" ? 404 : error.code === "DUPLICATE" ? 409 : 400;
    return NextResponse.json({ error: error.message }, { status });
  }
  return NextResponse.json({ error: "Could not save the artifact" }, { status: 500 });
}

export async function GET(_request, { params }) {
  const { id } = await params;
  const artifact = await getArtifactById(id);
  if (!artifact)
    return NextResponse.json({ error: "Artifact not found" }, { status: 404 });
  return NextResponse.json(artifact);
}

export async function PUT(request, { params }) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON" },
      { status: 400 },
    );
  }

  const parsed = artifactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const updated = await updateArtifact(id, parsed.data);
    revalidatePath("/", "layout");
    return NextResponse.json(updated);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request, { params }) {
  const denied = await requireAdminApi();
  if (denied) return denied;

  const { id } = await params;
  try {
    await deleteArtifact(id);
    revalidatePath("/", "layout");
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return errorResponse(error);
  }
}
