import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";

export async function POST(request: NextRequest) {
  try {
    const { description, stylePrompt, styleName } = await request.json();

    if (!description || !stylePrompt) {
      return NextResponse.json(
        { error: "Se requiere descripción y estilo" },
        { status: 400 }
      );
    }

    // Inicializar el SDK
    const zai = await ZAI.create();

    // Crear el prompt completo para la generación
    const fullPrompt = `${description}, ${stylePrompt}, high quality, detailed, masterpiece, trending on artstation`;

    console.log(`Generating image with style: ${styleName}`);
    console.log(`Prompt: ${fullPrompt.substring(0, 200)}...`);

    // Generar la imagen
    const response = await zai.images.generations.create({
      prompt: fullPrompt,
      size: "1024x1024"
    });

    const imageBase64 = response.data[0]?.base64;

    if (!imageBase64) {
      return NextResponse.json(
        { error: "No se pudo generar la imagen" },
        { status: 500 }
      );
    }

    // Devolver la imagen como data URL
    const imageUrl = `data:image/png;base64,${imageBase64}`;

    return NextResponse.json({ imageUrl });

  } catch (error) {
    console.error("Error generating image:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Error al generar la imagen" },
      { status: 500 }
    );
  }
}
