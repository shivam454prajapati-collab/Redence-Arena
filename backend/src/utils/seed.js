import 'dotenv/config';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDB } from '../config/db.js';
import { redis, connectRedis } from '../config/redis.js';
import Category from '../models/Category.js';
import Game from '../models/Game.js';
import User from '../models/User.js';

const categories = [
  { name: 'Action', icon: '⚔️', description: 'Fast-paced action games' },
  { name: 'Adventure', icon: '🗺️', description: 'Explore vast worlds' },
  { name: 'Puzzle', icon: '🧩', description: 'Train your brain' },
  { name: 'Racing', icon: '🏎️', description: 'Speed and adrenaline' },
  { name: 'Sports', icon: '⚽', description: 'Classic sports games' },
  { name: 'Arcade', icon: '🕹️', description: 'Classic arcade fun' },
  { name: 'Strategy', icon: '♟️', description: 'Think before you play' },
  { name: 'Shooter', icon: '🎯', description: 'Aim and fire' },
];

const games = [
  {
    title: '2048',
    description: 'Join the numbers and get to the 2048 tile! A classic number puzzle game that will keep you hooked for hours.',
    thumbnail: 'https://play-lh.googleusercontent.com/yQfRWkICFYNFHE2PQZW0bF3-nENBIzKFN4AyeCkBm1OFjSmVv5ywgpHWFxAhJZ7G1o=w240-h480-rw',
    coverImage: 'https://play-lh.googleusercontent.com/yQfRWkICFYNFHE2PQZW0bF3-nENBIzKFN4AyeCkBm1OFjSmVv5ywgpHWFxAhJZ7G1o=w240-h480-rw',
    category: 'Puzzle',
    tags: ['puzzle', 'numbers', 'classic', 'brain'],
    developer: 'Gabriele Cirulli',
    gameUrl: 'https://play2048.co/',
    rating: 4.7,
    plays: 15200,
    isFeatured: true,
    isTrending: true,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-01-15T10:00:00Z'),
  },
  {
    title: 'Snake Game',
    description: 'The legendary snake game! Eat food, grow longer, and avoid hitting yourself. A timeless classic.',
    thumbnail: 'https://www.google.com/logos/fnbx/snake_arcade/v17/cta_og_image.png',
    coverImage: 'https://www.google.com/logos/fnbx/snake_arcade/v17/cta_og_image.png',
    category: 'Arcade',
    tags: ['snake', 'classic', 'arcade', 'retro'],
    developer: 'Redence Arena',
    gameUrl: 'https://playsnake.org/',
    rating: 4.5,
    plays: 9800,
    isFeatured: false,
    isTrending: true,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-02-01T10:00:00Z'),
  },
  {
    title: 'Tetris Online',
    description: 'The legendary block puzzle game. Stack tetrominoes, clear lines, and beat your high score!',
    thumbnail: 'https://static.vecteezy.com/system/resources/previews/009/397/789/original/tetris-game-3d-icon-png.png',
    coverImage: 'https://static.vecteezy.com/system/resources/previews/009/397/789/original/tetris-game-3d-icon-png.png',
    category: 'Puzzle',
    tags: ['tetris', 'blocks', 'puzzle', 'classic'],
    developer: 'Tetris Studios',
    gameUrl: 'https://tetris.com/play-tetris/',
    rating: 4.8,
    plays: 22500,
    isFeatured: true,
    isTrending: true,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-02-15T10:00:00Z'),
  },
  {
    title: 'Chess Online',
    description: 'Play chess against the computer or challenge friends. Test your strategic thinking with the ultimate mind game.',
    thumbnail: 'https://images.chesscomfiles.com/uploads/v1/images_users/tiny_mce/ChessCom_Developer/phpGFdV6M.png',
    coverImage: 'https://images.chesscomfiles.com/uploads/v1/images_users/tiny_mce/ChessCom_Developer/phpGFdV6M.png',
    category: 'Strategy',
    tags: ['chess', 'strategy', 'board', 'classic'],
    developer: 'Chess.com',
    gameUrl: 'https://www.chess.com/play/computer',
    rating: 4.9,
    plays: 31000,
    isFeatured: true,
    isTrending: false,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-03-01T10:00:00Z'),
  },
  {
    title: 'Pac-Man',
    description: 'The original arcade legend returns! Navigate mazes, eat pellets, and avoid the ghosts in this timeless classic.',
    thumbnail: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Pac-Man-Arcade.jpg/800px-Pac-Man-Arcade.jpg',
    coverImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0a/Pac-Man-Arcade.jpg/800px-Pac-Man-Arcade.jpg',
    category: 'Arcade',
    tags: ['pacman', 'arcade', 'retro', 'classic', 'maze'],
    developer: 'Bandai Namco',
    gameUrl: 'https://www.google.com/logos/fnbx/pac_man/v4/pac-man.html',
    rating: 4.6,
    plays: 18700,
    isFeatured: false,
    isTrending: true,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-03-20T10:00:00Z'),
  },
  {
    title: 'Flappy Bird',
    description: 'Navigate a bird through a series of pipes without hitting them. Simple to learn, impossible to master!',
    thumbnail: 'https://upload.wikimedia.org/wikipedia/en/0/0a/Flappy_bird_nes.jpg',
    coverImage: 'https://upload.wikimedia.org/wikipedia/en/0/0a/Flappy_bird_nes.jpg',
    category: 'Arcade',
    tags: ['flappy', 'bird', 'arcade', 'endless', 'tap'],
    developer: 'Dong Nguyen',
    gameUrl: 'https://flappybird.io/',
    rating: 4.2,
    plays: 12300,
    isFeatured: false,
    isTrending: false,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-04-10T10:00:00Z'),
  },
  {
    title: 'Minesweeper',
    description: 'Find all mines without detonating any of them. A classic puzzle game of logic and deduction.',
    thumbnail: 'https://upload.wikimedia.org/wikipedia/en/e/e9/Minesweeper_official_xp.PNG',
    coverImage: 'https://upload.wikimedia.org/wikipedia/en/e/e9/Minesweeper_official_xp.PNG',
    category: 'Puzzle',
    tags: ['minesweeper', 'puzzle', 'classic', 'logic'],
    developer: 'Microsoft',
    gameUrl: 'https://minesweeperonline.com/',
    rating: 4.4,
    plays: 8900,
    isFeatured: false,
    isTrending: false,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-04-25T10:00:00Z'),
  },
  {
    title: 'Cookie Clicker',
    description: 'Click cookies to produce more cookies. An addicting idle incremental game that will consume your time!',
    thumbnail: 'https://orteil.dashnet.org/cookieclicker/img/favicon.ico',
    coverImage: 'https://orteil.dashnet.org/cookieclicker/img/favicon.ico',
    category: 'Arcade',
    tags: ['idle', 'clicker', 'cookie', 'incremental'],
    developer: 'Orteil',
    gameUrl: 'https://orteil.dashnet.org/cookieclicker/',
    rating: 4.3,
    plays: 27600,
    isFeatured: false,
    isTrending: true,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-05-12T10:00:00Z'),
  },
  {
    title: 'Sudoku Master',
    description: 'The classic number placement puzzle. Fill the 9×9 grid with digits so each row, column, and box contains all numbers.',
    thumbnail: 'https://play-lh.googleusercontent.com/4B0RalP7s_nYCxBZ3KKedkVSWaZv9WVvnLnLfC89FO3eqJJkB43gSM-Sb7D5D4OA7g=w240-h480-rw',
    coverImage: 'https://play-lh.googleusercontent.com/4B0RalP7s_nYCxBZ3KKedkVSWaZv9WVvnLnLfC89FO3eqJJkB43gSM-Sb7D5D4OA7g=w240-h480-rw',
    category: 'Puzzle',
    tags: ['sudoku', 'numbers', 'puzzle', 'brain', 'logic'],
    developer: 'Puzzle Labs',
    gameUrl: 'https://sudoku.com/',
    rating: 4.5,
    plays: 11400,
    isFeatured: false,
    isTrending: false,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-06-01T10:00:00Z'),
  },
  {
    title: 'Agar.io',
    description: 'Grow your cell by eating smaller cells while avoiding bigger ones. A massively popular multiplayer IO game!',
    thumbnail: 'https://agario.miniclippt.com/assets/img/social-icon.jpg',
    coverImage: 'https://agario.miniclippt.com/assets/img/social-icon.jpg',
    category: 'Action',
    tags: ['io', 'multiplayer', 'action', 'strategy', 'competitive'],
    developer: 'Miniclip',
    gameUrl: 'https://agar.io/',
    rating: 4.6,
    plays: 45000,
    isFeatured: true,
    isTrending: true,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-06-18T10:00:00Z'),
  },
  {
    title: 'Slither.io',
    description: 'Control a snake, eat glowing orbs, and grow as long as possible. Avoid other snakes and become the biggest!',
    thumbnail: 'https://slither.io/img/logo.png',
    coverImage: 'https://slither.io/img/logo.png',
    category: 'Action',
    tags: ['io', 'snake', 'multiplayer', 'action'],
    developer: 'Steve Howse',
    gameUrl: 'https://slither.io/',
    rating: 4.4,
    plays: 38200,
    isFeatured: false,
    isTrending: true,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-07-05T10:00:00Z'),
  },
  {
    title: 'Run 3',
    description: 'Run through space tunnels, jump over gaps and survive as long as you can in this endless runner!',
    thumbnail: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR-aUU5jd0XZFOVr3aOt3bFOJCMdF5rjWPjvg&usqp=CAU',
    coverImage: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR-aUU5jd0XZFOVr3aOt3bFOJCMdF5rjWPjvg&usqp=CAU',
    category: 'Adventure',
    tags: ['runner', 'endless', 'space', 'adventure'],
    developer: 'Player 03',
    gameUrl: 'https://www.coolmathgames.com/0-run-3',
    rating: 4.5,
    plays: 19800,
    isFeatured: false,
    isTrending: false,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-08-01T10:00:00Z'),
  },
  {
    title: 'Deadshot.io',
    description: 'A fast-paced competitive multiplayer first-person shooter (FPS) IO game. Pick your class, select your weapon, and compete in action-packed arena combat!',
    thumbnail: 'https://images.igdb.com/igdb/image/upload/t_720p/co5z8n.jpg',
    coverImage: 'https://images.igdb.com/igdb/image/upload/t_720p/co5z8n.jpg',
    category: 'Shooter',
    tags: ['deadshot', 'fps', 'shooter', 'io', 'multiplayer', 'action', 'arena'],
    developer: 'Poing Studios',
    gameUrl: 'https://deadshot.io/',
    rating: 4.8,
    plays: 34200,
    isFeatured: true,
    isTrending: true,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-09-14T10:00:00Z'),
  },
  {
    title: 'ev.io',
    description: 'A futuristic sci-fi multiplayer first-person shooter (FPS) browser game. Battle opponents with sci-fi weapons, teleports, triple jumps, and abilities in fast-paced arena combat!',
    thumbnail: 'https://images.igdb.com/igdb/image/upload/t_720p/co49wy.jpg',
    coverImage: 'https://images.igdb.com/igdb/image/upload/t_720p/co49wy.jpg',
    category: 'Shooter',
    tags: ['ev.io', 'fps', 'shooter', 'io', 'multiplayer', 'scifi', 'action', 'arena'],
    developer: 'Addicting Games',
    gameUrl: 'https://ev.io/',
    rating: 4.7,
    plays: 28500,
    isFeatured: true,
    isTrending: true,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-10-02T10:00:00Z'),
  },
  {
    title: 'SmashKarts.io',
    description: 'A fast-paced 3D multiplayer kart battle game! Drive your kart, pick up weapons, blow up rival karts, and customize your character to dominate the battle arena.',
    thumbnail: 'https://images.igdb.com/igdb/image/upload/t_720p/co6527.jpg',
    coverImage: 'https://images.igdb.com/igdb/image/upload/t_720p/co6527.jpg',
    category: 'Racing',
    tags: ['smashkarts', 'racing', 'kart', 'io', 'multiplayer', 'action', 'arena', '3d'],
    developer: 'Tall Team',
    gameUrl: 'https://smashkarts.io/',
    rating: 4.8,
    plays: 42100,
    isFeatured: true,
    isTrending: true,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-11-15T10:00:00Z'),
  },
  {
    title: 'Subway Surfers',
    description: 'Dash as fast as you can through subway tracks! Dodge oncoming trains, run from the grumpy inspector and his dog, and collect coins in this world-famous endless runner.',
    thumbnail: 'https://images.igdb.com/igdb/image/upload/t_720p/co24ef.jpg',
    coverImage: 'https://images.igdb.com/igdb/image/upload/t_720p/co24ef.jpg',
    category: 'Arcade',
    tags: ['subwaysurfers', 'runner', 'endless', 'arcade', 'action', '3d'],
    developer: 'SYBO Games & Kiloo',
    gameUrl: 'https://subwaysurfers76.github.io/',
    rating: 4.9,
    plays: 58000,
    isFeatured: true,
    isTrending: true,
    provider: 'self',
    source: 'Redence Arena',
    status: 'active',
    createdAt: new Date('2024-12-01T10:00:00Z'),
  },
];

const seed = async () => {
  try {
    await connectDB();
    await connectRedis();
    await redis.flushdb().catch(() => {});

    // Clear categories
    await Category.deleteMany({});
    console.log('🗑️  Cleared categories');

    // Delete only default seed games (games without developerId), keeping custom deployed games safe
    await Game.deleteMany({ developerId: null });
    console.log('🗑️  Cleared default seed games (user/developer deployed games preserved)');

    // Seed categories
    for (const cat of categories) {
      await Category.create(cat);
    }
    console.log(`✅ Seeded ${categories.length} categories`);

    // Seed default games using upsert to preserve createdAt if already exists
    for (const gameData of games) {
      const existing = await Game.findOne({ title: gameData.title, developerId: null });
      if (existing) {
        // Keep original createdAt
        const { createdAt, ...updateData } = gameData;
        await Game.updateOne({ _id: existing._id }, updateData);
      } else {
        await Game.create(gameData);
      }
    }
    console.log(`✅ Seeded ${games.length} default games`);

    // Create admin user
    const adminExists = await User.findOne({ email: 'admin@redencearena.com' });
    if (!adminExists) {
      await User.create({
        name: 'Admin',
        email: 'admin@redencearena.com',
        password: 'Admin@1234',
        role: 'admin',
      });
      console.log('✅ Created admin user: admin@redencearena.com / Admin@1234');
    }

    console.log('\n🎮 Seed completed successfully!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

seed();
