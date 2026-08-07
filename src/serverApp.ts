import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

export const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Ensure public/images directory exists for persistent public image storage
const IMAGES_DIR = path.join(process.cwd(), "public", "images");
try {
  if (!fs.existsSync(IMAGES_DIR)) {
    fs.mkdirSync(IMAGES_DIR, { recursive: true });
  }
} catch (e) {
  console.error("Warning: Could not create IMAGES_DIR", e);
}

const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");
try {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
} catch (e) {
  console.error("Warning: Could not create UPLOADS_DIR", e);
}

// Serve images statically
app.use("/images", express.static(IMAGES_DIR));
app.use("/uploads", express.static(UPLOADS_DIR));

// Shared Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// In-memory simple storage for contacts & inquiries (persisted to JSON files for durability)
interface Inquiry {
  id: string;
  chaleId: string;
  chaleName: string;
  checkIn: string;
  checkOut: string;
  guests: { adults: number; kids: number };
  addons: string[];
  totalPrice: number;
  guestName: string;
  guestPhone: string;
  createdAt: string;
}

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

const INQUIRIES_FILE = path.join(process.cwd(), "inquiries.json");
const CONTACTS_FILE = path.join(process.cwd(), "contacts.json");

function loadData<T>(filePath: string): T[] {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(data);
    }
  } catch (e) {
    console.error("Error loading file " + filePath, e);
  }
  return [];
}

function saveData<T>(filePath: string, data: T[]) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error("Error saving file " + filePath, e);
  }
}

// API Routes
app.post("/api/inquiries", (req, res) => {
  const { chaleId, chaleName, checkIn, checkOut, guests, addons, totalPrice, guestName, guestPhone } = req.body;
  if (!chaleId || !checkIn || !checkOut || !guestName) {
    return res.status(400).json({ error: "Parâmetros obrigatórios ausentes." });
  }

  const inquiries = loadData<Inquiry>(INQUIRIES_FILE);
  const newInquiry: Inquiry = {
    id: Math.random().toString(36).substring(2, 11),
    chaleId,
    chaleName,
    checkIn,
    checkOut,
    guests: guests || { adults: 2, kids: 0 },
    addons: addons || [],
    totalPrice: totalPrice || 0,
    guestName,
    guestPhone: guestPhone || "",
    createdAt: new Date().toISOString(),
  };

  inquiries.push(newInquiry);
  saveData(INQUIRIES_FILE, inquiries);
  res.status(201).json({ success: true, inquiry: newInquiry });
});

app.post("/api/contacts", (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: "Nome, e-mail e mensagem são obrigatórios." });
  }

  const contacts = loadData<ContactMessage>(CONTACTS_FILE);
  const newContact: ContactMessage = {
    id: Math.random().toString(36).substring(2, 11),
    name,
    email,
    phone: phone || "",
    subject: subject || "Contato Geral",
    message,
    createdAt: new Date().toISOString(),
  };

  contacts.push(newContact);
  saveData(CONTACTS_FILE, contacts);
  res.status(201).json({ success: true, message: newContact });
});

// Calendar Management Endpoints
const CALENDAR_FILE = path.join(process.cwd(), "site_calendar.json");

const DEFAULT_CALENDAR_DATA = {
  dayData: {
    master: { "2026-08-01": { status: "blocked" } },
    forest: { "2026-08-01": { status: "blocked" } },
  },
  settings: {
    master: { propertyName: "Chalé 1", whatsappNumber: "5567991330660", defaultPrice: 630 },
    forest: { propertyName: "Chalé 2", whatsappNumber: "5567991330660", defaultPrice: 680 },
  },
};

app.get("/api/calendar", (req, res) => {
  try {
    if (!fs.existsSync(CALENDAR_FILE)) {
      fs.writeFileSync(CALENDAR_FILE, JSON.stringify(DEFAULT_CALENDAR_DATA, null, 2), "utf-8");
      return res.json(DEFAULT_CALENDAR_DATA);
    }
    const raw = fs.readFileSync(CALENDAR_FILE, "utf-8");
    const data = JSON.parse(raw);
    return res.json(data);
  } catch (error) {
    console.error("Error reading calendar file:", error);
    return res.json(DEFAULT_CALENDAR_DATA);
  }
});

app.post("/api/calendar", (req, res) => {
  try {
    let currentCalendar: any = DEFAULT_CALENDAR_DATA;
    if (fs.existsSync(CALENDAR_FILE)) {
      try {
        currentCalendar = JSON.parse(fs.readFileSync(CALENDAR_FILE, "utf-8"));
      } catch (e) {
        console.error("Error parsing existing site_calendar.json:", e);
      }
    }

    if (!currentCalendar.dayData) currentCalendar.dayData = {};
    if (!currentCalendar.settings) currentCalendar.settings = {};

    const { chaleId, dayData, settings } = req.body;

    if (chaleId) {
      if (dayData !== undefined) {
        currentCalendar.dayData[chaleId] = dayData;
      }
      if (settings !== undefined) {
        currentCalendar.settings[chaleId] = settings;
      }
    } else {
      if (dayData && typeof dayData === "object") {
        currentCalendar.dayData = { ...currentCalendar.dayData, ...dayData };
      }
      if (settings && typeof settings === "object") {
        currentCalendar.settings = { ...currentCalendar.settings, ...settings };
      }
    }

    fs.writeFileSync(CALENDAR_FILE, JSON.stringify(currentCalendar, null, 2), "utf-8");
    return res.status(200).json({ success: true, calendar: currentCalendar });
  } catch (error: any) {
    console.error("Error saving calendar data:", error);
    return res.status(500).json({ error: "Falha ao salvar dados do calendário: " + (error.message || error) });
  }
});

// Site Images Configuration Management Endpoints
const SITE_IMAGES_FILE = path.join(process.cwd(), "site_images.json");

interface SiteImagesData {
  logo?: string | null;
  hero?: string;
  experiences?: Record<string, string>;
  chales?: Record<string, string[]>;
}

const DEFAULT_SITE_IMAGES: SiteImagesData = {
  logo: null,
  hero: "/images/baruchy_hero_1784462699788.jpg",
  experiences: {},
  chales: {},
};

function processAndSaveBase64Image(imageStr: string | null | undefined, category = "general"): string | null {
  if (!imageStr || typeof imageStr !== "string") return imageStr || null;
  
  // If already a public path or remote URL, leave as is
  if (!imageStr.startsWith("data:image") && !imageStr.includes(";base64,")) {
    return imageStr;
  }

  try {
    const matches = imageStr.match(/^data:(image\/[a-zA-Z+-]+);base64,(.+)$/);
    let ext = "jpg";
    let base64Data = imageStr;

    if (matches && matches.length === 3) {
      const mime = matches[1];
      base64Data = matches[2];
      if (mime.includes("png")) ext = "png";
      else if (mime.includes("webp")) ext = "webp";
      else if (mime.includes("svg")) ext = "svg";
      else ext = "jpg";
    } else if (imageStr.includes(";base64,")) {
      base64Data = imageStr.split(";base64,").pop() || "";
    }

    const buffer = Buffer.from(base64Data, "base64");
    const cleanCategory = category.replace(/[^a-zA-Z0-9_-]/g, "_");
    const filename = `baruchy_${cleanCategory}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${ext}`;
    const filePath = path.join(IMAGES_DIR, filename);

    fs.writeFileSync(filePath, buffer);
    console.log(`[serverApp] Saved base64 image to public/images/${filename}`);
    return `/images/${filename}`;
  } catch (err) {
    console.error("Error converting base64 image:", err);
    return imageStr;
  }
}

app.get("/api/site-images", (req, res) => {
  try {
    if (!fs.existsSync(SITE_IMAGES_FILE)) {
      fs.writeFileSync(SITE_IMAGES_FILE, JSON.stringify(DEFAULT_SITE_IMAGES, null, 2), "utf-8");
      return res.json(DEFAULT_SITE_IMAGES);
    }
    const raw = fs.readFileSync(SITE_IMAGES_FILE, "utf-8");
    const data = JSON.parse(raw);
    return res.json(data);
  } catch (error) {
    console.error("Error reading site_images.json:", error);
    return res.json(DEFAULT_SITE_IMAGES);
  }
});

app.post("/api/site-images", (req, res) => {
  try {
    let currentData: SiteImagesData = { ...DEFAULT_SITE_IMAGES };
    if (fs.existsSync(SITE_IMAGES_FILE)) {
      try {
        currentData = JSON.parse(fs.readFileSync(SITE_IMAGES_FILE, "utf-8"));
      } catch (e) {
        console.error("Error parsing site_images.json:", e);
      }
    }

    const { logo, hero, experiences, chales } = req.body;

    if (logo !== undefined) {
      currentData.logo = logo ? processAndSaveBase64Image(logo, "logo") : null;
    }
    if (hero !== undefined && typeof hero === "string") {
      currentData.hero = processAndSaveBase64Image(hero, "hero") || currentData.hero;
    }
    if (experiences && typeof experiences === "object") {
      const processedExp: Record<string, string> = {};
      for (const [expId, imgVal] of Object.entries(experiences)) {
        if (typeof imgVal === "string") {
          processedExp[expId] = processAndSaveBase64Image(imgVal, `experience_${expId}`) || imgVal;
        }
      }
      currentData.experiences = { ...currentData.experiences, ...processedExp };
    }
    if (chales && typeof chales === "object") {
      const processedChales: Record<string, string[]> = {};
      for (const [chaleId, imgArr] of Object.entries(chales)) {
        if (Array.isArray(imgArr)) {
          processedChales[chaleId] = imgArr.map((img, idx) =>
            typeof img === "string" ? (processAndSaveBase64Image(img, `chale_${chaleId}_${idx}`) || img) : img
          );
        }
      }
      currentData.chales = { ...currentData.chales, ...processedChales };
    }

    fs.writeFileSync(SITE_IMAGES_FILE, JSON.stringify(currentData, null, 2), "utf-8");
    return res.status(200).json({ success: true, siteImages: currentData });
  } catch (error: any) {
    console.error("Error saving site images data:", error);
    return res.status(500).json({ error: "Falha ao salvar imagens do site: " + (error.message || error) });
  }
});

// Image Upload Endpoint - Converts Base64/Files to Public File URLs stored on Server/Cloud
const UPLOADS_META_FILE = path.join(process.cwd(), "site_uploads.json");

interface UploadRecord {
  id: string;
  category: string;
  url: string;
  filename: string;
  createdAt: string;
}

app.post("/api/upload", (req, res) => {
  try {
    const { image, category = "general" } = req.body;
    if (!image || typeof image !== "string") {
      return res.status(400).json({ error: "String Base64 da imagem não fornecida." });
    }

    // If already a public URL
    if (image.startsWith("http://") || image.startsWith("https://") || (image.startsWith("/") && !image.startsWith("data:"))) {
      return res.json({ success: true, url: image });
    }

    // Extract mime type & base64 buffer
    const matches = image.match(/^data:(image\/[a-zA-Z+-]+);base64,(.+)$/);
    let ext = "jpg";
    let base64Data = image;

    if (matches && matches.length === 3) {
      const mime = matches[1];
      base64Data = matches[2];
      if (mime.includes("png")) ext = "png";
      else if (mime.includes("webp")) ext = "webp";
      else if (mime.includes("svg")) ext = "svg";
      else ext = "jpg";
    } else if (image.includes(";base64,")) {
      base64Data = image.split(";base64,").pop() || "";
    }

    const buffer = Buffer.from(base64Data, "base64");
    const filename = `baruchy_${category}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${ext}`;
    const filePath = path.join(IMAGES_DIR, filename);

    fs.writeFileSync(filePath, buffer);
    const publicUrl = `/images/${filename}`;

    // Persist metadata
    const uploads = loadData<UploadRecord>(UPLOADS_META_FILE);
    const record: UploadRecord = {
      id: Math.random().toString(36).substring(2, 11),
      category,
      url: publicUrl,
      filename,
      createdAt: new Date().toISOString(),
    };
    uploads.push(record);
    saveData(UPLOADS_META_FILE, uploads);

    res.status(201).json({
      success: true,
      url: publicUrl,
      filename,
      id: record.id,
    });
  } catch (error: any) {
    console.error("Error saving uploaded image:", error);
    res.status(500).json({ error: "Falha ao processar e salvar a imagem: " + (error.message || error) });
  }
});

// AI Concierge Chat Endpoint
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body; // Array of { role: 'user' | 'assistant', content: string }
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Lista de mensagens inválida ou ausente." });
  }

  if (!ai) {
    return res.status(503).json({
      error: "O serviço de Inteligência Artificial do Baruchy Concierge não está disponível no momento (Chave de API ausente). Por favor, configure GEMINI_API_KEY no painel de Secrets.",
    });
  }

  try {
    const formattedContents = messages.map((msg: { role: string; content: string }) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction: `Você é o Baruchy Concierge, o assistente virtual de luxo dos 'Baruchy Chalés' (localizados no Distrito de Camisão, em Aquidauana - MS, Brasil - cercados por imponentes paredões de arenito, bela vegetação do cerrado e o Morro do Paxixi).
Seu tom de voz deve ser extremamente acolhedor, refinado, prestativo e sofisticado, combinando com uma experiência de hotelaria de luxo (cinco estrelas).
Responda sempre em português de forma clara e elegante, estruturando as respostas com marcadores se necessário. Use emojis de forma moderada e sofisticada para destacar pontos importantes.

Informações importantes sobre o Baruchy Chalés que você deve usar para responder às perguntas:
1. Nossas Cabanas/Chalés:
   - Chalé 1: Nosso chalé principal em formato A-frame (como no nosso logotipo). Possui tamanho de 25 m² de área interna e 40 m² de área externa. Equipado com banheira de hidromassagem dupla no deck, lareira a lenha tradicional com lenha inclusa, cama queen size com enxoval de algodão egípcio 600 fios, Smart TV com canais de streaming e alta definição, cozinha completa, roupa de cama e banho inclusa, móveis externos e ar-condicionado quente/frio. Valor: R$ 700 por diária.
   - Chalé 2: Nosso segundo chalé em formato A-frame (como no nosso logotipo). Exclusividade e espaço único com uma pedra natural, preparado para que você desacelere, contemplate e aproveite o melhor da natureza. Possui tamanho de 25 m² de área interna e mais área externa (80 m² de área externa). Equipado com colchão sobre uma pedra natural, banheira de hidromassagem dupla no deck, lareira a lenha tradicional com lenha inclusa, Smart TV com canais de streaming e alta definição, cozinha completa, roupa de cama e banho inclusa, móveis externos e ar-condicionado quente/frio. Valor: R$ 700 por diária.

2. Experiências Inclusas na Estadia:
   - Cesta de boas-vindas com vinho fino e tábua de queijos e frios artesanais.
   - Trilha privativa autoguiada pela propriedade com vistas deslumbrantes para os paredões de arenito e morros de Camisão.
   - Marshmallows para assar na fogueira de chão externa.
   - Wi-Fi de alta velocidade via fibra óptica (Starlink) para quem precisa de conectividade.

3. Adicionais de Luxo (Podem ser contratados à parte):
   - Cesta Premium de Café da Manhã (servido na cabana com waffles frescos, pães artesanais, queijos finos locais, sucos naturais e café gourmet): R$ 150 por dia por casal.
   - Decoração Romântica Premium (pétalas de rosa vermelhas, velas perfumadas, balões de hélio elegantes, espumante nacional premiado no gelo e buquê de flores): R$ 380.
   - Piquenique ao Pôr do Sol (cesta montada no Mirante Baruchy com espumante, frutas frescas, queijos e frios selecionados): R$ 250.
   - Massagem Relaxante na Cabana (terapeuta profissional realiza massagem de 1 hora ao som da natureza): R$ 220 por pessoa.

4. Informações Práticas:
   - Check-in: a partir das 15h. Check-out: até às 11h.
   - Pets: Somos 100% pet friendly! Aceitamos cães de pequeno e médio porte com taxa única de R$ 100 por pet para higienização extra. Disponibilizamos caminha e potinhos.
   - Localização: Distrito de Camisão, Aquidauana, Mato Grosso do Sul, Brasil. O endereço exato é enviado após a confirmação da reserva. Fica a cerca de 15 minutos do centro de Aquidauana, com acesso totalmente pavimentado por asfalto na rodovia MS-450 (Estrada Parque de Piraputanga), super tranquilo para qualquer veículo de passeio (não precisa de tração 4x4).
   - O que levar: Sugerimos levar calçados confortáveis para trilha ou caminhada, roupas leves para o dia (que costuma ser agradável e ensolarado) e um casaco leve para as noites em Camisão, que podem apresentar brisas frescas muito gostosas. Não se esqueça de protetor solar e repelente para passeios ao ar livre.
   - Alimentação: Os chalés possuem cozinha completa, permitindo que os hóspedes preparem suas próprias refeições. Há mercados gourmet excelentes no centro de Aquidauana (15 min).

Seja educado e encoraje o hóspede a fazer uma simulação de reserva diretamente no nosso simulador de reservas integrado na página e depois clicar no botão de finalizar para nos chamar no WhatsApp!`,
      },
    });

    res.json({ content: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Erro ao consultar o Baruchy Concierge: " + (error.message || error) });
  }
});
