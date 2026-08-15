import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import axios from 'axios'
import './SignIn.css'

const loginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .email('Enter a valid email address')
    .required('Email is required'),

  password: yup
    .string()
    .required('Password is required'),

  rememberMe: yup.boolean(),
})

function SignIn() {
  const [showPassword, setShowPassword] = useState(false)
  const [apiError, setApiError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(loginSchema),

    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  })

  const onSubmit = async (formData) => {
    setApiError('')
    setSuccessMessage('')

    const loginData = {
      email: formData.email.trim(),
      password: formData.password,
    }

    try {
      const response = await axios.post(
        'http://estarta-cms.runasp.net/api/auth/login',
        loginData
      )

      const responseBody = response.data

      const token =
        responseBody?.token ??
        responseBody?.accessToken ??
        responseBody?.data?.token ??
        responseBody?.data?.accessToken

      localStorage.removeItem('authToken')
      sessionStorage.removeItem('authToken')

      if (token) {
        const selectedStorage = formData.rememberMe
          ? localStorage
          : sessionStorage

        selectedStorage.setItem('authToken', token)
      }

      setSuccessMessage(responseBody?.message || 'Login successful')

      console.log('Login response:', responseBody)
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.title ||
        'Invalid email or password'

      setApiError(message)

      console.error('Login error:', error)
    }
  }

  return (
    <main className="sign-in-page">
      <section className="welcome-panel">
        <div className="welcome-content">
          <h1>
            Welcome <span>Back</span>
          </h1>

          <p>
            Sign in to access your enterprise dashboard, manage operations,
            and collaborate securely across your digital ecosystem.
          </p>
        </div>
      </section>

      <section className="form-panel">
        <div className="sign-in-card">
          <div className="form-header">
            <h2>Sign In</h2>
            <p>Enter your credentials to access your account</p>
          </div>

          <form
            className="sign-in-form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <div className="form-field">
              <label htmlFor="email">Email Address</label>

              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                autoComplete="email"
                aria-invalid={errors.email ? 'true' : 'false'}
                {...register('email')}
              />

              {errors.email && (
                <p className="field-error">{errors.email.message}</p>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="password">Password</label>

              <div className="password-input">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  aria-invalid={errors.password ? 'true' : 'false'}
                  {...register('password')}
                />

                <button
                  className="password-toggle"
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                </button>
              </div>

              {errors.password && (
                <p className="field-error">{errors.password.message}</p>
              )}
            </div>

            <div className="form-options">
              <label className="remember-option">
                <input
                  type="checkbox"
                  {...register('rememberMe')}
                />

                <span>Remember me</span>
              </label>

              <a href="/forgot-password">Can&apos;t access your account?</a>
            </div>

            {apiError && (
              <p className="form-message error-message">{apiError}</p>
            )}

            {successMessage && (
              <p className="form-message success-message">
                {successMessage}
              </p>
            )}

            <button
              className="sign-in-button"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="create-account">
            Don&apos;t have an account?{' '}
            <a href="/signup">Create an Account</a>
          </p>
        </div>
      </section>
    </main>
  )
}

export default SignIn