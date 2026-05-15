import express from 'express';
import Groq from "groq-sdk";
import dotenv from 'dotenv';
import { tavily } from '@tavily/core';
dotenv.config();

const app = express();

app.get('/', (req, res) => {
    res.send('Hello, World!');
});

const groq = new Groq({ apiKey: process.env.GROQ_Api_Key });
const tvly = tavily({ apiKey: process.env.TAVILY_Api_Key });

async function webSearch({ query }) {
    // Here you can implement the logic to perform a web search using an API like Google Custom Search, Bing Search API, etc.
    // For demonstration purposes, we'll return a mock response.
    const response = await tvly.search(query);
    // console.log("Response : ", response);
    return response.results.map(result => result.content).join("\n");
}

async function main() {
    const messages = [
        {
            role: "system",
            content: "You are a smart personal assistant who answers the user's questions accurately. You have access of following tools: 1. webSearch({query}: {query: string}) search latest information and realtime information from web."
        },
        {
            role: "user",
            content: "when was a iphone 16 launched?",
        },
    ];
    while (true) {
        const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            temperature: 0,
            messages: messages,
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

        const toolcalls = completion.choices[0]?.message.tool_calls;
        messages.push(completion.choices[0]?.message);
        if (!toolcalls) {
            console.log("No tool calls made by the model.");
            console.log(JSON.stringify(completion.choices[0]?.message, null, 2));
            break;
        }
        if (toolcalls && toolcalls.length > 0) {
            for (const toolcall of toolcalls) {
                if (toolcall.function.name === "webSearch") {
                    const result = await webSearch(JSON.parse(toolcall.function.arguments));
                    // console.log(`Result from webSearch: ${JSON.stringify(result)}`);
                    messages.push({
                        role: "tool",
                        tool_call_id: toolcall.id,
                        content: result,
                    });
                }
            }
        }
    }
}
main().catch(console.error);



const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});