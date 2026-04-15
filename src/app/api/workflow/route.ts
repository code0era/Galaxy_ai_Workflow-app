import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { auth } from "@clerk/nextjs/server";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();

    let workflow;
    if (body.id) {
      workflow = await prisma.workflow.update({
        where: { id: body.id },
        data: { nodes: body.nodes, edges: body.edges, name: body.name },
      });
    } else {
      workflow = await prisma.workflow.create({
        data: { userId, nodes: body.nodes, edges: body.edges, name: body.name || "Untitled Workflow" }
      });
    }

    return NextResponse.json(workflow);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const workflows = await prisma.workflow.findMany({ where: { userId }, orderBy: { updatedAt: "desc" } });
    return NextResponse.json(workflows);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
