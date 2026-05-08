import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/router'
import { useEffect } from 'react'

export default function Home() {
  const { data: session } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (session) router.push('/dashboard')
  }, [session, router])

  return (
    <div className='min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4'>
      <div className='text-center text-white max-w-2xl'>
        <h1 className='text-5xl font-bold mb-4'>🎓 AI Student Assistant</h1>
        <p className='text-xl text-blue-100 mb-10'>
          Your personal AI-powered tutor. Get help with courses, track grades, and chat with an intelligent tutor.
        </p>
        <div className='flex flex-col sm:flex-row gap-4 justify-center'>
          <Link
            href='/auth/login'
            className='bg-white text-blue-700 font-semibold px-8 py-3 rounded-lg hover:bg-blue-50 transition-colors'
          >
            Login
          </Link>
          <Link
            href='/auth/signup'
            className='bg-blue-500 text-white font-semibold px-8 py-3 rounded-lg border-2 border-white hover:bg-blue-400 transition-colors'
          >
            Get Started
          </Link>
        </div>
        <div className='mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left'>
          {[
            { icon: '📚', title: 'Track Courses', desc: 'View all your enrolled courses and assignments in one place.' },
            { icon: '🤖', title: 'AI Tutor', desc: 'Ask questions on math, science, programming, and more.' },
            { icon: '📊', title: 'View Grades', desc: 'Monitor your academic performance and GPA.' },
          ].map((f) => (
            <div key={f.title} className='bg-white/10 rounded-lg p-5'>
              <div className='text-3xl mb-2'>{f.icon}</div>
              <h3 className='font-bold text-lg mb-1'>{f.title}</h3>
              <p className='text-blue-100 text-sm'>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
