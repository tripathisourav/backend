import React from 'react'
import Mainroutes from './routes/Mainroutes'
import Navbar from './components/Navbar'

const App = () => {
  return (
    <div className='py-5 px-[10%] bg-gray-700 text-white font-thin w-screen h-screen'>
      <Navbar />
      <Mainroutes />
    </div>
  )
}

export default App
