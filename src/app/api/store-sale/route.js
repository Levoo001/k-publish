import { NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";
import { activeSaleQuery } from "@/sanity/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sale = await client.withConfig({ useCdn: false }).fetch(activeSaleQuery);
    return NextResponse.json({ sale: sale || null });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
