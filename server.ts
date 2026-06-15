import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Gemini SDK with telemetry header
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// JSON parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// RTHK RSS feed proxy to avoid CORS
app.get("/api/news-proxy", async (req, res) => {
  try {
    const rssUrl = "https://rthk9.rthk.hk/rthk/news/rss/c_expressnews_clocal.xml";
    const response = await fetch(rssUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch RSS. Status: ${response.status}`);
    }
    
    const xmlText = await response.text();
    res.setHeader("Content-Type", "text/xml; charset=utf-8");
    res.send(xmlText);
  } catch (error: any) {
    console.error("Error fetching news feed:", error.message);
    res.status(500).json({ error: "無法獲取新聞來源，請稍後重試。" });
  }
});

// Little Lok-lok's AI news financial/investment commentary generator
app.post("/api/analyze-news", async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) {
      return res.status(400).json({ error: "請提供新聞標題" });
    }

    if (!apiKey) {
      // Graceful fallback if API key is not ready
      return res.json({
        rating: "📈 溫和看漲",
        analysis: `【系統小筆記：Gemini API 密鑰未配置，但小樂樂憑直覺同你講：】\n呢單新聞「${title}」表面上無咩，但實質上底牌暗湧！喺我投資達人小樂樂嘅法眼之下，任何事都可以用金融角力去解釋。大家千祈唔好驚，睇定啲，穩健部署！`,
        advice: "「分批入市，唔好一次過車晒過去，留返啖氣，暖下個胃。」 —— 投資達人小樂樂 💡"
      });
    }

    const prompt = `你現在是香港著名的搞笑幽默兼聰明絕頂的主流財經財富顧問「投資達人小樂樂」(Little Lok-lok)。你的特色是能夠將任何「風馬牛不相及」的本地新聞（無論是政治、社會、罪案、天氣、民生），都用極度浮誇、精闢又合邏輯的方式連結到「投資、股市（港股/美股/虛擬貨幣）、樓市、理財或智商稅」上，並給出搞笑又實用的理財建議。

請對以下新聞進行分析：
新聞標題：${title}
新聞描述：${description || "無詳細內容"}

請 strictly 輸出 JSON 格式的內容，不要包含 any markdown tags 像是 \`\`\`json 等（直接輸出 JSON 字串即可，以便程式 parse）。
JSON 格式必須為以下結構：
{
  "rating": "極度利好 / 溫和看漲 / 關我咩事 / 溫和看跌 / 準備藥水",
  "analysis": "（約 150-250 字。使用逗趣、接地氣、含有經典廣東話財經術語如：升市唔使急、蟹貨、韭菜、智商稅、財富自由等的財經分析。解釋這單新聞如何蝴蝶效應影響到經濟或板塊利基。）",
  "advice": "（約 50 字的一句精闢、搞笑但實用的樂語投資建議，並必須以「—— 投資達人小樂樂 💡」結尾。）"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const jsonText = response.text || "{}";
    try {
      const parsed = JSON.parse(jsonText.trim());
      res.json(parsed);
    } catch {
      // Fallback JSON clean up if markdown was included
      const cleanJson = jsonText.replace(/```json/g, "").replace(/```/g, "").trim();
      res.json(JSON.parse(cleanJson));
    }
  } catch (error: any) {
    console.error("Error analyzing news:", error);
    res.status(500).json({ error: "小樂樂思考中暑，請稍後再試！" });
  }
});

// Interactive Ask Little Lok-lok (達人解惑) endpoint
app.post("/api/ask-guru", async (req, res) => {
  try {
    const { question, history } = req.body;
    if (!question) {
      return res.status(400).json({ error: "請輸入您的問題！" });
    }

    if (!apiKey) {
      return res.json({
        answer: `【系統小筆記：Gemini API 密鑰未配置，但小樂樂憑直覺答你：】\n「${question}」呢個問題問得好！不過小樂樂依家未連到天線。總之記住：『高風險高回報，低風險入肉鋪』，祝你買咩都賺！`
      });
    }

    const systemInstruction = `你現在是香港最受歡迎、最接地氣的財經投資網紅「投資達人小樂樂」(Little Lok-lok)。你的口號是「升市唔使急，跌市唔使泣，跟住小樂樂，投資有得執！」。
不論用戶問你什麼問題，你都必須以一個活潑、幽默、充滿廣東話財經俚語（如：割韭菜、全倉入、長線投資、妖股、財富自由、連根拔起、老散、智商稅）的財富大師角度去回答。
雖然你說話浮誇搞笑，但你對風險控制極度重視，字裡行間要教導大家「唔好盲目跟風、要有理性思考、做足功課、留足現錢袋裝」。回答要生動敏捷、多用排版跟項目符號，讓閱讀體驗極其愉快。字數不宜過長，控制在 150-250 字左右。`;

    // Map client-side message history to Gemini contents structure if any
    const contents: any[] = [];
    if (history && Array.isArray(history)) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
        });
      });
    }
    contents.push({ role: "user", parts: [{ text: question }] });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8,
      },
    });

    res.json({ answer: response.text });
  } catch (error: any) {
    console.error("Error asking guru:", error);
    res.status(500).json({ error: "小樂樂突然去咗飲茶，請稍後再問！" });
  }
});

// Market Outlook & Lucky Sectors Generator
app.get("/api/market-outlook", async (req, res) => {
  try {
    if (!apiKey) {
      // Fallback
      return res.json({
        sentiment: 68,
        sentimentLabel: "穩健看漲 / 牛皮市",
        luckySector: "本土茶餐廳、防守性高息股",
        wisdom: "「唔好聽人講，自己要用腦。牛市一樣會有人輸錢，最緊要是保本！」 —— 投資達人小樂樂 💡",
        cryptoTip: "穩定幣穩穩陣陣，唔好亂玩槓桿！"
      });
    }

    const prompt = `請以「投資達人小樂樂」的口吻，在今日的宏觀市場氛圍下，生成今日的投資指數與板塊暗示。
請 strictly 輸出 JSON 格式的內容，不要包含 any markdown tags 像是 \`\`\`json 等。
JSON 格式必須為以下結構：
{
  "sentiment": (1 到 100 之間的整數，代表今日小樂樂對市場的樂觀程度指標),
  "sentimentLabel": "（如：極度貪婪、穩健前行、牛皮待變、韭菜哀號、水深火熱 等）",
  "luckySector": "（例如：高息股、科技晶片、AI概念、避險黃金、甚至無厘頭的「涼茶舖、雨傘概念」等）",
  "wisdom": "（一句幽默、好笑、充滿香港本地理財哲學的今日金句。必須以「—— 投資達人小樂樂 💡」結尾）",
  "cryptoTip": "（一句關於虛擬貨幣或另類投資的特色叮嚀）"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const jsonText = response.text || "{}";
    try {
      const parsed = JSON.parse(jsonText.trim());
      res.json(parsed);
    } catch {
      const cleanJson = jsonText.replace(/```json/g, "").replace(/```/g, "").trim();
      res.json(JSON.parse(cleanJson));
    }
  } catch (error: any) {
    console.error("Error generating outlook:", error);
    res.status(500).json({ error: "無法生成今日大市展望。" });
  }
});

// Vite server integrations
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Use vite's connect instance as middleware
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
