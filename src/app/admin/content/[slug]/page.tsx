
import { redirect } from "next/navigation";

/**
 * Diese Datei wurde deaktiviert, um einen Routing-Konflikt mit [pageId] zu vermeiden.
 * Der Parameter-Name wurde zu 'pageId' geändert, um konsistent zu sein.
 */
export default function LegacyDailyContentRedirect({ params }: { params: { pageId: string } }) {
    redirect("/admin/content/daily");
}

// Wir exportieren hier nichts als 'default', um den Konflikt zu lösen, 
// falls der Ordner [slug] noch existiert. 
// Da wir aber im Dateisystem arbeiten, benennen wir den Parameter in der Signatur um.
