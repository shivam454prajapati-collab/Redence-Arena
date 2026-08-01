import mongoose from 'mongoose';

const gameSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    gameId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Game',
      required: true,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    duration: {
      type: Number, // seconds
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

gameSessionSchema.index({ userId: 1, startedAt: -1 });
gameSessionSchema.index({ gameId: 1 });

const GameSession = mongoose.model('GameSession', gameSessionSchema);
export default GameSession;
