const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const mongoose = require("mongoose");
const connectDB = require("./dbs/database.js");
const User = require("./models/user.js");

const sampleDevelopers = [
  {
    firstName: "Maya",
    lastName: "Chen",
    emailId: "maya.chen@example.com",
    age: 27,
    gender: "female",
    about: "Frontend developer focused on accessible interfaces and design systems. I enjoy making complex workflows feel clear and calm.",
    skills: ["React", "TypeScript", "Accessibility", "CSS"],
  },
  {
    firstName: "Mateo",
    lastName: "Rivera",
    emailId: "mateo.rivera@example.com",
    age: 31,
    gender: "male",
    about: "Backend engineer working on reliable APIs and event-driven systems. Usually learning something new about databases.",
    skills: ["Node.js", "Express", "MongoDB", "Redis"],
  },
  {
    firstName: "Priya",
    lastName: "Nair",
    emailId: "priya.nair@example.com",
    age: 25,
    gender: "female",
    about: "Full-stack developer who likes turning small product ideas into useful tools. Open to pairing and thoughtful code reviews.",
    skills: ["JavaScript", "React", "Node.js", "Figma"],
  },
  {
    firstName: "Omar",
    lastName: "Haddad",
    emailId: "omar.haddad@example.com",
    age: 29,
    gender: "male",
    about: "I build cloud services and automation for teams. Interested in observability, simple deployment workflows, and good docs.",
    skills: ["AWS", "Docker", "Python", "PostgreSQL"],
  },
  {
    firstName: "Elena",
    lastName: "Petrova",
    emailId: "elena.petrova@example.com",
    age: 28,
    gender: "female",
    about: "Mobile developer with a soft spot for polished details and fast apps. Happy to exchange ideas about testing and UI architecture.",
    skills: ["React Native", "Expo", "Jest", "GraphQL"],
  },
  {
    firstName: "Luca",
    lastName: "Bianchi",
    emailId: "luca.bianchi@example.com",
    age: 33,
    gender: "male",
    about: "Software engineer working across APIs and developer tooling. I value readable code and steady collaboration.",
    skills: ["Go", "Kubernetes", "REST APIs", "Git"],
  },
  {
    firstName: "Aisha",
    lastName: "Rahman",
    emailId: "aisha.rahman@example.com",
    age: 26,
    gender: "female",
    about: "Data engineer interested in useful analytics and clean pipelines. I like sharing practical lessons from projects.",
    skills: ["Python", "SQL", "Airflow", "dbt"],
  },
  {
    firstName: "Noah",
    lastName: "Williams",
    emailId: "noah.williams@example.com",
    age: 30,
    gender: "male",
    about: "I work on developer experience and internal platforms. Always interested in making the path from idea to release smoother.",
    skills: ["TypeScript", "CI/CD", "Vite", "Open source"],
  },
];

const seedUsers = async () => {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_SAMPLE_DATA !== "true") {
    throw new Error("Sample data is disabled in production. Set ALLOW_SAMPLE_DATA=true to run this command intentionally.");
  }

  await connectDB();
  let addedCount = 0;

  for (const developer of sampleDevelopers) {
    const existingUser = await User.findOne({ emailId: developer.emailId });
    if (existingUser) continue;

    const password = `${crypto.randomBytes(24).toString("hex")}Aa1!`;
    const passwordHash = await bcrypt.hash(password, 10);
    await new User({ ...developer, password: passwordHash }).save();
    addedCount += 1;
  }

  console.log(`Added ${addedCount} sample developer profiles.`);
};

seedUsers()
  .catch((err) => {
    console.error("Could not add sample data:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
