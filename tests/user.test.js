import { describe, it, expect, vi, beforeEach } from "vitest"
import request from "supertest"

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

describe("get users (pagination)", () => {
  it("default limit 10 aur page 1 ho", async () => {
    const skip = vi.fn().mockResolvedValue([{ email: "a@test.com" }])
    const limit = vi.fn().mockReturnValue({ skip })
    User.find.mockReturnValue({ limit })

    const res = await request(app).get("/api/users")

    expect(res.status).toBe(200)
    expect(res.body.data).toEqual([{ email: "a@test.com" }])
    expect(limit).toHaveBeenCalledWith(10)
    expect(skip).toHaveBeenCalledWith(0)
  })

  it("page 3 limit 2 ho to skip 4 ho", async () => {
    const skip = vi.fn().mockResolvedValue([])
    const limit = vi.fn().mockReturnValue({ skip })
    User.find.mockReturnValue({ limit })

    const res = await request(app).get("/api/users?limit=2&page=3")

    expect(res.status).toBe(200)
    expect(skip).toHaveBeenCalledWith(4) // (3 - 1) * 2
  })

  it("database error pe 400 aaye", async () => {
    User.find.mockImplementation(() => {
      throw new Error("db error")
    })

    const res = await request(app).get("/api/users")

    expect(res.status).toBe(400)
    expect(res.body.message).toBe("db error")
  })
})

describe("get all users", () => {
  it("saare users aane chahiye", async () => {
    User.find.mockResolvedValue([{ email: "a@test.com" }, { email: "b@test.com" }])

    const res = await request(app).get("/api/users/all")

    expect(res.status).toBe(200)
    expect(res.body.data.length).toBe(2)
  })

  it("error pe 400 aaye", async () => {
    User.find.mockRejectedValue(new Error("db error"))

    const res = await request(app).get("/api/users/all")

    expect(res.status).toBe(400)
  })
})

describe("update user", () => {
  it("about update ho jaye", async () => {
    const save = vi.fn().mockResolvedValue()
    const user = { username: "ali", about: "old", save }
    User.findOne.mockResolvedValue(user)

    const res = await request(app).put("/api/users/ali").send({ about: "new bio" })

    expect(res.status).toBe(200)
    expect(User.findOne).toHaveBeenCalledWith({ username: "ali" })
    expect(user.about).toBe("new bio")
    expect(save).toHaveBeenCalled()
  })

  it("save fail ho to 400 aaye", async () => {
    const save = vi.fn().mockRejectedValue(new Error("save failed"))
    User.findOne.mockResolvedValue({ username: "ali", save })

    const res = await request(app).put("/api/users/ali").send({ about: "x" })

    expect(res.status).toBe(400)
    expect(res.body.message).toBe("save failed")
  })
})
