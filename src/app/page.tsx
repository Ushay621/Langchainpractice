'use client'
import React, { useState, useEffect } from 'react'
import Head from 'next/head'
import jsPDF from 'jspdf'

export default function Page() {
  const [summary, setSummary] = useState<string>('')
  const [specialTitle, setSpecialTitle] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [result, setResult] = useState<{ output: string } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [parsedOutput, setParsedOutput] = useState<{
    title: string
    summary: string
    suggestions: string[]
  } | null>(null)

  // Parse function
  const parseOutput = (rawText: string) => {
    const titleMatch = rawText.match(/Title:\s*(.*)/)
    const summaryMatch = rawText.match(/Summary:\s*(.*)/)
    const suggestionsMatch = rawText.match(/Suggestions:\s*([\s\S]*)/)

    const title = titleMatch ? titleMatch[1].trim() : ''
    const summary = summaryMatch ? summaryMatch[1].trim() : ''
    const suggestions = suggestionsMatch
      ? suggestionsMatch[1]
          .split('\n')
          .map((s) => s.trim().replace(/^-/, '').trim())
          .filter((s) => s)
      : []

    setParsedOutput({ title, summary, suggestions })
  }

  useEffect(() => {
    if (result && result.output) {
      parseOutput(result.output)
    }
  }, [result])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)
    setParsedOutput(null)

    try {
      const payload = { summary: summary || null, specialTitle: specialTitle || null }

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) throw new Error('Server error: ' + res.status)
      const json = await res.json()
      setResult(json)
    } catch (err: any) {
      setError(err.message || String(err))
    } finally {
      setLoading(false)
    }
  }

  // PDF download function
  const downloadPDF = () => {
    if (!parsedOutput) return
    const doc = new jsPDF()

    let y = 20
    doc.setFontSize(18)
    doc.text(parsedOutput.title || 'Result', 10, y)
    y += 10

    if (parsedOutput.summary) {
      doc.setFontSize(14)
      doc.text('Summary:', 10, y)
      y += 8
      doc.setFontSize(12)
      doc.text(doc.splitTextToSize(parsedOutput.summary, 180), 10, y)
      y += 20
    }

    if (parsedOutput.suggestions.length > 0) {
      doc.setFontSize(14)
      doc.text('Suggestions:', 10, y)
      y += 8
      doc.setFontSize(12)
      parsedOutput.suggestions.forEach((s, i) => {
        doc.text(`- ${s}`, 12, y)
        y += 7
      })
    }

    doc.save('result.pdf')
  }

  return (
    <>
      <Head>
        <title>My First Project</title>
        <link
          href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css"
          rel="stylesheet"
        />
      </Head>
      <div className="min-h-screen bg-gradient-to-br from-indigo-800 via-purple-900 to-pink-900 flex items-center justify-center p-4">
        <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl p-10 sm:p-14">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-center bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-10">
            My First Project: AI/ML + LangChain
          </h1>

          {/* Form */}
          <form onSubmit={onSubmit} className="space-y-8">
            <div className="p-6 border border-indigo-200 rounded-2xl shadow-lg bg-indigo-50 space-y-6">
              <h2 className="text-2xl font-semibold text-indigo-700 text-center">Fill All Inputs</h2>

              <label className="block w-full">
                <div className="text-sm font-medium text-indigo-800 mb-2">&rarr; Add Special Title</div>
                <input
                  value={specialTitle}
                  onChange={(e) => setSpecialTitle(e.target.value)}
                  placeholder="Enter a catchy title..."
                  className="w-full p-3 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none transition"
                />
              </label>

              <label className="block w-full">
                <div className="text-sm font-medium text-indigo-800 mb-2">&rarr; Add Summary</div>
                <textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={4}
                  placeholder="Write a short summary here..."
                  className="w-full p-3 border border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none resize-none transition"
                />
              </label>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                disabled={loading}
                className="w-full sm:w-auto bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Submit'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSummary('')
                  setSpecialTitle('')
                  setResult(null)
                  setError(null)
                  setParsedOutput(null)
                }}
                className="w-full sm:w-auto px-6 py-3 border border-indigo-300 rounded-xl hover:bg-indigo-100 transition"
              >
                Reset
              </button>
            </div>
          </form>

          {/* Result Section */}
          <div className="mt-10">
            <h3 className="text-2xl font-semibold mb-4 text-indigo-700 text-center">Result</h3>
            {loading && <div className="text-indigo-500 text-center">Waiting for model...</div>}
            {error && (
              <pre className="bg-red-50 text-red-700 p-4 rounded-lg mt-2 overflow-x-auto">{error}</pre>
            )}

            {parsedOutput && (
              <div className="mt-4 p-6 bg-indigo-50 rounded-2xl shadow-lg">
                {parsedOutput.title && (
                  <>
                    <h4 className="text-xl font-bold text-indigo-900 mb-2">{parsedOutput.title}</h4>
                    <div className="border-b border-indigo-300 mb-4"></div>
                  </>
                )}
                {parsedOutput.summary && (
                  <p className="text-gray-700 leading-relaxed mb-4">{parsedOutput.summary}</p>
                )}
                {parsedOutput.suggestions.length > 0 && (
                  <>
                    <h5 className="text-lg font-semibold text-indigo-800 mb-2">Suggestions:</h5>
                    <ul className="list-disc list-inside space-y-1 text-gray-700">
                      {parsedOutput.suggestions.map((item, index) => (
                        <li key={index}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}

                {/* Download button */}
                <div className="mt-6 text-center">
                  <button
                    onClick={downloadPDF}
                    className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition"
                  >
                    Download PDF
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
