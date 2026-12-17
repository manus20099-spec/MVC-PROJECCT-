import User from '../models/user.js'

const getSingleUser = async (req, res) => {
  const requestedLimit = Number.parseInt(req.query.limit, 10)
  const limit = Number.isFinite(requestedLimit) ? Math.min(100, Math.max(1, requestedLimit)) : 10
  const requestedPage = Number.parseInt(req.query.page, 10)
  const page = Number.isFinite(requestedPage) ? Math.max(1, requestedPage) : 1
  try {
    const findUser = await User.find().limit(limit).skip((page - 1) * limit)
    const safeUsers = findUser.map((user) => {
      const safeUser = user.toObject ? user.toObject() : { ...user }
      delete safeUser.password
      return safeUser
    })
    return res.status(200).json({ status: true, message: 'fetch user successfully!', data: safeUsers })
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message })
  }
}

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
    const allUsers = users.map((user) => {
      const safeUser = user.toObject ? user.toObject() : { ...user }
      delete safeUser.password
      return safeUser
    })
    return res.status(200).json({ status: true, message: 'fetch user successfully!', data: allUsers })
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message })
  }
}

const updateUser = async (req, res) => {
  try {
    if (typeof req.body.about !== 'string') {
      return res.status(400).json({ status: false, message: 'about must be a string' })
    }
    const user = await User.findOne({ username: req.params.username })
    if (!user) return res.status(404).json({ status: false, message: 'user not found' })
    user.about = req.body.about
    await user.save()
    return res.status(200).json({ status: true, message: 'update user successfully!', data: user })
  } catch (error) {
    return res.status(400).json({ status: false, message: error.message })
  }
}

export { getAllUsers, getSingleUser, updateUser }
