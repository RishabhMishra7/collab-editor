const connectDB = require("../config/db");
const User = require("../models/User");
const Document = require("../models/Document");
const config = require("../config/index");

async function seed() {
  try {
    const uri =
      config.mongoUri ||
      process.env.MONGO_URI ||
      "mongodb://127.0.0.1:27017/collab-editor";

    console.log("🔗 Connecting to MongoDB...");
    await connectDB(uri);

    await User.deleteMany({});
    await Document.deleteMany({});
    console.log("🧹 Old data cleared.");

    // ✅ No manual bcrypt.hash here — let model pre-save hook handle it
    const admin = new User({
      name: "Admin",
      email: "admin@example.com",
      password: "adminpass",
      role: "admin",
    });
    const alice = new User({
      name: "Alice",
      email: "alice@example.com",
      password: "password123",
      role: "owner",
    });
    const bob = new User({
      name: "Bob",
      email: "bob@example.com",
      password: "password123",
      role: "editor",
    });

    await admin.save();
    await alice.save();
    await bob.save();

    const doc1 = new Document({
      title: "Team Plan",
      content: JSON.stringify([{ insert: "Team plan initial content\n" }]),
      owner: alice._id,
      permissions: [
        { user: alice._id, role: "owner" },
        { user: bob._id, role: "editor" },
      ],
      isPublic: false,
    });

    const doc2 = new Document({
      title: "Public Notes",
      content: JSON.stringify([{ insert: "Public notes default\n" }]),
      owner: admin._id,
      permissions: [{ user: admin._id, role: "owner" }],
      isPublic: true,
    });

    await doc1.save();
    await doc2.save();

    console.log("✅ Seed complete:");
    console.table([
      {
        Name: "Admin",
        Email: admin.email,
        Password: "adminpass",
        Role: "admin",
      },
      {
        Name: "Alice",
        Email: alice.email,
        Password: "password123",
        Role: "owner",
      },
      {
        Name: "Bob",
        Email: bob.email,
        Password: "password123",
        Role: "editor",
      },
    ]);
    console.log("Docs Created:");
    console.log("📝 Doc1 ID:", doc1._id.toString());
    console.log("📝 Doc2 ID:", doc2._id.toString());
    console.log("🎉 Done!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed error:", err.message);
    process.exit(1);
  }
}

seed();
