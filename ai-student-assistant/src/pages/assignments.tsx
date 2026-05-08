import React, { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { Navbar } from '@/components/Navbar'
import axios from 'axios'

interface Submission {
  id: string
  score: number | null
  feedback: string | null
}

interface Assignment {
  id: string
  title: string
  description: string
  dueDate: string
  maxScore: number
  submissions: Submission[]
}

export default function AssignmentsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { courseId } = router.query
  const [assignments, setAssignments] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState<string | null>(null)
  const [content, setContent] = useState<{ [id: string]: string }>({})

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/auth/login')
  }, [status, router])

  useEffect(() => {
    if (session && courseId) fetchAssignments()
    else if (session && !courseId) setLoading(false)
  }, [session, courseId])

  const fetchAssignments = async () => {
    try {
      const res = await axios.get(`/api/assignments?courseId=${courseId}`)
      setAssignments(res.data)
    } catch (err) {
      console.error('Failed to fetch assignments:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (assignmentId: string) => {
    if (!content[assignmentId]?.trim()) return
    setSubmitting(assignmentId)
    try {
      await axios.post('/api/assignments', { assignmentId, content: content[assignmentId] })
      setContent(prev => ({ ...prev, [assignmentId]: '' }))
      fetchAssignments()
    } catch (err) {
      console.error('Failed to submit:', err)
    } finally {
      setSubmitting(null)
    }
  }

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-100'>
        <div className='text-2xl font-bold text-gray-700'>Loading assignments...</div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-gray-50'>
      <Navbar />
      <div className='max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12'>
        <h1 className='text-4xl font-bold text-gray-800 mb-8'>Assignments</h1>

        {!courseId ? (
          <div className='bg-white rounded-lg shadow-lg p-12 text-center'>
            <p className='text-gray-600 text-lg mb-4'>Select a course to view its assignments.</p>
            <button
              onClick={() => router.push('/courses')}
              className='bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700'
            >
              Go to Courses
            </button>
          </div>
        ) : assignments.length === 0 ? (
          <div className='bg-white rounded-lg shadow-lg p-12 text-center'>
            <p className='text-gray-600 text-lg'>No assignments for this course yet.</p>
          </div>
        ) : (
          <div className='space-y-6'>
            {assignments.map((a) => {
              const submitted = a.submissions.length > 0
              const sub = a.submissions[0]
              const due = new Date(a.dueDate)
              const overdue = !submitted && due < new Date()

              return (
                <div key={a.id} className='bg-white rounded-lg shadow-lg p-6'>
                  <div className='flex justify-between items-start mb-2'>
                    <h3 className='text-xl font-bold text-gray-800'>{a.title}</h3>
                    <span className={`text-xs px-3 py-1 rounded-full font-semibold ${
                      submitted ? 'bg-green-100 text-green-700' : overdue ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {submitted ? 'Submitted' : overdue ? 'Overdue' : 'Pending'}
                    </span>
                  </div>
                  <p className='text-gray-600 mb-2'>{a.description}</p>
                  <p className='text-sm text-gray-500 mb-4'>
                    Due: {due.toLocaleDateString()} · Max Score: {a.maxScore}
                  </p>

                  {submitted ? (
                    <div className='bg-green-50 rounded p-3 text-sm'>
                      <p className='text-green-700 font-medium'>
                        Score: {sub.score !== null ? `${sub.score}/${a.maxScore}` : 'Not graded yet'}
                      </p>
                      {sub.feedback && <p className='text-gray-600 mt-1'>Feedback: {sub.feedback}</p>}
                    </div>
                  ) : (
                    <div className='space-y-2'>
                      <textarea
                        value={content[a.id] || ''}
                        onChange={(e) => setContent(prev => ({ ...prev, [a.id]: e.target.value }))}
                        placeholder='Write your answer here...'
                        rows={3}
                        className='w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm'
                      />
                      <button
                        onClick={() => handleSubmit(a.id)}
                        disabled={submitting === a.id || !content[a.id]?.trim()}
                        className='bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium'
                      >
                        {submitting === a.id ? 'Submitting...' : 'Submit'}
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
