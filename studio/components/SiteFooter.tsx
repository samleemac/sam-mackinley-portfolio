import { getView } from "@/lib/view-server";
import { CalmFooter } from "./calm/CalmFooter";
import { Footer } from "./Footer";

/** The footer for whichever view the visitor chose. */
export async function SiteFooter() {
  const view = await getView();
  return view === "calm" ? <CalmFooter view={view} /> : <Footer />;
}
