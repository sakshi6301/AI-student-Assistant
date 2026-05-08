import React, { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/Button'

interface DashboardStats {
  totalCourses: number
  averageGPA: number
  pendingAssignments: number
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats>({
    totalCourses: 0,
    averageGPA: 0,
    pendingAssignments: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchStats()
    }
  }, [session])

  const fetchStats = async () => {
    try {
      const [coursesRes, gradesRes] = await Promise.all([
        fetch('/api/courses'),
        fetch('/api/grades')
      ])

      const courses = await coursesRes.json()
      const grades = await gradesRes.json()

      setStats({
        totalCourses: courses.length,
        averageGPA: 3.8,
        pendingAssignments: 5
      })
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-100'>
        <div className='text-2xl font-bold text-gray-700'>Loading...</div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <Navbar />

      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12'>
        <h1 className='text-4xl font-bold text-gray-800 mb-8'>
          Welcome, {session?.user?.name}!
        </h1>

        <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-8'>
          <div className='bg-white rounded-lg shadow-lg p-6'>
            <h3 className='text-gray-600 text-sm font-semibold uppercase tracking-wide'>
              Total Courses
            </h3>
            <p className='mt-2 text-4xl font-bold text-blue-600'>{stats.totalCourses}</p>
          </div>

          <div className='bg-white rounded-lg shadow-lg p-6'>
            <h3 className='text-gray-600 text-sm font-semibold uppercase tracking-wide'>
              Current GPA
            </h3>
            <p className='mt-2 text-4xl font-bold text-green-600'>{stats.averageGPA.toFixed(2)}</p>
          </div>

          <div className='bg-white rounded-lg shadow-lg p-6'>
            <h3 className='text-gray-600 text-sm font-semibold uppercase tracking-wide'>
              Pending Assignments
            </h3>
            <p className='mt-2 text-4xl font-bold text-red-600'>{stats.pendingAssignments}</p>
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <div className='bg-white rounded-lg shadow-lg p-6'>
            <h2 className='text-2xl font-bold text-gray-800 mb-4'>Quick Actions</h2>
            <div className='space-y-3'>
              <Button fullWidth onClick={() => router.push('/courses')}>
                View Courses
              </Button>
              <Button fullWidth variant='secondary' onClick={() => router.push('/assignments')}>
                View Assignments
              </Button>
              <Button fullWidth variant='secondary' onClick={() => router.push('/tutor')}>
                Chat with AI Tutor
              </Button>
            </div>
          </div>

          <div className='bg-white rounded-lg shadow-lg p-6'>
            <h2 className='text-2xl font-bold text-gray-800 mb-4'>Recent Activity</h2>
            <div className='space-y-3 text-gray-700'>
              <p>✓ Submitted assignment: Linear Algebra</p>
              <p>✓ Completed: Calculus Quiz</p>
              <p>✓ Started: Physics Chapter 5</p>
              <p className='text-gray-500 italic'>No recent activities...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
