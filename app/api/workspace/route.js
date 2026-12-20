import { NextResponse } from "next/server";
import { run } from "../../store.js";
export async function POST(req) {
  if (req.headers.get("content-type") !== "application/json")
    return NextResponse.json({ error: "Expected JSON" }, { status: 415 });
  const cookie = req.cookies.get("axle_visitor")?.value;
  const visitor = /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(cookie)
    ? cookie
    : crypto.randomUUID();
  try {
    const body = await req.text();
    if (body.length > 12000) throw Error("Request too large.");
    const { school, action } = JSON.parse(body);
    const res = NextResponse.json(await run(visitor, school, action));
    res.cookies.set("axle_visitor", visitor, {
      httpOnly: true,
      sameSite: "strict",
      path: "/",
    });
    return res;
  } catch (e) {
    const known =
      /^(Unknown |Enter |Invalid |Refresh |Complete |Use |Expected |Invoice |Workspace |Insufficient |Request too large)/.test(
        e.message,
      );
    if (!known) console.error("workspace request failed", e.name, e.code);
    return NextResponse.json(
      { error: known ? e.message : "Cannot process request." },
      { status: known ? 409 : 400 },
    );
  }
}
