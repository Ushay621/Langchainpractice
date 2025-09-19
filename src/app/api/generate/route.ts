import { createModel } from '@/app/lib/langchainClient'
import { HumanMessage } from '@langchain/core/messages'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { summary, specialTitle } = body

    if (!summary || !specialTitle) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Missing title or summary' }),
        { status: 400 }
      )
    }

    // 🔹 Fixed URL
    const url = "https://medium.com/@023.ashutosh"

    // Step 1: Fetch page content
    const pageRes = await fetch(url)
    if (!pageRes.ok) {
      throw new Error(`Failed to fetch URL: ${pageRes.status}`)
    }
    const html = await pageRes.text()

    // Step 2: Extract <title> from HTML
    const titleMatch = html.match(/<title>(.*?)<\/title>/i)
    const pageTitle = titleMatch ? titleMatch[1] : 'Untitled'

    // Step 3: Clean text content
    const pageText = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()

    // Step 4: Build AI prompt
    const model = createModel()
    const prompt = `
You are a helpful assistant. Analyze and combine the following inputs:

- User Special Title: ${specialTitle}
- User Summary: ${summary}
- Webpage Title: ${pageTitle}
- Webpage Content: ${pageText.slice(0, 3000)}

Generate a structured response with:
Title: ...
Summary: ...
Suggestions:
- ...
- ...
`

    // Step 5: Get AI response
    const aiResponse = await model.invoke([new HumanMessage(prompt)])
    const output = aiResponse?.content ?? aiResponse

    return new Response(
      JSON.stringify({ ok: true, output }),
      { status: 200 }
    )
  } catch (err) {
    console.error('Error in /api/generate:', err)
    return new Response(
      JSON.stringify({ ok: false, error: String(err) }),
      { status: 500 }
    )
  }
}
