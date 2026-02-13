import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json();

    if (!image) {
      return NextResponse.json(
        { error: "Se requiere una imagen" },
        { status: 400 }
      );
    }

    // Inicializar el SDK
    const zai = await ZAI.create();

    // Analizar la imagen con VLM
    const response = await zai.chat.completions.createVision({
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Analyze this image in detail. Describe:
1. The main subject(s) in the image (people, objects, animals, etc.)
2. The setting/background/environment
3. Colors and lighting
4. Composition and mood
5. Any notable details or features

Provide a detailed but concise description that captures the essence of the image. Focus on visual elements that would be important for recreating this scene in a different artistic style.`
            },
            {
              type: "image_url",
              image_url: {
                url: image
              }
            }
          ]
        }
      ],
      thinking: { type: "disabled" }
    });

    const description = response.choices[0]?.message?.content;

    if (!description) {
      return NextResponse.json(
        { error: "No se pudo analizar la imagen" },
        { status: 500 }
      );
    }

    return NextResponse.json({ description });

  } catch (error) {
    console.error("Error analyzing image:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Error al analizar la imagen" },
      { status: 500 }
    );
  }
}
