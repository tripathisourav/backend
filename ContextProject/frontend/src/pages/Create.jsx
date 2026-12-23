import React, { useContext } from 'react'
import { nanoid } from 'nanoid'
import { useForm } from 'react-hook-form'
import { recipecontext } from '../context/RecipeContext'




const Create = () => {

    const { register, handleSubmit, reset } = useForm()
    const { recipes, setRecipes } = useContext(recipecontext) 
    
    const submitHandler = (data) => {
        data.id = nanoid()
        console.log(data)

        setRecipes([...recipes, data])
        toast.success("New recipe created")
        reset(); //form reset
    }


    return (
        <form onSubmit={handleSubmit(submitHandler)}>

            <input
                className='block border-b outline-0 p-2 mt-5'
                {...register("image")}
                type="url"
                placeholder='Enter image url'
            />
            <small className='text-red-500'>
                this is how the error is shown
            </small>


            <input
                className='block border-b outline-0 p-2 mt-5'
                {...register("title")}
                type="text"
                placeholder='Recipe Title'
            />

            <input
                className='block border-b outline-0 p-2 mt-5'
                {...register("chef")}
                type="text"
                placeholder='Chef name'
            />


            <textarea
                className='block border-b outline-0 p-2 mt-5'
                {...register("desc")}
                placeholder='Recipe Description'
            ></textarea>


            <textarea
                className='block border-b outline-0 p-2 mt-5'
                {...register("Ing")}
                placeholder='Recipe Ingredients'
            ></textarea>


            <textarea
                className='block border-b outline-0 p-2 mt-5'
                {...register("Ins")}
                placeholder='Recipe Instructions'
            ></textarea>

            <select
                className='block border-b outline-0 p-2 mt-5'
                {...register("category")}
            >
                <option className='text-black' value="">Select Category</option>
                <option className='text-black' value="BreakFast">BreakFast</option>
                <option className='text-black' value="lunch">Lunch</option>
                <option className='text-black' value="supper">Supper</option>
                <option className='text-black' value="dinner">Dinner</option>
            </select>


            <button className='block mt-5 bg-zinc-900 px-4 py-2'>Save Recipe</button>

        </form>
    )
}

export default Create
