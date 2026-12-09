import { redirect } from "next/navigation";

export default async function LegacyProductRedirect({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;
  if (slug.length === 0) {
    redirect("/products");
  }
  if (slug.length === 1) {
    redirect(`/categories/${slug[0]}`);
  }
  redirect("/products");
}
