import 'dotenv/config'
import { ChatMistralAI } from "@langchain/mistralai"
import { HumanMessage, tool, createAgent } from 'langchain';



const model = new ChatMistralAI({
    model: "mistral-small-latest",
    apiKey: 'q3XgbgivB1GZr2ub0cvQ2teuRPXrP6KQ'
})


// An agent is a model calling tools in a loop until a given task is complete.
const agent = createAgent({
    model,
})



const response = await agent.invoke({
    messages: [
        {
            role: "user",
            content: "Calculate 5 * 9"
        }
    ]
});

console.log(response);