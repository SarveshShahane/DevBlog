import { app } from './app/app.js'
import connectDB from './app/config/db.config.js'

connectDB().then(() => {
    app.listen(2000, () => {
        console.log("Server is running on port 2000")
    })
}).catch((error) => {
    console.error("Error starting server:", error)
})