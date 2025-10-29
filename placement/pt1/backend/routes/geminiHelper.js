// const OpenAI = require("openai");
// const dotenv = require("dotenv");

// dotenv.config();

// const client = new OpenAI({
//   apiKey: process.env.GEMINI_API_KEY, // put your Google API key in .env
//   baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
// });

// async function extractPayloadFromPrompt(userPrompt) {
//   try {
//     const response = await client.chat.completions.create({
//       model: "gemini-2.5-flash-lite",
//       messages: [
//         {
//           role: "system",
//           content: `You are an intelligent assistant. 
// Your task is to read the user's prompt and return a JSON object 
// with the following fields: dateTime, latitude, and longitude. 
// If the user does not specify a value, infer or approximate it from context. 
// The output must be valid JSON in this exact format:
// {
//   "dateTime": "YYYY-MM-DD HH:MM:SS",
//   "latitude": "lat",
//   "longitude": "lon"
// }`,
//         },
//         { role: "user", content: userPrompt },
//       ],
//     });

//     let payloadText = response.choices[0].message.content.trim();

//     // Cleanup formatting issues
//     payloadText = payloadText.replace(/```/g, "").replace(/json/g, "").trim();

//     let payload;
//     try {
//       payload = JSON.parse(payloadText);
//     } catch (err) {
//       console.error("JSON parse failed, falling back:", err.message);
//       payload = {
//         dateTime: new Date().toISOString().slice(0, 19).replace("T", " "),
//         latitude: "0.0",
//         longitude: "0.0",
//       };
//     }

//     return {
//       month: new Date(payload.dateTime).toISOString().slice(5, 7),
//       latitude: payload.latitude,
//       longitude: payload.longitude,
//     };
//   } catch (err) {
//     console.error("AI call failed:", err.message);
//     return {
//       month: new Date().toISOString().slice(5, 7),
//       latitude: "0.0",
//       longitude: "0.0",
//     };
//   }
// }

// module.exports = { extractPayloadFromPrompt };



const OpenAI = require("openai");
const dotenv = require("dotenv");

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY, // Google API key
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

/**
 * Uses AI to classify an expense reason into a category.
 * Always returns a JSON object in the format:
 * {
 *   "category": "SomeCategory"
 * }
 */
async function extractCategoryFromReason(expenseReason) {
  try {
    const normalized = String(expenseReason || "").trim().toLowerCase();

    // Quick heuristic before AI to reduce latency and cost
    const keywordMap = [
      { keys: ["biryani", "pizza", "food", "lunch", "dinner", "grocer", "snack", "restaurant"], cat: "Food" },
      { keys: ["uber", "ride", "bus", "train", "flight", "petrol", "fuel", "travel"], cat: "Travel" },
      { keys: ["pen", "notebook", "stationery", "paper", "ink"], cat: "Stationery" },
      { keys: ["electric", "water", "wifi", "bill", "rent", "recharge", "utility"], cat: "Bills" },
      { keys: ["shirt", "pant", "dress", "shoe", "shop", "mall", "amazon", "flipkart"], cat: "Shopping" },
      { keys: ["movie", "netflix", "prime", "game", "entertain"], cat: "Entertainment" },
    ];

    for (const row of keywordMap) {
      if (row.keys.some((k) => normalized.includes(k))) {
        return { category: row.cat };
      }
    }

    const response = await client.chat.completions.create({
      model: "gemini-2.5-flash-lite",
      messages: [
        {
          role: "system",
          content: `You are an expense categorization assistant.
Your task is to read the user's expense reason and return a JSON object 
with the following field only:
{
  "category": "CategoryName"
}
Category must be one of: Food, Travel, Stationery, Bills, Shopping, Entertainment, Other.
Do not add extra text, just valid JSON.`,
        },
        { role: "user", content: expenseReason },
      ],
    });

    let payloadText = response.choices[0].message.content.trim();

    // Cleanup
    payloadText = payloadText.replace(/```/g, "").replace(/json/g, "").trim();

    let payload;
    try {
      payload = JSON.parse(payloadText);
    } catch (err) {
      console.error("JSON parse failed, fallback used:", err.message);
      payload = { category: "Other" };
    }

    // Normalize and clamp to allowed set
    const allowed = ["Food", "Travel", "Stationery", "Bills", "Shopping", "Entertainment", "Other"];
    let cat = String(payload.category || "Other").trim();
    const mapping = {
      food: "Food",
      groceries: "Food",
      travel: "Travel",
      transport: "Travel",
      stationery: "Stationery",
      office: "Stationery",
      bills: "Bills",
      utilities: "Bills",
      shopping: "Shopping",
      clothes: "Shopping",
      entertainment: "Entertainment",
      movies: "Entertainment",
    };
    const key = cat.toLowerCase();
    if (mapping[key]) cat = mapping[key];
    if (!allowed.includes(cat)) cat = "Other";

    return { category: cat };
  } catch (err) {
    console.error("AI call failed:", err.message);
    return { category: "Other" };
  }
}

module.exports = { extractCategoryFromReason };
