import express from 'express'
import {getAllUsers,
getSingleUser,
updateUser} from '../controllers/userController.js'

const userRoutes = express.Router()

userRoutes.get("/", getSingleUser )
userRoutes.get("/all", getAllUsers )
userRoutes.put("/:username", updateUser )



export default userRoutes