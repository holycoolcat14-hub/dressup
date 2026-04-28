export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const webhookUrl = env.DISCORD_WEBHOOK_URL;

    if (!webhookUrl) {
      return new Response("Missing Discord webhook secret.", { status: 500 });
    }

    const contentLength = Number(request.headers.get("content-length") || 0);

    // block huge uploads, example: 5 MB max
    if (contentLength > 5 * 1024 * 1024) {
      return new Response("File too large.", { status: 413 });
    }

    const formData = await request.formData();

    const payloadRaw = formData.get("payload_json");
    const file = formData.get("file");

    if (!payloadRaw || !file) {
      return new Response("Missing submission data.", { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return new Response("Image too large.", { status: 413 });
    }

    if (file.type !== "image/png") {
      return new Response("Only PNG images allowed.", { status: 400 });
    }

    const payload = JSON.parse(payloadRaw);
    const content = String(payload.content || "");

    const nameMatch = content.match(/Name:\s*([A-Za-z]{1,15})/);

    if (!nameMatch) {
      return new Response("Invalid character name.", { status: 400 });
    }

    const cleanName = nameMatch[1];

    const safePayload = {
      content: `✨ New Character Submission ✨\n\nName: ${cleanName}`
    };

    const safeForm = new FormData();
    safeForm.append("payload_json", JSON.stringify(safePayload));
    safeForm.append("file", file, `${cleanName}.png`);

    const discordResponse = await fetch(webhookUrl, {
      method: "POST",
      body: safeForm
    });

    if (!discordResponse.ok) {
      const errorText = await discordResponse.text();
      return new Response(`Discord error: ${errorText}`, {
        status: discordResponse.status
      });
    }

    return new Response("Submission sent!", { status: 200 });
  } catch (err) {
    return new Response(`Server error: ${err.message}`, { status: 500 });
  }
}
