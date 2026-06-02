
import { redirect } from "next/navigation";

/**
 * Diese dynamische Route wurde durch die statische Route /admin/content/daily ersetzt,
 * um Konflikte mit der CMS-Route [pageId] zu vermeiden.
 */
export default function LegacyDailyContentRedirect() {
    redirect("/admin/content/daily");
}
