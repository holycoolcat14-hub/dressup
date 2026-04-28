export async function onRequestPost(context) {
  const { request, env } = context;

  try {
    const webhookUrl = env.DISCORD_WEBHOOK_URL;

    if (!webhookUrl) {
      return new Response("Missing Discord webhook secret.", { status: 500 });
    }

    const formData = await request.formData();

    const discordResponse = await fetch(webhookUrl, {
      method: "POST",
      body: formData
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