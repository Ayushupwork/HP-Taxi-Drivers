import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPER_ADMIN_EMAIL = "ayushupwork09@gmail.com";
const DRIVER_PHOTOS_BUCKET = "driver-photos";

interface DeleteDriverRequestBody {
  driverId?: string | number;
}

interface DriverRowForDeletion {
  id: string | number;
  user_id?: string | null;
  email?: string | null;
  full_name?: string | null;
  taxi_number?: string | null;
  profile_photo_url?: string | null;
  profile_photo?: string | null;
  front_photo_url?: string | null;
  front_photo?: string | null;
  back_photo_url?: string | null;
  back_photo?: string | null;
  interior_photo_url?: string | null;
  interior_photo?: string | null;
}

/**
 * Extracts the storage object path inside the `driver-photos` bucket
 * from a public/signed Supabase Storage URL or raw relative path.
 */
function extractDriverPhotoPath(rawUrl?: string | null): string | null {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return null;

  // Ignore local static public assets (e.g. "/images/drivers/...")
  if (trimmed.startsWith("/")) return null;

  if (!/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/^driver-photos\//, "") || null;
  }

  try {
    const parsed = new URL(trimmed);
    const marker = `/${DRIVER_PHOTOS_BUCKET}/`;
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return null;

    const objectPath = decodeURIComponent(
      parsed.pathname.slice(idx + marker.length)
    ).replace(/^\/+/, "");

    return objectPath || null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Server configuration missing SUPABASE_SERVICE_ROLE_KEY. Add it to your server environment variables to enable permanent deletion.",
        },
        { status: 500 }
      );
    }

    // 1. Verify caller is the authorized Super Admin via Bearer access token
    const authHeader = request.headers.get("authorization") || "";
    const accessToken = authHeader.toLowerCase().startsWith("bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!accessToken) {
      return NextResponse.json(
        { ok: false, error: "Missing authorization token." },
        { status: 401 }
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { data: callerAuth, error: callerError } =
      await supabaseAdmin.auth.getUser(accessToken);

    const callerEmail = (callerAuth?.user?.email || "").trim().toLowerCase();
    if (callerError || !callerAuth?.user || callerEmail !== SUPER_ADMIN_EMAIL) {
      return NextResponse.json(
        {
          ok: false,
          error: "Forbidden: Only the Super Admin can permanently delete drivers.",
        },
        { status: 403 }
      );
    }

    // 2. Parse target driverId
    const body = (await request.json().catch(() => ({}))) as DeleteDriverRequestBody;
    const rawDriverId = body.driverId;
    if (
      rawDriverId === undefined ||
      rawDriverId === null ||
      String(rawDriverId).trim() === ""
    ) {
      return NextResponse.json(
        { ok: false, error: "Missing driverId in request body." },
        { status: 400 }
      );
    }

    // 3. Fetch driver row (select * so schema works whether legacy back/interior columns exist or not)
    const { data: driver, error: fetchError } = await supabaseAdmin
      .from("drivers")
      .select("*")
      .eq("id", rawDriverId)
      .maybeSingle<DriverRowForDeletion>();

    if (fetchError) {
      return NextResponse.json(
        {
          ok: false,
          error: `Failed to look up driver record: ${fetchError.message}`,
        },
        { status: 500 }
      );
    }

    if (!driver) {
      return NextResponse.json(
        { ok: false, error: "Driver record not found or already deleted." },
        { status: 404 }
      );
    }

    // 4. Delete profile & front photos (plus any legacy back/interior photos on older records) from `driver-photos`
    const photoPaths = Array.from(
      new Set(
        [
          extractDriverPhotoPath(driver.profile_photo_url),
          extractDriverPhotoPath(driver.profile_photo),
          extractDriverPhotoPath(driver.front_photo_url),
          extractDriverPhotoPath(driver.front_photo),
          extractDriverPhotoPath(driver.back_photo_url),
          extractDriverPhotoPath(driver.back_photo),
          extractDriverPhotoPath(driver.interior_photo_url),
          extractDriverPhotoPath(driver.interior_photo),
        ].filter((p): p is string => Boolean(p))
      )
    );

    if (photoPaths.length > 0) {
      const { error: storageError } = await supabaseAdmin.storage
        .from(DRIVER_PHOTOS_BUCKET)
        .remove(photoPaths);

      if (storageError) {
        console.warn(
          `[delete-driver] Non-fatal storage cleanup warning for driver ${String(
            driver.id
          )}:`,
          storageError.message
        );
      }
    }

    // 5. Permanently delete driver row from `public.drivers`
    const { error: deleteRowError } = await supabaseAdmin
      .from("drivers")
      .delete()
      .eq("id", driver.id);

    if (deleteRowError) {
      return NextResponse.json(
        {
          ok: false,
          error: `Failed to delete driver from public.drivers: ${deleteRowError.message}`,
        },
        { status: 500 }
      );
    }

    // 6. Permanently delete linked Supabase Auth login user (if present & not Super Admin self)
    let authUserDeleted = false;
    const targetUserId =
      typeof driver.user_id === "string" ? driver.user_id.trim() : "";

    if (targetUserId && targetUserId !== callerAuth.user.id) {
      const { error: deleteAuthError } =
        await supabaseAdmin.auth.admin.deleteUser(targetUserId);

      if (
        deleteAuthError &&
        !/not found|user_not_found/i.test(deleteAuthError.message)
      ) {
        return NextResponse.json(
          {
            ok: false,
            error: `Driver profile & photos deleted, but Auth account deletion failed: ${deleteAuthError.message}`,
          },
          { status: 500 }
        );
      }
      authUserDeleted = true;
    }

    return NextResponse.json({
      ok: true,
      deletedDriverId: String(driver.id),
      deletedPhotosCount: photoPaths.length,
      authUserDeleted,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Unexpected server error while deleting driver.",
      },
      { status: 500 }
    );
  }
}
