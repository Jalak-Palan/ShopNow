import { redirect } from "next/navigation";

export default function LegacyItemsRedirect() {
  redirect("/cart");
}
