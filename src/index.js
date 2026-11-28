import express from "express";
import Redis from "ioredis";

const app=express()

app.use(express.json())

const redis=new Redis(process.env.REDIS_URL || "redis://localhost:6379")


const QUEUE_KEY="queue:emails"

app.post("/emails", async (req, res) => {
  const jop = {
    to: req.body.to,
    subject: req.body.subject,
    body: req.body.body,
    CreatedAt: new Date().toISOString(),
  }
  await redis.lpush(QUEUE_KEY, JSON.stringify(jop))
  res.json({ message: "Email added to queue" });

});


app.get("/emails", async (req, res) => {
  const Rowjob = await redis.rpop(QUEUE_KEY);
  if (!Rowjob) {
    return res.status(404).json({ error: "No emails in queue" });
  }
  const job = JSON.parse(Rowjob);
  res.json(job);
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
