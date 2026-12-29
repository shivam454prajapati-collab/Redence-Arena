import 'dotenv/config';
import slugify from 'slugify';
import { connectDB, disconnectDB } from '../config/db.js';
import { connectRedis, disconnectRedis } from '../config/redis.js';
import { invalidateGameCache } from '../cache/gameCache.js';
import { fetchGameMonetizeGames } from '../services/gameMonetizeService.js';
import Category from '../models/Category.js';
import Game from '../models/Game.js';

const CATEGORY_ICONS = {
  Action: '⚔️',
  Adventure: '🗺️',
  Arcade: '🕹️',
  Casual: '🎲',
  Cooking: '🍳',
  Multiplayer: '👥',
  Puzzle: '🧩',
  Racing: '🏎️',
  Shooter: '🎯',
  Sports: '⚽',
  Strategy: '♟️',
};

const requestedCount = Math.max(parseInt(process.argv[2] || '100', 10) || 100, 1);
const pageSize = 100;

const run = async () => {
  try {
    await connectDB();

    const totalPages = Math.ceil(requestedCount / pageSize);
    const collected = [];
    const seenSlugs = new Set();

    for (let page = 1; page <= totalPages; page++) {
      const remaining = requestedCount - collected.length;
      const num = Math.min(remaining, pageSize);
      console.log(`📡 Fetching GameMonetize page ${page} (${num} games)...`);
      const batch = await fetchGameMonetizeGames({ num, page });

      for (const game of batch) {
        if (!seenSlugs.has(game.slug)) {
          seenSlugs.add(game.slug);
          collected.push(game);
        }
      }

      if (batch.length < num) break;
    }

    if (collected.length === 0) {
      console.log('⚠️  No games returned from GameMonetize feed.');
      return;
    }

    let inserted = 0;
    let updated = 0;
    const categoryNames = new Set();

    for (let i = 0; i < collected.length; i++) {
      const gameData = collected[i];
      categoryNames.add(gameData.category);

      const existing = await Game.findOne({ slug: gameData.slug });
      if (existing) {
        if (existing.source === 'GameMonetize') {
          await Game.updateOne(
            { _id: existing._id },
            {
              $set: {
                description: gameData.description,
                thumbnail: gameData.thumbnail,
                thumbnailUrl: gameData.thumbnailUrl,
                coverImage: gameData.coverImage,
                coverImageUrl: gameData.coverImageUrl,
                category: gameData.category,
                tags: gameData.tags,
                gameUrl: gameData.gameUrl,
                gameEntryFile: gameData.gameEntryFile,
                status: 'active',
              },
            }
          );
          updated++;
        }
      } else {
        await Game.create({
          ...gameData,
          isFeatured: i < 4,
          isTrending: i < 12,
        });
        inserted++;
      }
    }

    // Ensure categories exist and refresh accurate gameCount
    let categoriesCreated = 0;
    for (const name of categoryNames) {
      const slug = slugify(name, { lower: true, strict: true });
      const existingCat = await Category.findOne({ slug });
      const count = await Game.countDocuments({ category: name, status: 'active' });

      if (existingCat) {
        await Category.updateOne({ _id: existingCat._id }, { $set: { gameCount: count } });
      } else {
        await Category.create({
          name,
          slug,
          icon: CATEGORY_ICONS[name] || '🎮',
          description: `${name} HTML5 browser games`,
          gameCount: count,
        });
        categoriesCreated++;
      }
    }

    // Clear stale Redis cache so new games appear immediately
    try {
      await connectRedis();
      await invalidateGameCache();
      await disconnectRedis();
    } catch {
      // Redis optional during CLI import
    }

    console.log(`\n✅ GameMonetize import complete!`);
    console.log(`   Inserted: ${inserted}`);
    console.log(`   Updated:  ${updated}`);
    console.log(`   Categories added: ${categoriesCreated}`);
    console.log(`   Total active games in DB: ${await Game.countDocuments({ status: 'active' })}\n`);
  } catch (error) {
    console.error('❌ GameMonetize import failed:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
};

run();
