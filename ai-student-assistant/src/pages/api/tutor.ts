import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions)

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  if (req.method === 'GET') {
    try {
      const chats = await prisma.tutorChat.findMany({
        where: { userId: session.user?.id }
      })

      return res.status(200).json(chats)
    } catch (error) {
      return res.status(500).json({ error: 'Failed to fetch chats' })
    }
  } else if (req.method === 'POST') {
    try {
      const { topic, message } = req.body

      let chat = await prisma.tutorChat.findFirst({
        where: { userId: session.user?.id, topic }
      })

      const messages: Message[] = chat ? JSON.parse(chat.messages) : []

      // Add user message
      messages.push({ role: 'user', content: message })

      // Simple AI response (in production, call OpenAI API)
      const aiResponse = generateAIResponse(message, topic)
      messages.push({ role: 'assistant', content: aiResponse })

      if (!chat) {
        chat = await prisma.tutorChat.create({
          data: {
            userId: session.user?.id,
            topic,
            messages: JSON.stringify(messages)
          }
        })
      } else {
        chat = await prisma.tutorChat.update({
          where: { id: chat.id },
          data: { messages: JSON.stringify(messages) }
        })
      }

      return res.status(200).json({
        chat,
        messages,
        aiResponse
      })
    } catch (error) {
      console.error('Chat error:', error)
      return res.status(500).json({ error: 'Failed to process chat' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}

function generateAIResponse(userMessage: string, topic: string): string {
  // Simple mock AI responses - in production, integrate with OpenAI
  const responses: { [key: string]: string[] } = {
    mathematics: [
      'Great question! To solve this, let\'s break it down step by step...',
      'That\'s a common misconception! Let me explain the correct approach...',
      'Excellent observation! This connects to...'
    ],
    science: [
      'That\'s an interesting question about science! Here\'s how it works...',
      'Good thinking! The scientific principle here is...',
      'Let me help you understand this concept better...'
    ],
    programming: [
      'That\'s a great programming question! The best approach is...',
      'Here\'s a helpful tip for your code...',
      'Let me walk you through this programming concept...'
    ]
  }

  const topicResponses = responses[topic] || responses['mathematics']
  return topicResponses[Math.floor(Math.random() * topicResponses.length)]
}
