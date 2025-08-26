import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function cleanupSlugs() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/DevBlog');
    console.log('Connected to MongoDB');
    
    try {
      await mongoose.connection.db.collection('posts').dropIndex('slug_1');
      console.log('Dropped existing slug index');
    } catch (e) {
      console.log('No existing slug index to drop or error:', e.message);
    }
    
    const result = await mongoose.connection.db.collection('posts').deleteMany({ 
      $or: [
        { slug: null }, 
        { slug: { $exists: false } }
      ]
    });
    console.log('Deleted', result.deletedCount, 'posts with null/missing slugs');
    
    await mongoose.disconnect();
    console.log('Cleanup completed successfully');
  } catch (error) {
    console.error('Error during cleanup:', error.message);
    process.exit(1);
  }
}

cleanupSlugs();
