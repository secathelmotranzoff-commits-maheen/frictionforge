import React, { useState } from "react"

const GITHUB_ISSUES_BASE_URL = "https://github.com/pendroxer/frictionforge/issues/new"

const categories = [
  "Bug in Website Builder",
  "Issue in Downloaded .zip",
  "Compatibility / Feature Request",
  "General Feedback / Complaint",
]

const ComplaintSection: React.FC = () => {
  const [submitted, setSubmitted] = useState(false)
  const [ticketId, setTicketId] = useState<string | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const name = (e.target as HTMLFormElement).elements.namedItem("name") as HTMLInputElement
    const company = (e.target as HTMLFormElement).elements.namedItem("company") as HTMLInputElement
    const category = (e.target as HTMLFormElement).elements.namedItem("category") as HTMLSelectElement
    const details = (e.target as HTMLFormElement).elements.namedItem("details") as HTMLTextAreaElement

    if (details.value.length < 15) {
      alert("Details must be at least 15 characters.")
      return
    }

    const ticketNum = `PDX-${Math.floor(1000 + Math.random() * 9000)}`
    setTicketId(ticketNum)

    const title = encodeURIComponent(`[${ticketId}] ${category.value}`)
    const body = encodeURIComponent(
      `Report submitted via Pendroxer feedback form.\\n\\n` +
      `Ticket ID: ${ticketId}\\n` +
      `Name: ${name.value || "Anonymous"}\\n` +
      `Company: ${company.value || "N/A"}\\n` +
      `Category: ${category.value}\\n` +
      `Details: ${details.value}`
    )

    (global as any)._pendroxerLastReport = { title, body, ticketId }
    setSubmitted(true)
  }

  const copyToClipboard = () => {
    const report = (global as any)._pendroxerLastReport
    if (report) {
      navigator.clipboard.writeText(`Ticket ID: ${report.ticketId}\\n\\n${report.body}`).then(() => {
        alert("Report copied to clipboard!")
      })
    }
  }

  if (submitted && ticketId) {
    return (
      <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
        <div className="bg-white rounded-xl p-8 max-w-md w-full shadow-2xl border border-gray-200">
          <p className="text-xl font-bold text-gray-900 mb-4">Ticket Submitted</p>
          <p className="text-lg text-gray-600 mb-6">Thank you for your report. Pendroxer reviews every submission personally to improve future updates.</p>
          <p className="font-mono text-xl font-bold text-blue-600 mb-6">Ticket ID: {ticketId}</p>
          <button onClick={copyToClipboard} className="w-full py-3 px-6 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors">Copy Report</button>
          <a href={GITHUB_ISSUES_BASE_URL + "?title=" + (global as any)._pendroxerLastReport?.title + "&body=" + (global as any)._pendroxerLastReport?.body} target="_blank" rel="noopener noreferrer" className="w-full py-3 px-6 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors mt-4">Submit on GitHub Issues</a>
          <button onClick={() => window.close()} className="w-full py-3 px-6 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors mt-4">Close</button>
        </div>
      </div>
    )
  }

  return (
    <div id="complaint" className="py-12 bg-gray-50">
      <div className="max-w-3xl mx-auto px-4">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name
              <span className="text-gray-500">(optional)</span>
            </label>
            <input
              type="text"
              name="name"
              placeholder="Your name"
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company
              <span className="text-gray-500">(optional)</span>
            </label>
            <input
              type="text"
              name="company"
              placeholder="Your company"
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
              <span className="text-gray-500">Select one</span>
            </label>
            <select
              name="category"
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Details
              <span className="text-gray-500">(min 15 characters)</span>
            </label>
            <textarea
              name="details"
              rows={4}
              placeholder="Describe the issue or complaint in detail..."
              className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-min"
              minlength={15}
              required
            ></textarea>
          </div>

          <button type="submit" className="w-full py-3 px-6 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors font-medium">
            Submit Report
          </button>
        </form>
      </div>
    </div>
  )
}

export default ComplaintSection

export { ComplaintSection };
