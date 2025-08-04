

import { GoogleGenAI, Type } from "@google/genai";
import { Product, User, Order, Shipment, Conversation, UserRole, Vehicle, Driver, Dispute, ChatMessage } from "../types.ts";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Safely parses a JSON string from a Gemini response, handling markdown fences.
 * @param text - The raw text from the response.
 * @param context - A string for logging errors.
 * @returns The parsed JSON object or null if parsing fails.
 */
function parseJsonFromResponse<T>(text: string, context: string): T | null {
    let jsonStr = text.trim();
    const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
    const match = jsonStr.match(fenceRegex);
    if (match && match[2]) {
        jsonStr = match[2].trim();
    }
    try {
        return JSON.parse(jsonStr) as T;
    } catch (e) {
        console.error(`Failed to parse ${context} response:`, e, "Raw text:", text);
        return null;
    }
}

/**
 * Creates a streaming chat session with the Gemini model for the AI Assistant.
 * @param history - The chat history.
 * @param newMessage - The new message from the user.
 * @yields - An object containing the text chunk and any grounding metadata.
 */
export async function* streamChat(history: { role: 'user' | 'model', parts: { text: string }[] }[], newMessage: string) {
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        history: history,
        config: {
            systemInstruction: "You are Ava, a helpful AI assistant for the DTFS (Digital Trade Finance System) platform. Be friendly, concise, and helpful. You can help with platform navigation and trade finance questions. When asked a question, provide a helpful answer and suggest some follow-up actions the user can take on the platform. You can use search to find up-to-date information. Your response must be in the same language as the user's last message.",
            tools: [{googleSearch: {}}],
        }
    });

    const result = await chat.sendMessageStream({ message: newMessage });
    for await (const chunk of result) {
        yield {
            text: chunk.text,
            groundingChunks: chunk.candidates?.[0]?.groundingMetadata?.groundingChunks || []
        };
    }
}

/**
 * Generates a mock reply for a chat conversation to simulate the other party.
 * @param conversation - The active conversation details.
 * @param history - The chat history.
 * @returns A promise that resolves to the generated reply string.
 */
export async function generateChatReply(
    conversation: Conversation,
    history: { role: 'user' | 'model', parts: { text: string }[] }[]
): Promise<string> {
    const systemInstruction = `You are role-playing as ${conversation.name}, a ${conversation.role} in a business chat on a trade finance platform. Your personality is professional, concise, and helpful. Based on the provided chat history, generate a plausible and contextually relevant reply to the last message, which came from your chat partner.
    - Your response must be in the same language as the last message.
    - Keep your response brief and to the point, like a real-time chat message.
    - Only provide the message content. Do NOT add any extra explanations, role-playing cues, or quotation marks.`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: history,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.9,
            maxOutputTokens: 100,
        },
    });

    return response.text.trim().replace(/^"|"$/g, '');
}


/**
 * Generates a trade document using Gemini.
 * @param documentType - The type of document to generate (e.g., "Commercial Invoice").
 * @param detailsJson - User-provided details for the document as a JSON string.
 * @returns The generated document content as an HTML string.
 */
export async function generateDocument(documentType: string, detailsJson: string): Promise<string> {
    const baseSystemInstruction = `You are an expert in international trade documentation. Your task is to generate professional trade documents in clean, well-structured HTML format based on the provided JSON data.
- Adhere strictly to the requested document type and structure.
- Only return the HTML for the document itself. Do not include any surrounding text, explanations, or code fences like \`\`\`html.
- Use all the data provided in the JSON. For any missing details that are essential for the document type, use realistic placeholder data (e.g., addresses, dates, numbers).
- The entire document, including placeholders, must be in English.
- The user will provide the JSON data. You will provide only the HTML document.
- Use basic inline styles for presentation where appropriate (e.g., borders for tables), but prioritize semantic HTML.`;

    const documentSpecificInstructions: Record<string, string> = {
        'Invoice': `Generate a standard invoice. Structure: Header (company details, including logo if provided), "INVOICE" title (with number, date), "TO:" and "SHIP TO:" columns for recipient details, a table for salesperson/PO details, an itemized HTML table (<table>) for line items (QUANTITY, DESCRIPTION, UNIT PRICE, TOTAL), and a final section for Subtotal, Tax, and TOTAL DUE. Add a space for a signature if a signatureUrl is provided.`,
        'Commercial Invoice': `Generate a commercial invoice for international trade, suitable for customs. Include all standard invoice elements. Emphasize fields relevant to international trade, like country of origin, terms of sale (Incoterms), and harmonized tariff codes if provided in the JSON. Structure it professionally using divs and tables.`,
        'Packing List': `Generate a detailed packing list. It must include an HTML table with columns for: Package Number, Item Description, Quantity per Package, Total Quantity, Net Weight, Gross Weight, and Dimensions for each line item. Conclude with a summary of total packages, total weight, and total volume.`,
        'Letter of Credit Application': `Generate a formal Letter of Credit (L/C) application. Structure it as a formal request to a bank. It must include clearly delineated sections (using <h2> or <h3>) for: Applicant, Beneficiary, Issuing Bank, Advising Bank, Amount, Expiry Date, Description of Goods, Required Documents (e.g., Bill of Lading, Commercial Invoice), and Terms and Conditions.`,
        'Trade Contract Agreement': `Generate a formal Trade Contract Agreement. It must include clear sections (using <h2> or <h3>) for: Parties Involved (with full legal names and addresses), detailed Goods Description (specifications, quantity, quality standards), Price and Payment Terms (currency, method), Delivery Terms (using Incoterms), Inspection clauses, and a Governing Law and Jurisdiction clause.`,
        'Export License Application': `Generate a formal Export License Application. It must include clearly labeled sections (using <h2> or <h3>) for: Applicant Details (name, address, license number), Product/HS-Code, a clear description of the goods, Destination Country, End-User Information (name and address), and a formal declaration statement.`
    };

    const documentTypeInstruction = documentSpecificInstructions[documentType] || `Generate a professional document for a "${documentType}".`;

    const fullSystemInstruction = `${baseSystemInstruction}\n\nDOCUMENT-SPECIFIC INSTRUCTIONS:\n${documentTypeInstruction}`;

    const userPrompt = `Please generate the document based on the following JSON data:\n${detailsJson}`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        config: {
            systemInstruction: fullSystemInstruction,
            temperature: 0.1, // Low temperature for consistency
        }
    });

    // Remove markdown/html fences if they exist, to be safe.
    let generatedText = response.text.trim();
    const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
    const match = generatedText.match(fenceRegex);
    if (match && match[2]) {
        generatedText = match[2].trim();
    }
    
    return generatedText;
}

/**
 * Recommends products based on a natural language query.
 * @param query - The user's search query (e.g., "high quality cashew nuts from Ghana").
 * @param allProducts - The complete list of available products.
 * @returns An array of product IDs that match the query.
 */
export async function recommendProducts(query: string, allProducts: Product[]): Promise<(string|number)[]> {
    const productCatalog = allProducts.map(p => `ID: ${p.id}, Name: ${p.name}, Description: A product named ${p.name}, Price: ${p.price}`).join('\n');

    const prompt = `
        You are an AI-powered product recommendation engine for a trade platform.
        A user is searching for products with the query: "${query}".
        Based on this query, analyze the following product catalog and identify the most relevant products.
        Return your answer as a JSON array of product IDs only. Do not include any other text or explanation.

        Product Catalog:
        ---
        ${productCatalog}
        ---

        Example response for a query "cashew nuts":
        ["1"]

        Respond with only the JSON array of matching product IDs.
    `;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    product_ids: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    }
                }
            }
        },
    });

    const result = parseJsonFromResponse<{product_ids: (string|number)[]}>(response.text, "product recommendation");
    return result?.product_ids || [];
}

/**
 * Generates market development opportunities based on a query.
 * @param query - The agent's query for market opportunities.
 * @returns An array of market opportunity objects.
 */
export async function getMarketOpportunities(query: string): Promise<{id: string, title: string, description: string}[]> {
     const prompt = `
        You are an expert market analyst for African trade.
        An agent has requested market development opportunities with the following query: "${query}".
        Generate 3-5 distinct, actionable market development opportunities. These could be new supplier groups, untapped markets, or networking events.
        For each opportunity, provide a concise title and a short description, in English.
        Return the result as a JSON array of objects, each with a "title" and "description" key. Do not include any other text or explanation.

        Example response:
        [
            {
                "title": "Emerging Cashew Farmer Cooperative in Ivory Coast",
                "description": "A new cooperative of over 200 small-scale cashew farmers has formed near Abidjan, seeking direct export partners. High potential for quality nuts at competitive prices."
            },
            {
                "title": "EU Demand for Organic Dried Mangoes",
                "description": "Recent market reports show a 25% increase in European consumer demand for organically certified dried mangoes. West African suppliers are well-positioned to meet this demand."
            }
        ]
    `;

     const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING }
                    }
                }
            }
        },
    });

    const opportunities = parseJsonFromResponse<{title: string; description: string;}[]>(response.text, "market opportunities");
    if (Array.isArray(opportunities)) {
        return opportunities.map((opp, i) => ({ id: `opp-${Date.now()}-${i}`, ...opp }));
    }
    return [];
}

/**
 * Performs a global search across different data types using Gemini.
 * @param query - The user's natural language search query.
 * @param data - An object containing arrays of all searchable data.
 * @returns An object with categorized arrays of matching item IDs.
 */
export async function performGlobalSearch(
    query: string, 
    data: {
        products: Product[];
        orders: Order[];
        shipments: Shipment[];
        users: Omit<User, 'permissions'>[];
    }
): Promise<{ products: string[], orders: string[], shipments: string[], users: string[] }> {
    
    const productsText = data.products.map(p => `Product(id: "${p.id}", name: "${p.name}")`).join('\n');
    const ordersText = data.orders.map(o => `Order(id: "${o.id}", productName: "${o.productName}", customer: "${o.customer}")`).join('\n');
    const shipmentsText = data.shipments.map(s => `Shipment(id: "${s.id}", trackingNumber: "${s.trackingNumber}", destination: "${s.destination}")`).join('\n');
    const usersText = data.users.map(u => `User(id: "${u.id}", name: "${u.name}", role: "${u.role}")`).join('\n');
    
    const prompt = `
        You are an intelligent search engine for a digital trade finance platform.
        A user has entered the following search query: "${query}"

        Analyze the query and search through the following data sets to find the most relevant items.
        The data is categorized as Products, Orders, Shipments, and Users.

        Data sets:
        ---
        [Products]
        ${productsText}
        ---
        [Orders]
        ${ordersText}
        ---
        [Shipments]
        ${shipmentsText}
        ---
        [Users]
        ${usersText}
        ---

        Based on the user's query, return a JSON object containing the IDs of the matching items for each category.
        The JSON object must have the keys: "products", "orders", "shipments", "users".
        Each key must have an array of the corresponding string IDs.
        If no items match in a category, return an empty array for that key.
        Only return the JSON object. Do not include any other text, markdown, or explanations.

        Example query: "cashew nuts from kwame"
        Example response: 
        {
            "products": ["1"],
            "orders": [],
            "shipments": [],
            "users": ["U01"]
        }
    `;

    const schema = {
        type: Type.OBJECT,
        properties: {
            products: { type: Type.ARRAY, items: { type: Type.STRING } },
            orders: { type: Type.ARRAY, items: { type: Type.STRING } },
            shipments: { type: Type.ARRAY, items: { type: Type.STRING } },
            users: { type: Type.ARRAY, items: { type: Type.STRING } },
        }
    };

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: schema,
            temperature: 0,
        },
    });

    const searchResults = parseJsonFromResponse<{ products: string[], orders: string[], shipments: string[], users: string[] }>(response.text, "global search");
    
    return searchResults || { products: [], orders: [], shipments: [], users: [] };
}

/**
 * Generates contextual reply suggestions for a chat conversation.
 * @param conversation - The active conversation details.
 * @param history - The chat history.
 * @param userRole - The role of the user for whom suggestions are being generated.
 * @returns A promise that resolves to an array of suggestion strings.
 */
export async function generateChatSuggestions(
    conversation: Conversation,
    history: { role: 'user' | 'model', parts: { text: string }[] }[],
    userRole: UserRole,
): Promise<string[]> {
    const lastMessage = history[history.length - 1];
    if (!lastMessage || lastMessage.role !== 'model') {
        // Only generate suggestions in response to the other person's message
        return [];
    }

    const systemInstruction = `You are an AI assistant in a business chat on a trade finance platform.
    Your role is to suggest 3 brief, relevant, and professional replies for the user.
    The user's role is "${userRole}". They are talking to "${conversation.name}", who is a "${conversation.role}".
    Based ONLY on the last message in the chat history, provide suggestions.
    - Respond in the same language as the last message.
    - Suggestions should be concise and sound natural for a real-time chat. They should be things the user can click and send.
    - Return ONLY a JSON object with a "suggestions" key containing an array of 3 strings. Do not add explanations or any other text.`;
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: history,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.7,
            maxOutputTokens: 150,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    suggestions: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    }
                }
            }
        },
    });

    const result = parseJsonFromResponse<{ suggestions: string[] }>(response.text, "chat suggestions");
    return result?.suggestions || [];
}

/**
 * Generates product details (name, description, price) using an AI model.
 * @param productIdea - A brief description of the product from the user.
 * @returns A promise that resolves to an object with product details.
 */
export async function generateProductDetails(productIdea: string): Promise<{ name: string; description: string; price: number }> {
    const prompt = `
        Given a product idea, generate a professional product listing.
        The user's idea is: "${productIdea}"
        
        Generate a concise, appealing product name.
        Generate a compelling product description (around 20-30 words).
        Suggest a realistic price in USD (return as a number).
        
        Return the result as a JSON object with the keys "name", "description", and "price".
        Do not include any other text, markdown, or explanations.
    `;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    price: { type: Type.NUMBER }
                }
            }
        },
    });

    const result = parseJsonFromResponse<{ name: string; description: string; price: number }>(response.text, "product details");
    return result || { name: '', description: '', price: 0 };
}

/**
 * Generates a product image using an AI model.
 * @param productDescription - A description of the product to generate an image for.
 * @returns A promise that resolves to a base64 encoded image string.
 */
export async function generateProductImage(productDescription: string): Promise<string> {
    const response = await ai.models.generateImages({
        model: 'imagen-3.0-generate-002',
        prompt: `A professional, clean, commercial photograph of ${productDescription} on a white background.`,
        config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: '1:1',
        },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
    }

    return '';
}

/**
 * Generates a professional summary for a user's profile.
 * @param user - The user for whom to generate the summary.
 * @param stats - An object containing key statistics about the user's activity.
 * @returns A promise that resolves to the generated summary string.
 */
export async function generateProfileSummary(
    user: Omit<User, 'permissions'>, 
    stats: { totalProducts: number; totalOrders: number; badges: string[] }
): Promise<string> {
    const prompt = `
        You are a professional business profile writer.
        Based on the following user data and platform statistics, write a concise and compelling professional summary (2-3 sentences) for their profile page on the DTFS trade platform.
        The tone should be positive and highlight their strengths and achievements.
        Weave their earned badges naturally into the summary.

        User Data:
        - Name: "${user.name}"
        - Role: "${user.role}"

        Statistics:
        - Products Listed: ${stats.totalProducts}
        - Orders Completed: ${stats.totalOrders}
        - Earned Badges: ${stats.badges.join(', ')}

        Example Output for an Exporter:
        "${user.name} is a highly reputable ${user.role} on the DTFS platform, recognized as a Top Seller. With a diverse catalog of ${stats.totalProducts} products and a proven track record of ${stats.totalOrders} completed orders, they are a trusted and Finance Approved partner for international trade."

        Now, generate a summary for the provided user. Return only the summary text as a single string, without any extra formatting or quotation marks.
    `;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            temperature: 0.6,
            maxOutputTokens: 150,
        },
    });

    return response.text.trim();
}

/**
 * Generates an optimized logistics plan for pending shipments.
 * @param pendingShipments - Array of shipments awaiting assignment.
 * @param availableVehicles - Array of available vehicles.
 * @param availableDrivers - Array of available drivers.
 * @returns A promise that resolves to an array of optimized route assignments.
 */
export async function optimizeRoutes(
    pendingShipments: Shipment[],
    availableVehicles: Vehicle[],
    availableDrivers: Driver[]
): Promise<{ shipmentId: string, vehicleId: string, driverId: string }[]> {
    const shipmentsText = pendingShipments.map(s => `Shipment(id: "${s.id}", from: "${s.origin}", to: "${s.destination}")`).join('\n');
    const vehiclesText = availableVehicles.map(v => `Vehicle(id: "${v.id}", type: "${v.type}", location: "${v.currentLocation}")`).join('\n');
    const driversText = availableDrivers.map(d => `Driver(id: "${d.id}", name: "${d.name}")`).join('\n');

    const prompt = `
        You are an expert AI logistics coordinator. Your task is to create the most efficient plan to assign available vehicles and drivers to pending shipments.

        Consider the following factors for optimization:
        - Match vehicles to shipments based on likely route requirements (e.g., trucks for long distances).
        - Minimize deadhead miles by considering vehicle locations relative to shipment origins if possible (assume locations are cities).
        - Create a logical overall plan. You can only assign each vehicle and driver once.

        Here is the available data:
        ---
        [Pending Shipments]
        ${shipmentsText}
        ---
        [Available Vehicles]
        ${vehiclesText}
        ---
        [Available Drivers]
        ${driversText}
        ---

        Based on this data, generate an optimal assignment plan.
        Return your answer as a JSON array of objects, each containing "shipmentId", "vehicleId", and "driverId".
        Only include assignments for which you can find a suitable vehicle and driver. If you cannot assign all shipments, assign as many as possible.
        Do not include any other text or explanation. Only return the JSON array.
    `;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        shipmentId: { type: Type.STRING },
                        vehicleId: { type: Type.STRING },
                        driverId: { type: Type.STRING },
                    }
                }
            }
        },
    });
    
    const result = parseJsonFromResponse<{ shipmentId: string, vehicleId: string, driverId: string }[]>(response.text, "route optimization");
    return result || [];
}

/**
 * Analyzes a trade dispute and suggests a resolution.
 * @param dispute - The dispute object.
 * @param order - The related order object.
 * @param messages - The chat history between the parties.
 * @returns A promise resolving to an object with a summary, suggested resolution, and key points.
 */
export async function analyzeDispute(
    dispute: Dispute,
    order: Order,
    messages: ChatMessage[]
): Promise<{ summary: string; suggested_resolution: string; key_points: string[] }> {
    const party1 = dispute.parties[0];
    const party2 = dispute.parties[1];

    const chatHistory = messages.map(m => {
        // In our mock data, for disputes, 'user' is the exporter and 'contact' is the buyer.
        const senderName = m.sender === 'user' ? party1 : party2;
        return `${senderName}: ${m.content}`;
    }).join('\n');

    const prompt = `
        You are an expert AI dispute resolution mediator for a trade finance platform.
        Your task is to analyze a dispute between a buyer and an exporter and provide a neutral, actionable summary for an administrator.

        Dispute Details:
        - Dispute ID: ${dispute.id}
        - Order ID: ${dispute.orderId}
        - Parties Involved: ${dispute.parties.join(' and ')}
        - Reason for Dispute: ${dispute.reason}

        Order Details:
        - Product: ${order.productName}
        - Amount: $${order.amount}

        Relevant Chat Conversation:
        ---
        ${chatHistory || "No chat history available."}
        ---

        Based on all the provided information, please perform the following:
        1.  Write a neutral, one-paragraph summary of the situation.
        2.  Identify 2-3 key points or arguments from the dispute.
        3.  Suggest a fair resolution. The resolution should be one of the following: "Full refund to buyer", "Partial refund to buyer (specify percentage or amount)", "Reject dispute", "Request more information from both parties".

        Return the result as a single JSON object with the keys "summary", "key_points" (as an array of strings), and "suggested_resolution".
        Do not include any other text, markdown, or explanations.
    `;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    summary: { type: Type.STRING },
                    suggested_resolution: { type: Type.STRING },
                    key_points: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    }
                }
            },
            temperature: 0.3
        }
    });

    const result = parseJsonFromResponse<{ summary: string; suggested_resolution: string; key_points: string[] }>(response.text, "dispute analysis");
    return result || { summary: 'Failed to analyze dispute.', suggested_resolution: 'Request more information', key_points: [] };
}
