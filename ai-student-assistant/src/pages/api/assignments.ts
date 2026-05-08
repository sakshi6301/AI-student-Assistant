import type { NextApiRequest, NextApiResponse } from 'next'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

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
      const { courseId } = req.query

      const assignments = await prisma.assignment.findMany({
        where: { courseId: courseId as string },
        include: {
          submissions: {
            where: { userId: session.user?.id }
          }
        }
      })

      return res.status(200).json(assignments)
    } catch (error) {
      return res.status(500).json({ error: 'Failed to fetch assignments' })
    }
  } else if (req.method === 'POST') {
    try {
      const { assignmentId, content } = req.body

      const submission = await prisma.submission.create({
        data: {
          assignmentId,
          userId: session.user?.id,
          content
        }
      })

      return res.status(201).json(submission)
    } catch (error) {
      return res.status(500).json({ error: 'Failed to submit assignment' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
