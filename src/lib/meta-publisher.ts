/**
 * Meta Graph API v21.0 Publisher (Facebook Page + Instagram Business Single/Carousel)
 * Ready to invoke once Hermes/AI image generation & cron worker are active.
 */

const GRAPH_BASE = "https://graph.facebook.com/v21.0";

export async function publishFacebookPagePhoto(params: {
  pageId: string;
  pageAccessToken: string;
  imageUrl: string;
  caption: string;
}): Promise<{ id: string }> {
  const res = await fetch(`${GRAPH_BASE}/${encodeURIComponent(params.pageId)}/photos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url: params.imageUrl,
      caption: params.caption,
      published: true,
      access_token: params.pageAccessToken,
    }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.id) {
    throw new Error(data?.error?.message || "Gagal mempublikasikan foto ke Facebook Page.");
  }
  return { id: String(data.id) };
}

export async function publishInstagramSinglePhoto(params: {
  igUserId: string;
  accessToken: string;
  imageUrl: string;
  caption: string;
}): Promise<{ id: string }> {
  const createRes = await fetch(`${GRAPH_BASE}/${encodeURIComponent(params.igUserId)}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      image_url: params.imageUrl,
      caption: params.caption,
      access_token: params.accessToken,
    }),
  });
  const container = await createRes.json().catch(() => null);
  if (!createRes.ok || !container?.id) {
    throw new Error(container?.error?.message || "Gagal membuat container media Instagram.");
  }

  const pubRes = await fetch(
    `${GRAPH_BASE}/${encodeURIComponent(params.igUserId)}/media_publish`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creation_id: container.id,
        access_token: params.accessToken,
      }),
    }
  );
  const published = await pubRes.json().catch(() => null);
  if (!pubRes.ok || !published?.id) {
    throw new Error(published?.error?.message || "Gagal menerbitkan postingan Instagram.");
  }
  return { id: String(published.id) };
}

export async function publishInstagramCarousel(params: {
  igUserId: string;
  accessToken: string;
  imageUrls: string[];
  caption: string;
}): Promise<{ id: string }> {
  if (params.imageUrls.length < 2) {
    return publishInstagramSinglePhoto({
      igUserId: params.igUserId,
      accessToken: params.accessToken,
      imageUrl: params.imageUrls[0],
      caption: params.caption,
    });
  }

  const childIds: string[] = [];
  for (const url of params.imageUrls.slice(0, 10)) {
    const childRes = await fetch(`${GRAPH_BASE}/${encodeURIComponent(params.igUserId)}/media`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image_url: url,
        is_carousel_item: true,
        access_token: params.accessToken,
      }),
    });
    const child = await childRes.json().catch(() => null);
    if (!childRes.ok || !child?.id) {
      throw new Error(child?.error?.message || "Gagal membuat item carousel Instagram.");
    }
    childIds.push(String(child.id));
  }

  const carouselRes = await fetch(`${GRAPH_BASE}/${encodeURIComponent(params.igUserId)}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      media_type: "CAROUSEL",
      children: childIds.join(","),
      caption: params.caption,
      access_token: params.accessToken,
    }),
  });
  const carousel = await carouselRes.json().catch(() => null);
  if (!carouselRes.ok || !carousel?.id) {
    throw new Error(carousel?.error?.message || "Gagal membuat container carousel Instagram.");
  }

  const pubRes = await fetch(
    `${GRAPH_BASE}/${encodeURIComponent(params.igUserId)}/media_publish`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creation_id: carousel.id,
        access_token: params.accessToken,
      }),
    }
  );
  const published = await pubRes.json().catch(() => null);
  if (!pubRes.ok || !published?.id) {
    throw new Error(published?.error?.message || "Gagal menerbitkan carousel Instagram.");
  }
  return { id: String(published.id) };
}
