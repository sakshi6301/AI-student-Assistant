import React, { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { Navbar } from '@/components/Navbar'
import axios from 'axios'

interface Grade {
  courseCode: string
  courseTitle: string
  grade: string
}

export default function GradesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [grades, setGrades] = useState<Grade[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchGrades()
    }
  }, [session])

  const fetchGrades = async () => {
    try {
      const response = await axios.get('/api/grades')
      setGrades(response.data)
    } catch (error) {
      console.error('Failed to fetch grades:', error)
    } finally {
      setLoading(false)
    }
  }

  const getGradeColor = (grade: string) => {
    if (grade === 'N/A') return 'bg-gray-100'
    const gradeNum = parseInt(grade)
    if (gradeNum >= 90) return 'bg-green-100'
    if (gradeNum >= 80) return 'bg-blue-100'
    if (gradeNum >= 70) return 'bg-yellow-100'
    return 'bg-red-100'
  }

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-100'>
        <div className='text-2xl font-bold text-gray-700'>Loading grades...</div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <Navbar />

      <div className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12'>
        <h1 className='text-4xl font-bold text-gray-800 mb-8'>My Grades</h1>

        <div className='bg-white rounded-lg shadow-lg overflow-hidden'>
          <div className='overflow-x-auto'>
            <table className='w-full'>
              <thead className='bg-blue-600 text-white'>
                <tr>
                  <th className='px-6 py-4 text-left font-semibold'>Course Code</th>
                  <th className='px-6 py-4 text-left font-semibold'>Course Title</th>
                  <th className='px-6 py-4 text-center font-semibold'>Grade</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200'>
                {grades.length === 0 ? (
                  <tr>
                    <td colSpan={3} className='px-6 py-12 text-center text-gray-500'>
                      No grades available yet.
                    </td>
                  </tr>
                ) : (
                  grades.map((g, idx) => (
                    <tr key={idx} className='hover:bg-gray-50'>
                      <td className='px-6 py-4 font-semibold text-gray-800'>{g.courseCode}</td>
                      <td className='px-6 py-4 text-gray-600'>{g.courseTitle}</td>
                      <td className={`px-6 py-4 text-center font-bold ${getGradeColor(g.grade)}`}>
                        {g.grade}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {grades.length > 0 && (
          <div className='mt-8 bg-white rounded-lg shadow-lg p-6'>
            <h2 className='text-2xl font-bold text-gray-800 mb-4'>Grade Scale</h2>
            <div className='grid grid-cols-2 md:grid-cols-5 gap-4 text-center'>
              <div>
                <div className='bg-green-100 rounded p-3 mb-2'>A</div>
                <p className='text-gray-600 text-sm'>90-100</p>
              </div>
              <div>
                <div className='bg-blue-100 rounded p-3 mb-2'>B</div>
                <p className='text-gray-600 text-sm'>80-89</p>
              </div>
              <div>
                <div className='bg-yellow-100 rounded p-3 mb-2'>C</div>
                <p className='text-gray-600 text-sm'>70-79</p>
              </div>
              <div>
                <div className='bg-orange-100 rounded p-3 mb-2'>D</div>
                <p className='text-gray-600 text-sm'>60-69</p>
              </div>
              <div>
                <div className='bg-red-100 rounded p-3 mb-2'>F</div>
                <p className='text-gray-600 text-sm'>Below 60</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
