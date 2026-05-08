import React from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'

export const Navbar: React.FC = () => {
  const { data: session } = useSession()

  return (
    <nav className='bg-blue-600 text-white shadow-lg'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-between items-center h-16'>
          <Link href='/' className='flex items-center space-x-2'>
            <span className='text-2xl font-bold'>🎓 AI Tutor</span>
          </Link>

          <div className='hidden md:flex space-x-6'>
            {session ? (
              <>
                <Link href='/dashboard' className='hover:bg-blue-700 px-3 py-2 rounded'>
                  Dashboard
                </Link>
                <Link href='/courses' className='hover:bg-blue-700 px-3 py-2 rounded'>
                  Courses
                </Link>
                <Link href='/tutor' className='hover:bg-blue-700 px-3 py-2 rounded'>
                  AI Tutor
                </Link>
                <Link href='/grades' className='hover:bg-blue-700 px-3 py-2 rounded'>
                  Grades
                </Link>
                <button
                  onClick={() => signOut()}
                  className='bg-red-600 hover:bg-red-700 px-3 py-2 rounded'
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href='/auth/login' className='hover:bg-blue-700 px-3 py-2 rounded'>
                  Login
                </Link>
                <Link href='/auth/signup' className='hover:bg-blue-700 px-3 py-2 rounded'>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
