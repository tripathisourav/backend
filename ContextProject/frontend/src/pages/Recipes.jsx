import React, { useContext } from 'react'
import { recipecontext } from '../context/RecipeContext'
import RecipeCard from '../components/RecipeCard';

const Recipes = () => {
    const { recipes } = useContext(recipecontext)
    console.log(recipes);
    

    const renderRecipes = recipes.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe}/>
    ))

    return (
        <div>
            <h1>Recipes</h1>
            {renderRecipes}
        </div>
    )
}

export default Recipes
