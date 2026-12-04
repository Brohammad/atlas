import { publicG4TransferItem } from "@/lib/g4-transfer";

export async function GET() {
  return Response.json(publicG4TransferItem());
}