import { NextRequest } from "next/server";
import { handleVisionRequest } from "@/lib/vision-handler";
export const runtime = "nodejs";
export const maxDuration = 60;
export function POST(request: NextRequest) { return handleVisionRequest(request, "object"); }
