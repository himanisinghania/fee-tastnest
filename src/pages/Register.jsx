import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import BrandLogo from '../components/BrandLogo'

const ACCOUNTS_KEY = 'tasknest-accounts'

const Register = ({ onRegister }) => {
  let navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  function handleShowPassword() {
    if (showPassword === false) {
      setShowPassword(true)
    } else {
      setShowPassword(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    let cleanName = name.trim()
    let cleanEmail = email.trim().toLowerCase()

    if (!cleanName) {
      setError('Please enter your full name.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    let accounts = []
    try {
      accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]')
    } catch {
      accounts = []
    }

    let updatedAccounts = [
      ...accounts.filter((acc) => acc.email.toLowerCase() !== cleanEmail),
      { name: cleanName, email: cleanEmail, password },
    ]
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updatedAccounts))

    let userObj = { name: cleanName, email: cleanEmail }
    localStorage.setItem('tasknest-user', JSON.stringify(userObj))
    onRegister(userObj)
    navigate('/board')
  }

  return (
    <div className='auth-page'>
      <section className='auth-visual'>
        <div className='visual-top'>
          <BrandLogo light size={54} />
          <span>TaskNest</span>
        </div>

        <div className='visual-copy'>
          <span className='eyebrow'>NEW ACCOUNT</span>
          <h1>Set up your project board in a few seconds.</h1>
          <p>
            Track tasks across To Do, In Progress, and Done with everything saved locally in your
            browser.
          </p>

          <div className='quote-card'>
            <p>Simple columns, checklists, and due dates to stay on top of your work.</p>
            <small>TaskNest Kanban Board</small>
          </div>
        </div>

        <div className='visual-foot'>Saved locally in browser storage</div>
      </section>

      <section className='auth-form-side'>
        <div className='auth-form-wrap'>
          <div className='mobile-brand'>
            <BrandLogo size={30} />
            <span>TaskNest</span>
          </div>

          <span className='eyebrow'>CREATE ACCOUNT</span>
          <h2>Create your account</h2>
          <p className='muted'>Sign up to start adding tasks and columns.</p>

          <form className='form-stack' onSubmit={handleSubmit}>
            {error && <p className='form-error'>{error}</p>}

            <label>
              Full name
              <input
                type='text'
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder='Alex Morgan'
                required
              />
            </label>

            <label>
              Email address
              <input
                type='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder='alex@example.com'
                required
              />
            </label>

            <label>
              Password
              <div className='password-wrap'>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder='At least 6 characters'
                  required
                />
                <button
                  type='button'
                  className='show-password'
                  onClick={handleShowPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </label>

            <label>
              Confirm password
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder='Re-enter password'
                required
              />
            </label>

            <button type='submit' className='primary-btn'>
              Create Workspace Account
            </button>
          </form>

          <p className='auth-switch'>
            Already have an account? <Link to={'/login'}>Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  )
}

export default Register
