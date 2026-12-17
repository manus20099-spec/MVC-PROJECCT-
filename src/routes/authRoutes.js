import express from 'express'
import { forgotPassword, login, resetPassword, signup } from '../controllers/authController.js'


const authRoutes = express.Router()

authRoutes.post("/login", login )
authRoutes.post("/signup", signup )


authRoutes.post("/forgot-password", forgotPassword)
authRoutes.post("/reset-password", resetPassword)


export default authRoutes