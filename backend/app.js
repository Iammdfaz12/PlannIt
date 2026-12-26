const express = require("express");
const cors = require("cors");
const { Task, PROGRESS, PRIORITY } = require("./models/Task");

const badRequest = (message) =>
  Object.assign(new Error(message), { status: 400, expose: true });

const isString = (value) => typeof value === "string";

// The only fields a client may set, and what counts as a valid value.
// userId is deliberately absent: it always comes from the verified token.
const FIELD_RULES = {
  category: isString,
  title: (value) => isString(value) && value.trim() !== "",
  description: isString,
  progress: (value) => PROGRESS.includes(value),
  priority: (value) => PRIORITY.includes(value),
  pinned: (value) => typeof value === "boolean",
};

const readTaskFields = (body) => {
  const fields = {};
  for (const [name, isValid] of Object.entries(FIELD_RULES)) {
    const value = body?.[name];
    if (value === undefined) continue;
    if (!isValid(value)) throw badRequest(`Invalid value for "${name}"`);
    fields[name] = value;
  }
  return fields;
};

// Express 4 does not catch rejected promises, so pass them to the error handler.
const asyncRoute = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const requireUser = (verifyToken) => async (req, res, next) => {
  const [, token] = (req.get("authorization") || "").match(/^Bearer (\S+)$/i) || [];
  if (!token) return res.status(401).json({ message: "Please sign in" });

  try {
    const { uid } = await verifyToken(token);
    if (!uid) throw new Error("Token has no uid");
    req.userId = uid;
  } catch (error) {
    console.warn("Token rejected:", error.code || error.message);
    return res.status(401).json({ message: "Please sign in again" });
  }
  next();
};

const createApp = ({ verifyToken, corsOrigin }) => {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors({ origin: corsOrigin || false }));

  // Checked before the body is parsed, so anonymous callers are rejected early
  app.use("/tasks", requireUser(verifyToken));
  app.use(express.json());

  // Get all tasks for the signed-in user
  app.get(
    "/tasks",
    asyncRoute(async (req, res) => {
      res.json(await Task.find({ userId: req.userId }));
    })
  );

  // Add new task
  app.post(
    "/tasks",
    asyncRoute(async (req, res) => {
      const fields = readTaskFields(req.body);
      if (!fields.title) throw badRequest("Title is required");
      const task = await Task.create({ ...fields, userId: req.userId });
      res.status(201).json(task);
    })
  );

  // Edit task
  app.put(
    "/tasks/:id",
    asyncRoute(async (req, res) => {
      const task = await Task.findOneAndUpdate(
        { _id: req.params.id, userId: req.userId },
        { $set: readTaskFields(req.body) },
        { returnDocument: "after", runValidators: true }
      );
      if (!task) return res.status(404).json({ message: "Task not found" });
      res.json(task);
    })
  );

  // Delete task
  app.delete(
    "/tasks/:id",
    asyncRoute(async (req, res) => {
      const task = await Task.findOneAndDelete({
        _id: req.params.id,
        userId: req.userId,
      });
      if (!task) return res.status(404).json({ message: "Task not found" });
      res.json({ message: "Task deleted" });
    })
  );

  // Toggle pin
  app.put(
    "/tasks/:id/pin",
    asyncRoute(async (req, res) => {
      const task = await Task.findOne({
        _id: req.params.id,
        userId: req.userId,
      });
      if (!task) return res.status(404).json({ message: "Task not found" });
      task.pinned = !task.pinned;
      await task.save();
      res.json(task);
    })
  );

  // Express identifies error handlers by their four arguments
  app.use((error, req, res, next) => {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid task id" });
    }
    if (error.expose && error.status >= 400 && error.status < 500) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Request failed:", error);
    res.status(500).json({ message: "Server Error" });
  });

  return app;
};

module.exports = { createApp };
