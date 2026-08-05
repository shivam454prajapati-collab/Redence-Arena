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
    thumbnailUrl: {
      type: String,
      default: '',
    },
    coverImage: {
      type: String,
      default: '',
    },
    coverImageUrl: {
      type: String,
      default: '',
    },
    screenshots: {
      type: [String],
      default: [],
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
    favoritesCount: {
      type: Number,
      default: 0,
    },
    developer: {
      type: String,
      default: 'Unknown',
      trim: true,
    },
    developerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    developerName: {
      type: String,
      default: '',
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
      default: '',
    },
    gameEntryFile: {
      type: String,
      default: '',
    },
    gameFolder: {
      type: String,
      default: '',
    },
    version: {
      type: String,
      default: '1.0.0',
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'rejected', 'disabled', 'inactive', 'maintenance'],
      default: 'active',
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    trailerUrl: {
      type: String,
      default: '',
    },
    website: {
      type: String,
      default: '',
    },
    supportEmail: {
      type: String,
      default: '',
    },
    changelog: {
      type: String,
      default: '',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual sync for URL getters
gameSchema.pre('save', function (next) {
  if (this.gameEntryFile && !this.gameUrl) this.gameUrl = this.gameEntryFile;
  if (this.gameUrl && !this.gameEntryFile) this.gameEntryFile = this.gameUrl;

  if (this.thumbnailUrl && !this.thumbnail) this.thumbnail = this.thumbnailUrl;
  if (this.thumbnail && !this.thumbnailUrl) this.thumbnailUrl = this.thumbnail;

  if (this.coverImageUrl && !this.coverImage) this.coverImage = this.coverImageUrl;
  if (this.coverImage && !this.coverImageUrl) this.coverImageUrl = this.coverImage;

  next();
});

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
