import { chatCompletions } from "../utils/openaiClient.js";
import Donation from "../models/Donation.js";
import { expireFoodDonations } from "../utils/expireDonations.js";
import { haversineMeters, formatDistance, hasValidPoint } from "../utils/geo.js";

const CATEGORIES = ["food", "clothes", "books", "furniture", "electronics", "other"];
const STATUSES = ["available", "claimed", "collected", "expired"];
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseModelJson = (raw) => {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("The AI response must be a JSON object.");
    }
    return parsed;
  } catch {
    const error = new Error("The AI returned an unreadable response. Please try again.");
    error.statusCode = 502;
    throw error;
  }
};

const ANALYSIS_PROMPT = `You are EcoShare AI, helping donors list surplus items (food, clothes, books, furniture, electronics, or other reusable goods).

Look at the photo and return ONLY a JSON object with these keys:
- title: short listing title (3-80 characters)
- category: one of food, clothes, books, furniture, electronics, other
- itemType: more specific type (e.g. "cooked rice", "winter jackets")
- description: 1-3 sentences about condition, packaging, and useful pickup notes
- quantity: estimated amount as a short string (e.g. "12 meal boxes", "about 5 kg")
- expiryDate: YYYY-MM-DD if you can read a printed/packaged expiry or best-before date, otherwise null
- packagedFood: true if this looks like packaged/labelled food
- confidence: number from 0 to 1 for how sure you are
- notes: short warning if the image is unclear, the expiry is unreadable, or the item may not be suitable to donate

If the photo is not a donation item, still guess the closest category and set a low confidence.`;

const CHAT_PROMPT = `You convert an NGO's natural-language request into donation search filters.
Return ONLY a JSON object with:
- category: one of food, clothes, books, furniture, electronics, other, or null
- status: one of available, claimed, collected, expired (default available)
- radiusKm: number 1-100, or null if they did not mention distance
- urgency: "high" if they want urgent/expiring/soon/perishable food, otherwise "normal"
- keywords: short search string for title/description, or ""
- expiryWithinHours: number of hours if they mention a time window, else null

Never invent a category that was not implied. The backend will query MongoDB — you must not pretend to query a database.`;

export const analyzeImage = async (req, res, next) => {
  try {
    const mime = req.file.mimetype;
    const b64 = req.file.buffer.toString("base64");

    const completion = await chatCompletions({
      temperature: 0.2,
      messages: [
        { role: "system", content: ANALYSIS_PROMPT },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyse this donation photo and fill the listing fields. Read any expiry / best-before text if visible.",
            },
            {
              type: "image_url",
              image_url: { url: `data:${mime};base64,${b64}` },
            },
          ],
        },
      ],
    });

    const raw = completion.choices?.[0]?.message?.content || "{}";
    const parsed = parseModelJson(raw);

    const category = CATEGORIES.includes(parsed.category) ? parsed.category : "other";
    const confidence = Math.min(1, Math.max(0, Number(parsed.confidence) || 0));

    let expiryDate = null;
    if (parsed.expiryDate) {
      const d = new Date(parsed.expiryDate);
      if (!Number.isNaN(d.getTime())) {
        expiryDate = d.toISOString().slice(0, 10);
      }
    }

    return res.status(200).json({
      success: true,
      analysis: {
        title: String(parsed.title || "").slice(0, 120),
        category,
        itemType: String(parsed.itemType || "").slice(0, 100),
        description: String(parsed.description || "").slice(0, 1000),
        quantity: String(parsed.quantity || "").slice(0, 100),
        expiryDate,
        packagedFood: Boolean(parsed.packagedFood),
        confidence,
        notes: String(parsed.notes || ""),
        lowConfidence: confidence < 0.55,
      },
    });
  } catch (error) {
    if (error.status === 401 || error.status === 429) {
      error.statusCode = error.status;
      error.message =
        error.status === 429
          ? "OpenAI rate limit reached. Try again in a minute, or fill the form yourself."
          : "OpenAI rejected the API key. Check OPENAI_API_KEY in backend/.env.";
    }
    next(error);
  }
};

const sanitizeFilters = (parsed) => {
  const category = CATEGORIES.includes(parsed.category) ? parsed.category : null;
  const status = STATUSES.includes(parsed.status) ? parsed.status : "available";
  let radiusKm = parsed.radiusKm == null || parsed.radiusKm === "" ? null : Number(parsed.radiusKm);
  if (!Number.isFinite(radiusKm) || radiusKm <= 0) radiusKm = null;
  if (radiusKm) radiusKm = Math.min(100, radiusKm);

  let expiryWithinHours =
    parsed.expiryWithinHours == null ? null : Number(parsed.expiryWithinHours);
  if (!Number.isFinite(expiryWithinHours) || expiryWithinHours <= 0) {
    expiryWithinHours = null;
  }

  const urgency = parsed.urgency === "high" ? "high" : "normal";
  if (urgency === "high" && !expiryWithinHours) {
    expiryWithinHours = 24;
  }

  return {
    category,
    status,
    radiusKm,
    urgency,
    keywords: String(parsed.keywords || "").trim().slice(0, 80),
    expiryWithinHours,
  };
};

export const chatSearch = async (req, res, next) => {
  try {
    await expireFoodDonations();

    const { query, latitude, longitude } = req.body;

    const completion = await chatCompletions({
      temperature: 0,
      messages: [
        { role: "system", content: CHAT_PROMPT },
        { role: "user", content: query },
      ],
    });

    const raw = completion.choices?.[0]?.message?.content || "{}";
    const parsed = parseModelJson(raw);

    const filters = sanitizeFilters(parsed);
    const mongoFilter = { status: filters.status };

    if (filters.category) mongoFilter.category = filters.category;
    if (filters.keywords) {
      const safeKeywords = escapeRegex(filters.keywords);
      mongoFilter.$or = [
        { title: { $regex: safeKeywords, $options: "i" } },
        { description: { $regex: safeKeywords, $options: "i" } },
        { itemType: { $regex: safeKeywords, $options: "i" } },
      ];
    }
    if (filters.expiryWithinHours) {
      const until = new Date(Date.now() + filters.expiryWithinHours * 60 * 60 * 1000);
      mongoFilter.category = mongoFilter.category || "food";
      mongoFilter.expiryDate = { $ne: null, $lte: until };
    }

    const origin =
      Number.isFinite(latitude) && Number.isFinite(longitude)
        ? [longitude, latitude]
        : req.user.location?.coordinates;

    let donations;

    if (filters.radiusKm && hasValidPoint(origin)) {
      donations = await Donation.find({
        ...mongoFilter,
        location: {
          $near: {
            $geometry: { type: "Point", coordinates: origin },
            $maxDistance: filters.radiusKm * 1000,
          },
        },
      })
        .limit(30)
        .populate("donor", "name phone address organizationName");
    } else {
      donations = await Donation.find(mongoFilter)
        .sort({ createdAt: -1 })
        .limit(30)
        .populate("donor", "name phone address organizationName");
    }

    const withDistance = donations.map((doc) => {
      const json = doc.toObject();
      const meters = hasValidPoint(origin)
        ? haversineMeters(origin, json.location?.coordinates)
        : null;
      json.distanceMeters = meters;
      json.distanceText = formatDistance(meters);
      return json;
    });

    if (hasValidPoint(origin)) {
      withDistance.sort((a, b) => {
        if (a.distanceMeters == null) return 1;
        if (b.distanceMeters == null) return -1;
        return a.distanceMeters - b.distanceMeters;
      });
    }

    return res.status(200).json({
      success: true,
      query,
      filters,
      count: withDistance.length,
      donations: withDistance,
    });
  } catch (error) {
    if (error.status === 401 || error.status === 429) {
      error.statusCode = error.status;
      error.message =
        error.status === 429
          ? "OpenAI rate limit reached. Try a simpler search from the Browse page."
          : "OpenAI rejected the API key. Check OPENAI_API_KEY in backend/.env.";
    }
    next(error);
  }
};
