import { TOP_DRIVERS, type Driver } from "@/data/drivers";
import { fetchVerifiedDrivers } from "@/lib/supabase";
import DriversClient from "./DriversClient";

export const revalidate = 60;

export default async function DriversPage() {
  let initialDrivers: Driver[] = TOP_DRIVERS;
  try {
    const liveDrivers = await fetchVerifiedDrivers(true);
    if (liveDrivers.length > 0) {
      initialDrivers = liveDrivers;
    }
  } catch {
    initialDrivers = TOP_DRIVERS;
  }

  return <DriversClient initialDrivers={initialDrivers} />;
}
