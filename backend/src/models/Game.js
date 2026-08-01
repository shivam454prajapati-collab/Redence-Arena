import mongoose from 'mongoose';
import slugify from 'slugify';

const gameSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      default: '',
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    thumbnail: {
      type: String,
      default: '',
    },
    coverImage: {
      type: String,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    plays: {
      type: Number,
      default: 0,
    },
    developer: {
      type: String,
      default: 'Unknown',
      trim: true,
    },
    provider: {
      type: String,
      enum: ['self', 'external'],
      default: 'self',
    },
    source: {
      type: String,
      default: 'Redence Arena',
    },
    gameUrl: {
      type: String,
      required: [true, 'Game URL is required'],
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'maintenance'],
      default: 'active',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Auto-generate slug from title
gameSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

// Indexes for performance
gameSchema.index({ category: 1 });
gameSchema.index({ status: 1 });
gameSchema.index({ isTrending: 1, plays: -1 });
gameSchema.index({ rating: -1 });
gameSchema.index({ createdAt: -1 });
gameSchema.index({ title: 'text', description: 'text', tags: 'text' });

const Game = mongoose.model('Game', gameSchema);
export default Game;
