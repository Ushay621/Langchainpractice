import { ChatOpenAI } from "@langchain/openai"
console.log(process.env.OPENAI_API_KEY)

// ✅ LangChain LLM wrapper (for text chat)
export function createModel() {
    return new ChatOpenAI({
        modelName: "gpt-4o-mini",
        temperature: 0.7,
        apiKey: process.env.OPENAI_API_KEY,
    })
}