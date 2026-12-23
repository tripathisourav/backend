import React, { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { Link, useNavigate } from 'react-router'
import '../style/form.scss'

const Login = () => {

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const { handleLogin, loading, user } = useAuth()

  if (loading) {
    return <main><h1>Loading....</h1></main>
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const res = await handleLogin(username, password)

    console.log(res)
    navigate('/')

    setUsername("")
    setPassword("")

  }

  return (
    <main>
      <div className="form-container">
        <h1>Login</h1>

        <form onSubmit={handleSubmit}>
          <input type="text" name='username'
            onChange={(e) => {
              setUsername(e.target.value)
            }} placeholder='Enter Username' />

          <input type="password" name='password'
            onChange={(e) => {
              setPassword(e.target.value)
            }} placeholder='Enter Password' />


            <button className='button primary-button'>Login</button>
        </form>

        <p>Don't have an account <Link className='toggleAuthForm' to='/register'>register</Link></p>
      </div>
    </main>
  )
}

export default Login
