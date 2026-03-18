import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

async function seed() {
  console.log("1. Script started...");
  
  if (!MONGODB_URI) {
    console.error("❌ ERROR: MONGODB_URI is missing in .env.local");
    return;
  }

  try {
    console.log("2. Attempting to connect to MongoDB Atlas...");
    await mongoose.connect(MONGODB_URI);
    console.log("3. ✅ Connected successfully!");

    // Use a generic schema so we don't have to import the TS model
    const Movie = mongoose.models.Movie || mongoose.model('Movie', new mongoose.Schema({}, { strict: false }));

    console.log("4. Clearing old data...");
    await Movie.deleteMany({});

    console.log("5. Inserting new movies...");
    await Movie.insertMany([
      {
        title: "Interstellar",
        description: "Space exploration at its finest.",
        thumbnailUrl: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa",
        genres: ["Sci-Fi"],
        type: "MOVIE",
        featuredScore: 90
      },
      {
        title: "The Dark Knight",
        description: "The Joker takes on Batman.",
        thumbnailUrl: "https://images.unsplash.com/photo-1478720568477-152d9b164e26",
        genres: ["Action"],
        type: "MOVIE",
        featuredScore: 95
      }
    ]);

    console.log("6. ✅ Database Seeded Successfully!");
  } catch (err) {
    console.error("❌ DATABASE ERROR:", err.message);
  } finally {
    console.log("7. Closing connection...");
    await mongoose.disconnect();
    process.exit();
  }
}

seed();