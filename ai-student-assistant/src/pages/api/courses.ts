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
      const enrollments = await prisma.enrollment.findMany({
        where: { userId: session.user?.id },
        include: { course: true }
      })

      const courses = enrollments.map(e => e.course)
      return res.status(200).json(courses)
    } catch (error) {
      return res.status(500).json({ error: 'Failed to fetch courses' })
    }
  } else if (req.method === 'POST') {
    try {
      const { courseId } = req.body

      const enrollment = await prisma.enrollment.create({
        data: {
          userId: session.user?.id,
          courseId
        }
      })

      return res.status(201).json(enrollment)
    } catch (error) {
      return res.status(500).json({ error: 'Failed to enroll in course' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
