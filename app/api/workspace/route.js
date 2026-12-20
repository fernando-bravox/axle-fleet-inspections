import { NextResponse } from "next/server";
import { current } from "../../auth.js";
import { run } from "../../store.js";
export async function POST(req) {
  if (req.headers.get("content-type") !== "application/json")
    return NextResponse.json({ error: "Expected JSON" }, { status: 415 });
  const user = current(req.cookies.get("axle_session")?.value);
  if (!user) return NextResponse.json({error:"Sign in required."},{status:401});
  const visitor=user.id;
  const origin=req.headers.get("origin");
  if(origin && origin!==(process.env.APP_ORIGIN || new URL(req.url).origin))return NextResponse.json({error:"Invalid origin."},{status:403});
  try {
    const body = await req.text();
    if (body.length > 12000) throw Error("Request too large.");
    const { school, action } = JSON.parse(body);
    const res = NextResponse.json(await run(visitor, school, action));
    res.headers.set("Cache-Control","no-store");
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
