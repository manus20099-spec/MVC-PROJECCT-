import mongoose from 'mongoose'

const connectDB = async () => {
  if (!process.env.MONGO_URI || process.env.MONGO_URI.startsWith('<')) {
    throw new Error('MONGO_URI is missing or still a placeholder')
  }
  await mongoose.connect(process.env.MONGO_URI)
  console.log('Database connected')
}

export default connectDB
