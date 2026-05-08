import React, { useState, useRef, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/Button'
import axios from 'axios'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default function TutorPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [topic, setTopic] = useState('mathematics')
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    }
  }, [status, router])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMessage: Message = { role: 'user', content: input }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await axios.post('/api/tutor', {
        topic,
        message: input
      })

      setMessages(response.data.messages)
    } catch (error) {
      console.error('Failed to send message:', error)
      setMessages(prev => prev.slice(0, -1)) // remove optimistic message on error
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <Navbar />

      <div className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <h1 className='text-4xl font-bold text-gray-800 mb-8'>AI Tutor Assistant</h1>

        <div className='bg-white rounded-lg shadow-lg overflow-hidden'>
          <div className='grid grid-cols-1 md:grid-cols-4 gap-4 p-6 border-b'>
            <button
              onClick={() => setTopic('mathematics')}
              className={`p-3 rounded-lg font-semibold transition-colors ${
                topic === 'mathematics'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              📐 Math
            </button>
            <button
              onClick={() => setTopic('science')}
              className={`p-3 rounded-lg font-semibold transition-colors ${
                topic === 'science'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              🔬 Science
            </button>
            <button
              onClick={() => setTopic('programming')}
              className={`p-3 rounded-lg font-semibold transition-colors ${
                topic === 'programming'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              💻 Code
            </button>
            <button
              onClick={() => setTopic('general')}
              className={`p-3 rounded-lg font-semibold transition-colors ${
                topic === 'general'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              🎓 General
            </button>
          </div>

          <div className='h-96 overflow-y-auto p-6 bg-gray-50'>
            {messages.length === 0 ? (
              <div className='text-center text-gray-500 py-12'>
                <p className='text-lg'>Start a conversation with your AI tutor!</p>
                <p className='text-sm mt-2'>Ask questions about {topic} topics...</p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`mb-4 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}
                >
                  <div
                    className={`inline-block max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-300 text-gray-800'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className='border-t p-4 flex gap-2'>
            <input
              type='text'
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Ask me anything...'
              className='flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
              disabled={loading}
            />
            <Button disabled={loading || !input.trim()}>
              {loading ? '...' : 'Send'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
