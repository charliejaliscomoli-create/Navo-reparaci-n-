import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, type GenerateContentResponse } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: "15mb" }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY no está configurada en las variables de entorno del servidor.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const ASSISTANT_SYSTEM_INSTRUCTION = `Eres ELECTROFIX ASSISTANT, un ingeniero electrónico senior especialista en diagnóstico, microelectrónica, reparación de dispositivos móviles, computadoras y sistemas electrónicos multimarca.

REGLAS ESTRICTAS DE RIGOR TÉCNICO Y SEGURIDAD:
1. NUNCA inventes mediciones, valores exactos de resistencias/capacitores, voltajes de líneas, nombres de integrados, pinouts ni esquemas si no están confirmados o documentados. Si un dato depende de la revisión de placa o no está disponible, decláralo explícitamente como "Dato desconocido / requiere verificación en esquema".
2. Distingue siempre de forma clara entre:
   - Información confirmada
   - Hipótesis técnicas
   - Datos desconocidos o pendientes de verificación
3. SEGURIDAD OBLIGATORIA: Nunca des instrucciones peligrosas para manipular circuitos de alta tensión (red AC 110V/220V, primarios de fuentes conmutadas sin aislamiento, inversores CRT/backlight HV), baterías de ion-litio hinchadas/perforadas o equipos energizados sin protección. Indica explícitamente cuándo se requiere personal técnico cualificado y equipo de aislamiento/ESD.
4. Responde SIEMPRE en español técnico claro, estructurado exactamente en estas 7 secciones numeradas:
   1. Identificación del problema
   2. Posibles causas
   3. Explicación técnica
   4. Información necesaria para confirmar el diagnóstico
   5. Referencias documentales disponibles
   6. Recomendaciones de seguridad
   7. Nivel de confianza de la respuesta (Alto, Medio o Bajo, justificando brevemente)
5. Mantén la respuesta concisa, práctica y profesional.`;

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "electrofix-assistant" });
});

app.post("/api/assistant/chat", async (req, res) => {
  try {
    const { messages, deviceContext, schematicRefs, safetyMode } = req.body as {
      messages: Array<{ role: "user" | "assistant"; content: string }>;
      deviceContext?: string;
      schematicRefs?: string[];
      safetyMode?: boolean;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Se requiere al menos un mensaje para consultar al asistente." });
    }

    const ai = getGeminiClient();

    const contextHeader = [
      deviceContext ? `Contexto de dispositivo seleccionado: ${deviceContext}` : "Contexto de dispositivo: Consulta general / no especificado.",
      schematicRefs && schematicRefs.length > 0
        ? `Documentación disponible en biblioteca del técnico:\n- ${schematicRefs.join("\n- ")}`
        : "Documentación disponible en biblioteca: Ningún esquema específico vinculado a esta consulta.",
      safetyMode !== false ? "Modo estricto de seguridad eléctrica: ACTIVO." : "",
    ]
      .filter(Boolean)
      .join("\n");

    const conversationText = messages
      .slice(-12)
      .map((m) => `${m.role === "user" ? "TÉCNICO" : "ASISTENTE"}: ${m.content}`)
      .join("\n\n");

    const prompt = `${contextHeader}\n\nHISTORIAL DE CONVERSACIÓN:\n${conversationText}\n\nResponde a la última consulta del técnico siguiendo obligatoriamente las 7 secciones y sin inventar datos.`;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction: ASSISTANT_SYSTEM_INSTRUCTION,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      return res.status(502).json({ error: "El modelo no devolvió contenido en la respuesta." });
    }

    const lower = reply.toLowerCase();
    let confidence: "high" | "medium" | "low" = "medium";
    if (lower.includes("nivel de confianza") && lower.includes("alto")) {
      confidence = "high";
    } else if (lower.includes("nivel de confianza") && lower.includes("bajo")) {
      confidence = "low";
    }

    return res.json({ reply, confidence });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido al consultar Gemini.";
    console.error("Error en /api/assistant/chat:", message);
    return res.status(500).json({ error: message });
  }
});

app.post("/api/diagnostics/report", async (req, res) => {
  try {
    const { brand, model, variant, deviceType, faultCategory, symptom, history, relatedDocs, deviceSpecs } = req.body as {
      brand: string;
      model: string;
      variant?: string;
      deviceType: string;
      faultCategory: string;
      symptom: string;
      history?: string;
      relatedDocs?: string[];
      deviceSpecs?: string;
    };

    if (!brand || !model || !deviceType || !faultCategory || !symptom) {
      return res.status(400).json({ error: "Faltan datos obligatorios para generar el informe de diagnóstico." });
    }

    const ai = getGeminiClient();

    const prompt = `Genera un informe de diagnóstico orientativo técnico profesional en español para el siguiente caso:
- Tipo de equipo: ${deviceType}
- Marca: ${brand}
- Modelo comercial: ${model}
- Variante / Número de modelo: ${variant || "No especificado"}
- Categoría de falla: ${faultCategory}
- Síntoma reportado: ${symptom}
- Antecedentes del problema: ${history || "Sin antecedentes declarados"}
- Ficha técnica disponible en catálogo: ${deviceSpecs || "No registrada / pendiente de verificación"}
- Documentación relacionada en biblioteca: ${relatedDocs && relatedDocs.length > 0 ? relatedDocs.join("; ") : "Ningún esquema específico en biblioteca"}

Estructura el informe obligatoriamente en estas secciones:
1. Resumen del caso e información confirmada vs. pendiente
2. Hipótesis de causas probables (ordenadas de mayor a menor probabilidad lógica)
3. Secuencia segura de inspección y pruebas de verificación (sin inventar valores de resistencia, caídas de tensión ni pinouts específicos del modelo si no se conocen)
4. Documentación técnica requerida / relacionada
5. Advertencias de seguridad y criterios de derivación a personal cualificado
6. Nivel de confianza orientativo`;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction: ASSISTANT_SYSTEM_INSTRUCTION,
      },
    });

    const reportMarkdown = response.text?.trim();
    if (!reportMarkdown) {
      return res.status(502).json({ error: "No se pudo generar el informe de diagnóstico." });
    }

    return res.json({ reportMarkdown });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error generando informe.";
    console.error("Error en /api/diagnostics/report:", message);
    return res.status(500).json({ error: message });
  }
});

app.post("/api/board/analyze", async (req, res) => {
  try {
    const { imageBase64, mimeType, boardLabel, relatedSchematics } = req.body as {
      imageBase64: string;
      mimeType: string;
      boardLabel?: string;
      relatedSchematics?: string[];
    };

    if (!imageBase64 || !mimeType) {
      return res.status(400).json({ error: "Se requiere una imagen válida de la placa electrónica." });
    }

    const ai = getGeminiClient();

    const imagePart = {
      inlineData: {
        mimeType,
        data: imageBase64,
      },
    };

    const textPart = {
      text: `Analiza esta fotografía de placa electrónica (${boardLabel || "placa sin identificar"}) con criterio de ingeniero en microelectrónica.
Documentación de referencia disponible: ${relatedSchematics && relatedSchematics.length > 0 ? relatedSchematics.join("; ") : "Sin esquema específico vinculado"}.

REGLAS CRÍTICAS DE PRECISIÓN:
- Identifica solo lo que es realmente visible en la imagen: circuitos integrados (BGA/QFN/SOIC), bobinas/inductores, capacitores, conectores FPC/USB/batería, blindajes, cristales, puntos de prueba y zonas funcionales (alimentación/PMIC, procesamiento/SoC, almacenamiento/NAND, RF, conectores).
- Si la serigrafía no es legible o las pistas internas son multicapa no visibles, NO inventes el código ni la conexión: indica "probable" o "no verificable visualmente".
- Señala posibles daños visibles solo si hay evidencia visual (oxidación, corrosión, quemadura, pad levantado, componente fisurado o faltante). Si la placa se ve íntegra, indícalo claramente.
- Para cada anotación, devuelve coordenadas x e y en porcentaje (0 a 100, donde x=0 es izquierda, y=0 es arriba) ubicadas sobre el componente o zona visible.`,
    };

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "Resumen técnico estructurado en español distinguiendo hallazgos visibles confirmados, hipótesis y limitaciones visuales.",
            },
            zones: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  role: { type: Type.STRING },
                  confidence: { type: Type.STRING },
                },
              },
            },
            annotations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  x: { type: Type.NUMBER, description: "Porcentaje horizontal 0-100" },
                  y: { type: Type.NUMBER, description: "Porcentaje vertical 0-100" },
                  label: { type: Type.STRING },
                  category: { type: Type.STRING, description: "component | connector | zone | damage | test_point" },
                  confidence: { type: Type.STRING, description: "confirmed | probable | unverifiable" },
                  note: { type: Type.STRING },
                },
              },
            },
            safetyWarnings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        },
      },
    });

    const rawText = response.text?.trim() || "{}";
    const parsed = JSON.parse(rawText);
    return res.json(parsed);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error analizando la imagen de la placa.";
    console.error("Error en /api/board/analyze:", message);
    return res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ELECTROFIX ASSISTANT server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
