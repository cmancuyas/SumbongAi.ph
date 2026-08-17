import { NextResponse } from "next/server";

import { fail, requireFloodActor } from "@/lib/flood/http";
import { saveFloodUpload } from "@/lib/flood/service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requireFloodActor();
  if (auth.error) return auth.error;

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image file is required" }, { status: 400 });
  }

  try {
    const uploaded = await saveFloodUpload(file);
    return NextResponse.json(uploaded, { status: 201 });
  } catch (error) {
    return fail(error, "Failed to upload flood photo");
  }
}
