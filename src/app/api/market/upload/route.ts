import { NextResponse } from "next/server";

import { fail, requireMarketActor } from "@/lib/market/http";
import { saveUpload } from "@/lib/market/service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requireMarketActor();
  if (auth.error) return auth.error;

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image file is required" }, { status: 400 });
  }

  try {
    const uploaded = await saveUpload(file);
    return NextResponse.json(uploaded, { status: 201 });
  } catch (error) {
    return fail(error, "Failed to upload image");
  }
}
