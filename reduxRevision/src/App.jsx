import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { decrement, decrementBy5, increment, incrementBy5 } from './redux/slices/counterSlice'
import { changeThemetoBrown, changeThemetoDark, changeThemetoLight } from './redux/slices/themeSlice'

const App = () => {

  const num = useSelector((state) => state.counter.value)
  const theme = useSelector((state) => state.theme.value)

  const dispatch = useDispatch()





  return (
    <div>
      <h1>{num}</h1>
      <h1>{theme}</h1>

      <button onClick={() => {
        dispatch(increment())
      }}>increment</button>
      <button onClick={() => {
        dispatch(decrement())
      }}>decrement</button>
      <button onClick={() => {
        dispatch(incrementBy5())
      }}>incrementBy5</button>
      <button onClick={() => {
        dispatch(decrementBy5())
      }}>decrementBy5</button>


      {/* Theme Buttons */}
      <button onClick={() => {
        dispatch(changeThemetoLight())
      }}>Light Theme</button>
      <button onClick={() => {
        dispatch(changeThemetoDark())
      }}>Dark Theme</button>
      <button onClick={() => {
        dispatch(changeThemetoBrown())
      }}>Brown Theme</button>
    </div>
  )
}

export default App
