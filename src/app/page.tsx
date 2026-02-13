"use client";

import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Camera, 
  Upload, 
  Sparkles, 
  Download, 
  RefreshCw, 
  Wand2,
  Image as ImageIcon,
  Check,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

// Estilos artísticos disponibles
const ART_STYLES = [
  {
    id: "ghibli",
    name: "Studio Ghibli",
    emoji: "🌸",
    description: "Estilo mágico de Hayao Miyazaki",
    promptSuffix: "in the style of Studio Ghibli, Hayao Miyazaki, anime aesthetic, soft watercolor backgrounds, whimsical, dreamy atmosphere, vibrant colors, hand-painted look",
    color: "from-pink-400 to-rose-500"
  },
  {
    id: "davinci",
    name: "Da Vinci",
    emoji: "🎨",
    description: "Renacentista clásico italiano",
    promptSuffix: "in the style of Leonardo Da Vinci, Renaissance oil painting, sfumato technique, classical composition, warm earth tones, dramatic lighting, detailed brushwork",
    color: "from-amber-500 to-orange-600"
  },
  {
    id: "vangogh",
    name: "Van Gogh",
    emoji: "🌻",
    description: "Post-impresionismo vibrante",
    promptSuffix: "in the style of Vincent van Gogh, post-impressionist, bold swirling brushstrokes, vibrant colors, thick impasto, emotional intensity, starry night aesthetic",
    color: "from-yellow-400 to-orange-500"
  },
  {
    id: "picasso",
    name: "Picasso",
    emoji: "🎭",
    description: "Cubismo abstracto",
    promptSuffix: "in the style of Pablo Picasso, cubist, geometric shapes, abstract forms, bold colors, fragmented perspective, modern art masterpiece",
    color: "from-purple-500 to-indigo-600"
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    emoji: "🤖",
    description: "Futurista neon sci-fi",
    promptSuffix: "cyberpunk style, neon lights, futuristic, dark moody atmosphere, holographic elements, blade runner aesthetic, cyan and magenta glow, high tech",
    color: "from-cyan-400 to-purple-600"
  },
  {
    id: "watercolor",
    name: "Watercolor",
    emoji: "💧",
    description: "Acuarela suave y delicada",
    promptSuffix: "watercolor painting style, soft delicate washes, fluid colors, paper texture, artistic splashes, gentle gradients, traditional watercolor aesthetic",
    color: "from-sky-400 to-blue-500"
  },
  {
    id: "pixelart",
    name: "Pixel Art",
    emoji: "🎮",
    description: "Retro gaming 8-bit",
    promptSuffix: "pixel art style, 16-bit retro game aesthetic, limited color palette, blocky pixels, nostalgic video game art, crisp edges, charming simplicity",
    color: "from-green-400 to-emerald-600"
  },
  {
    id: "comic",
    name: "Comic",
    emoji: "🦸",
    description: "Pop Art superhéroe",
    promptSuffix: "comic book style, pop art, bold black outlines, halftone dots, vibrant primary colors, Marvel DC aesthetic, dynamic action pose, graphic novel",
    color: "from-red-500 to-yellow-500"
  },
  {
    id: "anime",
    name: "Anime",
    emoji: "✨",
    description: "Estilo anime japonés",
    promptSuffix: "anime style, Japanese animation, cel shading, big expressive eyes, vibrant colors, clean lines, kawaii aesthetic, detailed background",
    color: "from-fuchsia-400 to-pink-600"
  },
  {
    id: "oilpainting",
    name: "Oil Painting",
    emoji: "🖌️",
    description: "Óleo clásico maestro",
    promptSuffix: "classical oil painting, masterpiece, rich colors, visible brushstrokes, dramatic lighting, museum quality, fine art, traditional technique",
    color: "from-amber-600 to-red-700"
  }
];

export default function Home() {
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Manejar selección de archivo
  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target?.result as string);
        setGeneratedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  // Manejar captura de cámara
  const handleCameraCapture = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target?.result as string);
        setGeneratedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  // Procesar imagen
  const processImage = useCallback(async () => {
    if (!originalImage || !selectedStyle) return;

    setIsProcessing(true);
    setProgress(0);
    setError(null);

    try {
      const style = ART_STYLES.find(s => s.id === selectedStyle);
      if (!style) throw new Error("Estilo no encontrado");

      // Paso 1: Analizar imagen
      setStatusText("🔍 Analizando tu imagen...");
      setProgress(20);

      const analyzeResponse = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: originalImage })
      });

      if (!analyzeResponse.ok) {
        const errorData = await analyzeResponse.json();
        throw new Error(errorData.error || "Error al analizar imagen");
      }

      const { description } = await analyzeResponse.json();
      setProgress(50);
      setStatusText("✨ Generando arte con IA...");

      // Paso 2: Generar imagen
      const generateResponse = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          description,
          stylePrompt: style.promptSuffix,
          styleName: style.name
        })
      });

      if (!generateResponse.ok) {
        const errorData = await generateResponse.json();
        throw new Error(errorData.error || "Error al generar imagen");
      }

      const { imageUrl } = await generateResponse.json();
      setProgress(100);
      setStatusText("¡Listo! 🎉");
      setGeneratedImage(imageUrl);

    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
      setStatusText("");
    } finally {
      setIsProcessing(false);
    }
  }, [originalImage, selectedStyle]);

  // Descargar imagen generada
  const downloadImage = useCallback(() => {
    if (!generatedImage) return;
    
    const link = document.createElement("a");
    link.href = generatedImage;
    link.download = `art-${selectedStyle}-${Date.now()}.png`;
    link.click();
  }, [generatedImage, selectedStyle]);

  // Reiniciar todo
  const resetAll = useCallback(() => {
    setOriginalImage(null);
    setGeneratedImage(null);
    setSelectedStyle(null);
    setProgress(0);
    setStatusText("");
    setError(null);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-black/20 border-b border-white/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-r from-pink-500 to-violet-500 shadow-lg shadow-purple-500/30">
              <Wand2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                ArtAI Studio
              </h1>
              <p className="text-xs text-white/50">Transforma tus fotos en arte</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Sección de bienvenida */}
        {!originalImage && (
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Convierte tus fotos en{" "}
              <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                obras maestras
              </span>
            </h2>
            <p className="text-lg text-white/60 max-w-2xl mx-auto">
              Sube una foto y transformala al estilo de los grandes artistas. 
              Studio Ghibli, Da Vinci, Van Gogh y más.
            </p>
          </div>
        )}

        {/* Área de carga de imagen */}
        {!originalImage ? (
          <div className="max-w-2xl mx-auto mb-12">
            <Card className="bg-white/5 border-white/10 backdrop-blur-xl overflow-hidden">
              <CardContent className="p-8">
                <div className="flex flex-col items-center gap-6">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-r from-pink-500/20 to-violet-500/20 flex items-center justify-center">
                    <ImageIcon className="w-16 h-16 text-white/30" />
                  </div>
                  <p className="text-white/60 text-center">
                    Sube una foto o toma una con tu cámara
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                    <Button
                      onClick={() => fileInputRef.current?.click()}
                      size="lg"
                      className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white shadow-lg shadow-purple-500/30 transition-all hover:scale-105"
                    >
                      <Upload className="w-5 h-5 mr-2" />
                      Subir Foto
                    </Button>
                    <Button
                      onClick={() => cameraInputRef.current?.click()}
                      size="lg"
                      variant="outline"
                      className="bg-white/5 border-white/20 text-white hover:bg-white/10 transition-all hover:scale-105"
                    >
                      <Camera className="w-5 h-5 mr-2" />
                      Tomar Foto
                    </Button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleCameraCapture}
                    className="hidden"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Imagen original */}
            <div className="relative group">
              <Badge className="absolute -top-3 left-4 z-10 bg-white/20 text-white border-white/20">
                Original
              </Badge>
              <Card className="bg-white/5 border-white/10 backdrop-blur-xl overflow-hidden">
                <CardContent className="p-4">
                  <img
                    src={originalImage}
                    alt="Original"
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Imagen generada o placeholder */}
            <div className="relative group">
              <Badge className="absolute -top-3 left-4 z-10 bg-gradient-to-r from-pink-500 to-violet-500 text-white border-0">
                Generada
              </Badge>
              <Card className="bg-white/5 border-white/10 backdrop-blur-xl overflow-hidden">
                <CardContent className="p-4">
                  {generatedImage ? (
                    <img
                      src={generatedImage}
                      alt="Generated"
                      className="w-full aspect-square object-cover rounded-lg"
                    />
                  ) : isProcessing ? (
                    <div className="w-full aspect-square rounded-lg bg-white/5 flex flex-col items-center justify-center gap-4">
                      <Loader2 className="w-16 h-16 text-purple-400 animate-spin" />
                      <p className="text-white/60 text-center px-4">{statusText}</p>
                      <Progress value={progress} className="w-48 h-2" />
                    </div>
                  ) : (
                    <div className="w-full aspect-square rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 flex flex-col items-center justify-center gap-4">
                      <Sparkles className="w-16 h-16 text-white/20" />
                      <p className="text-white/40 text-center px-4">
                        Selecciona un estilo y presiona &quot;Transformar&quot;
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8">
            <Card className="bg-red-500/10 border-red-500/30">
              <CardContent className="p-4 text-center">
                <p className="text-red-400">{error}</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Selector de estilos */}
        {originalImage && (
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-white mb-4 text-center">
              Elige tu estilo artístico
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {ART_STYLES.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  disabled={isProcessing}
                  className={cn(
                    "relative p-4 rounded-xl transition-all duration-300",
                    "border-2 backdrop-blur-xl",
                    "hover:scale-105 hover:shadow-lg",
                    "disabled:opacity-50 disabled:cursor-not-allowed",
                    selectedStyle === style.id
                      ? `bg-gradient-to-br ${style.color} border-transparent shadow-lg`
                      : "bg-white/5 border-white/10 hover:border-white/30"
                  )}
                >
                  {selectedStyle === style.id && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-white rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3 text-purple-600" />
                    </div>
                  )}
                  <div className="text-3xl mb-2">{style.emoji}</div>
                  <div className={cn(
                    "font-semibold text-sm",
                    selectedStyle === style.id ? "text-white" : "text-white/80"
                  )}>
                    {style.name}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Botones de acción */}
        {originalImage && (
          <div className="flex flex-wrap justify-center gap-4">
            {!generatedImage ? (
              <Button
                onClick={processImage}
                disabled={!selectedStyle || isProcessing}
                size="lg"
                className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white shadow-lg shadow-purple-500/30 transition-all hover:scale-105 disabled:hover:scale-100 px-8"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5 mr-2" />
                    Transformar
                  </>
                )}
              </Button>
            ) : (
              <>
                <Button
                  onClick={downloadImage}
                  size="lg"
                  className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white shadow-lg shadow-green-500/30 transition-all hover:scale-105"
                >
                  <Download className="w-5 h-5 mr-2" />
                  Descargar
                </Button>
                <Button
                  onClick={processImage}
                  size="lg"
                  variant="outline"
                  className="bg-white/5 border-white/20 text-white hover:bg-white/10 transition-all hover:scale-105"
                >
                  <RefreshCw className="w-5 h-5 mr-2" />
                  Regenerar
                </Button>
              </>
            )}
            <Button
              onClick={resetAll}
              size="lg"
              variant="ghost"
              className="text-white/60 hover:text-white hover:bg-white/10 transition-all"
            >
              Nueva Foto
            </Button>
          </div>
        )}

        {/* Instrucciones */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/40 text-sm">
            <span>💡</span>
            <span>Las imágenes se procesan de forma segura y no se almacenan</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="sticky bottom-0 mt-auto border-t border-white/10 bg-black/20 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4 text-center">
          <p className="text-white/40 text-sm">
            Hecho con ❤️ usando IA • ArtAI Studio
          </p>
        </div>
      </footer>
    </div>
  );
}
