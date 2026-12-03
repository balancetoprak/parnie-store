import { createSupabaseServerClient } from "@/lib/supabase/server";
import { StoreShell } from "@/components/store-shell";
import StatusClient, { type StatusItem, type StatusHistory } from "./status-client";

export const dynamic = "force-dynamic";
export const metadata = {
  title: 'Status',
  description: 'Check live ParnieStore product status, updates, and availability before you buy.',
  alternates: { canonical: '/status' },
};

type Row = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  availability_status: string | null;
  availability_note: string | null;
  availability_changed_at: string | null;
  games: { name: string; slug: string; image_url?: string | null } | { name: string; slug: string; image_url?: string | null }[] | null;
};

const mapStatus = (s: string | null): StatusItem["status"] =>
  (["undetected", "updating", "testing", "detected", "unavailable"].includes(s || "") ? s : "undetected") as StatusItem["status"];

export default async function StatusPage() {
  const discordUrl = process.env.NEXT_PUBLIC_DISCORD_URL || "/support";
  let items: StatusItem[] = [];
  let history: StatusHistory[] = [];
  let loadError = false;

  try {
    const db = await createSupabaseServerClient();
    const { data, error } = await db
      .from("products")
      .select("id,name,slug,image_url,availability_status,availability_note,availability_changed_at,games(name,slug,image_url)")
      .eq("is_published", true)
      .order("created_at", { ascending: false });
    if (error) throw error;

    items = ((data ?? []) as unknown as Row[]).map((r) => {
      const g = Array.isArray(r.games) ? r.games[0] : r.games;
      return {
        id: r.id,
        name: r.name,
        slug: r.slug,
        game: g?.name || "Game",
        gameSlug: g?.slug || "",
        gameImage: (g as any)?.image_url || null,
        image: r.image_url,
        status: mapStatus(r.availability_status),
        note: r.availability_note || "",
        changedAt: r.availability_changed_at,
      };
    });

    const ids = items.map((i) => i.id);
    if (ids.length) {
      const { data: h } = await db
        .from("product_status_history")
        .select("id,product_id,status,note,created_at,products(name,games(name))")
        .in("product_id", ids)
        .order("created_at", { ascending: false })
        .limit(30);
      history = ((h ?? []) as any[]).map((x) => ({
        id: x.id,
        productId: x.product_id,
        productName: x.products?.name || "Product",
        gameName: Array.isArray(x.products?.games) ? x.products.games[0]?.name : x.products?.games?.name || "Game",
        status: mapStatus(x.status),
        note: x.note || "",
        createdAt: x.created_at,
      }));
    }
  } catch {
    loadError = true;
  }

  return (
    <StoreShell>
      <StatusClient items={items} history={history} discordUrl={discordUrl} loadError={loadError} />
    </StoreShell>
  );
}
