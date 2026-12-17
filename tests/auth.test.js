import { describe, it, expect, vi, beforeEach } from "vitest"
import request from "supertest"
import jwt from "jsonwebtoken"

// asli database use nahi karni, isliye mock kar rahe hain
vi.mock("../src/db/connect.js", () => ({ default: vi.fn() }))
vi.mock("../src/models/user.js", () => {
  const User = vi.fn()
  User.findOne = vi.fn()
  User.find = vi.fn()
  return { default: User }
})

import app from "../src/app.js"
import User from "../src/models/user.js"

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(console, "log").mockImplementation(() => {})
})

describe("health api", () => {
  it("health is good aana chahiye", async () => {
    const res = await request(app).get("/api/health")

    expect(res.status).toBe(200)
    expect(res.text).toBe("health is good!")
  })
})

describe("signup api", () => {
  it("user signup ho jaye", async () => {
    const save = vi.fn().mockResolvedValue()
    User.mockImplementation(function (data) {
      Object.assign(this, data)
      this.save = save
    })

    const res = await request(app)
      .post("/api/auth/signup")
      .send({ username: "ali", email: "ali@test.com", password: "12345678" })

    expect(res.status).toBe(201)
    expect(res.body.status).toBe(true)
    expect(res.body.message).toBe("user signup successfully!")
    expect(save).toHaveBeenCalledTimes(1)
  })

  it("save fail ho to 400 aaye", async () => {
    User.mockImplementation(function () {
      this.save = vi.fn().mockRejectedValue(new Error("email is required"))
    })

    const res = await request(app).post("/api/auth/signup").send({ username: "ali" })

    expect(res.status).toBe(400)
    expect(res.body.message).toBe("email is required")
  })
})

describe("login api", () => {
  const dbUser = { _id: "123", email: "ali@test.com", password: "12345678" }

  it("sahi email password se login ho aur token mile", async () => {
    User.findOne.mockResolvedValue(dbUser)

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "ali@test.com", password: "12345678" })

    expect(res.status).toBe(200)
    expect(res.body.status).toBe(true)
    expect(res.body.message).toBe("user login successfully")

    // token verify kar rahe hain
    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET_KEY)
    expect(decoded.email).toBe("ali@test.com")
  })

  it("email na ho to error aaye", async () => {
    const res = await request(app).post("/api/auth/login").send({ password: "12345678" })

    expect(res.body.status).toBe(false)
    expect(res.body.message).toBe("email is required")
  })

  it("password 8 se kam ho to error aaye", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "ali@test.com", password: "123" })

    expect(res.body.message).toBe("password at least 8 characters")
  })

  it("user na mile to error aaye", async () => {
    User.findOne.mockResolvedValue(null)

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "no@test.com", password: "12345678" })

    expect(res.body.message).toBe("user not found")
  })

  it("password galat ho to error aaye", async () => {
    User.findOne.mockResolvedValue(dbUser)

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "ali@test.com", password: "wrongpass1" })

    expect(res.body.message).toBe("invalid password")
  })
})

describe("frontend", () => {
  it("home page khulna chahiye", async () => {
    const res = await request(app).get("/")

    expect(res.status).toBe(200)
    expect(res.text).toContain("User Management")
  })
})
