import { NextResponse } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPER_ADMIN_EMAIL = "ayushupwork09@gmail.com";

async function authenticateSuperAdmin(
  request: Request
): Promise<
  | { ok: true; client: SupabaseClient }
  | { ok: false; status: number; error: string }
> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "";

  if (!supabaseUrl || (!serviceRoleKey && !anonKey)) {
    return {
      ok: false,
      status: 500,
      error: "Supabase server environment variables are not configured.",
    };
  }

  const authHeader = request.headers.get("authorization") || "";
  const accessToken = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (!accessToken) {
    return {
      ok: false,
      status: 401,
      error: "Missing authorization token.",
    };
  }

  const client = serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : createClient(supabaseUrl, anonKey, {
        auth: { autoRefreshToken: false, persistSession: false },
        global: { headers: { Authorization: `Bearer ${accessToken}` } },
      });

  const { data: callerAuth, error: callerError } =
    await client.auth.getUser(accessToken);

  const callerEmail = (callerAuth?.user?.email || "").trim().toLowerCase();
  if (callerError || !callerAuth?.user || callerEmail !== SUPER_ADMIN_EMAIL) {
    return {
      ok: false,
      status: 403,
      error: "Forbidden: Super Admin authorization required.",
    };
  }

  return { ok: true, client };
}

export async function GET(request: Request) {
  try {
    const auth = await authenticateSuperAdmin(request);
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status }
      );
    }

    let { data, error } = await auth.client
      .from("daily_cabs")
      .select("*")
      .order("travel_date", { ascending: false })
      .order("travel_time", { ascending: true });

    if (error && /travel_date|travel_time/i.test(error.message)) {
      const retry = await auth.client.from("daily_cabs").select("*");
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, cabs: data || [] });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to load daily cabs.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await authenticateSuperAdmin(request);
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      id?: string | number;
      status?: "open" | "all_booked" | "cancelled";
      booked_seats?: number;
    };

    if (
      body.id === undefined ||
      body.id === null ||
      String(body.id).trim() === "" ||
      !body.status ||
      !["open", "all_booked", "cancelled"].includes(body.status)
    ) {
      return NextResponse.json(
        { ok: false, error: "Invalid daily cab id or status." },
        { status: 400 }
      );
    }

    const updatePayload: {
      status: string;
      booked_seats?: number;
    } = {
      status: body.status,
    };

    if (typeof body.booked_seats === "number") {
      updatePayload.booked_seats = body.booked_seats;
    }

    const { data, error } = await auth.client
      .from("daily_cabs")
      .update(updatePayload)
      .eq("id", body.id)
      .select()
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, cab: data });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Failed to update daily cab status.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await authenticateSuperAdmin(request);
    if (!auth.ok) {
      return NextResponse.json(
        { ok: false, error: auth.error },
        { status: auth.status }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      id?: string | number;
    };

    if (
      body.id === undefined ||
      body.id === null ||
      String(body.id).trim() === ""
    ) {
      return NextResponse.json(
        { ok: false, error: "Missing daily cab id." },
        { status: 400 }
      );
    }

    const { error } = await auth.client
      .from("daily_cabs")
      .delete()
      .eq("id", body.id);

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, deletedId: String(body.id) });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Failed to delete daily cab.",
      },
      { status: 500 }
    );
  }
}
