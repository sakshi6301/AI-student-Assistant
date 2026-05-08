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

      const gradesData = enrollments.map(enrollment => ({
        courseCode: enrollment.course.code,
        courseTitle: enrollment.course.title,
        grade: enrollment.grade || 'N/A'
      }))

      return res.status(200).json(gradesData)
    } catch (error) {
      return res.status(500).json({ error: 'Failed to fetch grades' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
