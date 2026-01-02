export default {
  async fetch(request) {
    const url = new URL(request.url);
    const fbUrl = url.searchParams.get("url");

    // 1️⃣ Validate URL
    if (
      !fbUrl ||
      (!fbUrl.includes("facebook.com") && !fbUrl.includes("fb.watch"))
    ) {
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Invalid Facebook URL"
        }, null, 2),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // 2️⃣ Single Ultra-Fast API Source
    const api = `https://fb.bdbots.xyz/dl?url=${encodeURIComponent(fbUrl)}`;

    try {
      const res = await fetch(api, {
        headers: {
          "User-Agent": "Mozilla/5.0",
          "Accept": "application/json"
        }
      });

      if (!res.ok) {
        return new Response(
          JSON.stringify({
            status: "error",
            message: "Facebook API failed"
          }, null, 2),
          { status: 502 }
        );
      }

      const data = await res.json();

      if (data.status !== "success" || !data.downloads) {
        return new Response(
          JSON.stringify({
            status: "error",
            message: "Invalid API response"
          }, null, 2),
          { status: 500 }
        );
      }

      // 3️⃣ Extract HD & SD
      const hd = data.downloads.find(v => v.quality === "HD") || null;
      const sd = data.downloads.find(v => v.quality === "SD") || null;

      // 4️⃣ Final API Response
      return new Response(
        JSON.stringify({
          status: "success",
          title: data.title || null,
          hd: hd ? hd.url : null,
          sd: sd ? sd.url : null,
          channel: "@old_studio786"
        }, null, 2),
        {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-store"
          }
        }
      );

    } catch (err) {
      return new Response(
        JSON.stringify({
          status: "error",
          message: "Server crash",
          error: err.message
        }, null, 2),
        { status: 500 }
      );
    }
  }
};
