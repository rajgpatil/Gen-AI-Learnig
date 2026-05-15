import express from 'express';
import Groq from "groq-sdk";
import dotenv from 'dotenv';
dotenv.config();
const app = express();

app.get('/', (req, res) => {
    res.send('Hello, World!');
});

const groq = new Groq({ apiKey: process.env.GROQ_Api_Key });

async function webSearch({ query }) {
    // Here you can implement the logic to perform a web search using an API like Google Custom Search, Bing Search API, etc.
    // For demonstration purposes, we'll return a mock response.
    return `The iPhone 16 was launched on September 12, 2024.`;
}

async function main() {
    const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0,
        messages: [
            {
                role: "system",
                content: "You are a smart personal assistant who answers the user's questions accurately. You have access of following tools: 1. webSearch({query}: {query: string}) search latest information and realtime information from web."
            },
            {
                role: "user",
                content: "when was a iphone 16 launched?",
            },
        ],
        "tools": [
            {
                "type": "function",
                "function": {
                    "name": "webSearch",
                    "description": "Search the web for get latest information and realtime information",
                    "parameters": {
                        // JSON Schema object
                        "type": "object",
                        "properties": {
                            "query": {
                                "type": "string",
                                "description": "The search query to be sent to the search engine",
                            },
                        },
                        "required": ["query"]
                    }
                }
            }
        ],
        tool_choice: "auto",
    });
    console.log(JSON.stringify(completion.choices[0]?.message, null, 2));
    const toolcalls = completion.choices[0]?.message.tool_calls;
    if (toolcalls && toolcalls.length > 0) {
        for (const toolcall of toolcalls) {
            if (toolcall.function.name === "webSearch") {
                const result = await webSearch(JSON.parse(toolcall.function.arguments));
                console.log(`Result from webSearch: ${result}`);
            }
        }
    }
}
main().catch(console.error);



const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});