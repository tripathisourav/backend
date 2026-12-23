import { createContext, useState } from "react";

export const recipecontext = createContext()

const RecipeContext = ({ children }) => {
    const [recipes, setRecipes] = useState([])
    console.log(recipes);
    
    

    return (
        <recipecontext.Provider value={{recipes, setRecipes}}>
            {children}
        </recipecontext.Provider>
    )
}


export default RecipeContext