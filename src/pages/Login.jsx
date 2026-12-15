import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import BrandLogo from '../components/BrandLogo'

const ACCOUNTS_KEY = 'tasknest-accounts'

const Login = ({ onLogin }) => {
  let navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
    let trimmedEmail = email.trim().toLowerCase()

    if (!trimmedEmail || !password) {
      setError('Please enter both your email and password.')
      return
    }

    let accounts = []
    try {
      accounts = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]')
    } catch {
      accounts = []
    }

    let matched = accounts.find(
      (acc) => acc.email.toLowerCase() === trimmedEmail && acc.password === password
    )

    if (!matched) {
      setError('Invalid email or password. Please try again or create a new account.')
      return
    }

    let userObj = { name: matched.name, email: matched.email }
    localStorage.setItem('tasknest-user', JSON.stringify(userObj))
    onLogin(userObj)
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
          <span className='eyebrow'>PROJECT HUB</span>
          <h1>Keep your tasks organized in one place.</h1>
          <p>
            Manage columns, due dates, checklists, and notes for your projects without extra
            clutter.
          </p>

          <div className='mini-board' aria-hidden='true'>
            <div className='mini-col'>
              <b>To do</b>
              <i />
              <i />
            </div>
            <div className='mini-col active'>
              <b>In progress</b>
              <i />
              <i />
            </div>
            <div className='mini-col'>
              <b>Done</b>
              <i />
            </div>
          </div>
        </div>

        <div className='visual-foot'>TaskNest — Project Hub</div>
      </section>

      <section className='auth-form-side'>
        <div className='auth-form-wrap'>
          <div className='mobile-brand'>
            <BrandLogo size={30} />
            <span>TaskNest</span>
          </div>

          <span className='eyebrow'>SIGN IN</span>
          <h2>Sign in to TaskNest</h2>
          <p className='muted'>Enter your email and password to open the board.</p>

          <form className='form-stack' onSubmit={handleSubmit}>
            {error && <p className='form-error'>{error}</p>}

            <label>
              Email address
              <input
                type='email'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder='you@example.com'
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
                  placeholder='Enter your password'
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

            <button type='submit' className='primary-btn'>
              Sign in to Workspace
            </button>
          </form>

          <p className='auth-switch'>
            New to TaskNest? <Link to={'/register'}>Create an account</Link>
          </p>
        </div>
      </section>
    </div>
  )
}

export default Login
