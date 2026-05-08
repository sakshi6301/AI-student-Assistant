import React, { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { Navbar } from '@/components/Navbar'
import { Button } from '@/components/Button'
import axios from 'axios'

interface Course {
  id: string
  code: string
  title: string
  instructor: string
  semester: string
  credits: number
}

export default function CoursesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchCourses()
    }
  }, [session])

  const fetchCourses = async () => {
    try {
      const response = await axios.get('/api/courses')
      setCourses(response.data)
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-100'>
        <div className='text-2xl font-bold text-gray-700'>Loading courses...</div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <Navbar />

      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12'>
        <h1 className='text-4xl font-bold text-gray-800 mb-8'>My Courses</h1>

        {courses.length === 0 ? (
          <div className='bg-white rounded-lg shadow-lg p-12 text-center'>
            <p className='text-gray-600 text-lg mb-6'>You're not enrolled in any courses yet.</p>
            <Button onClick={() => router.push('/dashboard')}>Back to Dashboard</Button>
          </div>
        ) : (
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
            {courses.map((course) => (
              <div
                key={course.id}
                className='bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow'
              >
                <h3 className='text-xl font-bold text-gray-800 mb-2'>{course.code}</h3>
                <p className='text-gray-600 font-semibold mb-2'>{course.title}</p>
                <p className='text-gray-500 text-sm mb-4'>Instructor: {course.instructor}</p>
                <div className='flex justify-between items-center'>
                  <span className='text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full'>
                    {course.credits} Credits
                  </span>
                  <Button variant='secondary' onClick={() => router.push(`/courses/${course.id}`)}>
                    View
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
