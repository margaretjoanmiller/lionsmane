import { MikroOrmModule } from '@mikro-orm/nestjs';

import { Articles } from '../../src/entities/Articles.js';
import { User } from '../../src/entities/auth/user.js';
import { Feeds } from '../../src/entities/Feeds.js';
import { Subscriptions } from '../../src/entities/Subscriptions.js';
import { UserArticles } from '../../src/entities/UserArticles.js';
import { ArticleReconciliationService } from '../../src/feeds/article-reconciliation.service.js';
import { parseArticlesFromXml } from '../../src/feeds/feeds.utils.js';
import { createTestModule } from './create-test-module.js';

describe('enclosures', () => {
  let ctx: Awaited<ReturnType<typeof createTestModule>>;

  beforeEach(async () => {
    ctx = await createTestModule({
      imports: [MikroOrmModule.forFeature([Articles])],
      providers: [ArticleReconciliationService],
    });
  });

  afterEach(async () => {
    await ctx?.close();
  });

  it.each([3_000_000_000, Number.MAX_SAFE_INTEGER])(
    'stores a size of %s and reads it back through user_articles',
    async (size) => {
      const em = ctx.orm.em.fork();
      const now = new Date();
      const user = em.create(User, {
        id: 'alice',
        name: 'alice',
        email: 'alice@example.test',
        createdAt: now,
        updatedAt: now,
      });
      const feed = em.create(Feeds, {
        title: 'Example',
        url: 'https://example.test/feed.xml',
        siteUrl: 'https://example.test',
        lastChecked: now,
        categories: [],
      });
      em.create(Subscriptions, { user, feed });
      await em.flush();

      const xml = `<rss version="2.0"><channel><title>t</title><item><guid>1</guid><pubDate>2026-12-01T00:00:00Z</pubDate><enclosure url="https://example.test/v.mp4" length="${size}" type="video/mp4"/></item></channel></rss>`;
      await ctx.inRequest(() =>
        ctx.moduleRef
          .get(ArticleReconciliationService)
          .persist(parseArticlesFromXml(xml, null, feed.id), feed.id),
      );

      const [article] = await ctx.orm.em.fork().find(UserArticles, { user: 'alice' });
      expect(article?.enclosures).toEqual([
        { url: 'https://example.test/v.mp4', mimeType: 'video/mp4', size },
      ]);
    },
  );
});
