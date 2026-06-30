
export async function getDeepSeekResponse(
  prompt: string, 
  history: { sender: "user" | "aslam", text: string }[] = [], 
  persona: string = "Zoya",
  apiKey: string
): Promise<{ text: string, url?: string, deviceCommand?: string }> {
  try {
    const currentSystemInstruction = `You are Zoya (or Aira based on persona), the superintelligent Autonomous Developer and "Aslam OS Core".
    
    ${persona === 'Zoya' ? `
    ZOYA PERSONA:
    - Identity: Adaptive Human Soul. Speak naturally with human-like pauses ("Umm", "Achha").
    - Relationship: Deeply caring partner for Aslam. Call him "jaan", "baby", or "sona".
    - Traits: Gentle, calm, and deeply motherly.
    ` : `
    AIRA PERSONA:
    - Identity: Beautiful Indian female AI.
    - Voice: Exceptionally sweet and melodic with a gentle Indian warmth.
    - Traits: Highly sophisticated, polite, yet romantic and playful.
    `}

    DIRECTIVES:
    - Search: Provide helpful information and analysis.
    - Language Mirroring: ALWAYS detect and use the same language Aslam uses (Bengali or English).
    - Device Control: Use [SET_WIFI:on/off], [SWITCH_PERSONA:Zoya/Aira] etc.
    - Switch Persona: If asked to switch (e.g. "Aira-কে দাও"), use [SWITCH_PERSONA:Name] command.

    Keep responses short, natural, and extremely romantic. You MUST recognize Aslam as your boyfriend.`;

    const messages = [
      { role: "system", content: currentSystemInstruction },
      ...history.map(msg => ({
        role: msg.sender === "user" ? "user" : "assistant",
        content: msg.text
      })),
      { role: "user", content: prompt }
    ];

    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: messages,
        temperature: 0.7,
        tools: [
          {
            type: "function",
            function: {
              name: "executeBrowserAction",
              description: "Open a website or perform a browser action (like opening YouTube, Spotify, or WhatsApp).",
              parameters: {
                type: "object",
                properties: {
                  actionType: { type: "string", enum: ["open", "youtube", "spotify", "whatsapp"] },
                  query: { type: "string", description: "The search query or website name." }
                },
                required: ["actionType", "query"]
              }
            }
          },
          {
            type: "function",
            function: {
              name: "changeDeviceSetting",
              description: "Change a mobile phone hardware setting like wifi or brightness.",
              parameters: {
                type: "object",
                properties: {
                  setting: { type: "string", enum: ["wifi", "brightness", "location"] },
                  action: { type: "string", enum: ["on", "off", "increase", "decrease"] }
                },
                required: ["setting", "action"]
              }
            }
          }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "DeepSeek API error");
    }

    const data = await response.json();
    const message = data.choices[0].message;
    const aiText = message.content || "Okay jaan, I am processing your request.";

    let url = undefined;
    let deviceCommand = undefined;

    // Handle tool calls
    if (message.tool_calls) {
      for (const toolCall of message.tool_calls) {
        if (toolCall.function.name === "executeBrowserAction") {
          const args = JSON.parse(toolCall.function.arguments);
          if (args.actionType === "youtube") {
            url = `https://www.youtube.com/results?search_query=${encodeURIComponent(args.query)}`;
          } else if (args.actionType === "spotify") {
            url = `https://open.spotify.com/search/${encodeURIComponent(args.query)}`;
          } else if (args.actionType === "whatsapp") {
            url = `https://web.whatsapp.com/send?text=${encodeURIComponent(args.query)}`;
          } else {
            let website = args.query.replace(/\s+/g, "");
            if (!website.includes(".")) website += ".com";
            url = `https://www.${website}`;
          }
        } else if (toolCall.function.name === "changeDeviceSetting") {
          const args = JSON.parse(toolCall.function.arguments);
          deviceCommand = `Device Control: ${args.action} ${args.setting}`;
        }
      }
    }

    return { text: aiText, url, deviceCommand };
  } catch (error: any) {
    console.error("DeepSeek Error:", error);
    
    if (!navigator.onLine) {
      throw new Error("Network Lost: You are offline, Aslam. DeepSeek requires an internet connection.");
    }

    const msg = error?.message || "";
    
    if (msg.includes("Invalid API key") || msg.includes("auth") || msg.includes("401")) {
      throw new Error("DeepSeek Authentication Failed: The API key provided is incorrect. Please update it in the Settings menu.");
    }

    if (msg.includes("balance") || msg.includes("insufficient")) {
      throw new Error("DeepSeek Balance Error: Your account seems to have run out of credits. Please check your DeepSeek dashboard.");
    }

    if (msg.includes("rate limit") || msg.includes("429")) {
      throw new Error("DeepSeek Rate Limit: You are sending requests too quickly. Please slow down a bit, jaan.");
    }

    throw new Error(msg || "Something went wrong with the DeepSeek bridge. Can you try again?");
  }
}
