import { redirect } from "next/navigation";

// This page only saved to the editor's own browser, so visitors never saw its changes.
// Look Around content is managed (and saved to the server) from the Look Around page.
export default function AdminSitePagesRedirect() {
  redirect("/admin/look-around");
}
