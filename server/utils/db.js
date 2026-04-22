import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quotation_project'
let memoryServer

export async function connectDatabase() {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 4000,
    })
    console.log(`MongoDB connected: ${mongoose.connection.host}`)
  } catch (error) {
    console.warn(`MongoDB unavailable at ${MONGO_URI}. Falling back to in-memory database.`)
    memoryServer = await MongoMemoryServer.create()
    const memoryUri = memoryServer.getUri()
    await mongoose.connect(memoryUri)
    console.log('MongoDB connected (in-memory fallback)')
    console.warn(`Original connection error: ${error.message}`)
  }
}

export async function closeDatabase() {
  await mongoose.disconnect()
  if (memoryServer) {
    await memoryServer.stop()
  }
}
