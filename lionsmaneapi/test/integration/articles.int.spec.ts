import { NotFoundError } from '@mikro-orm/core';

import { ArticlesModule } from '../../src/articles/articles.module.js';
import { ArticlesService, ArticleStatusFilter } from '../../src/articles/articles.service.js';
import { Subscriptions } from '../../src/entities/Subscriptions.js';
import { ArticlesFactory } from '../factories/articles.factory.js';
import { FeedsFactory } from '../factories/feeds.factory.js';
import { FoldersFactory } from '../factories/folders.factory.js';
import { SubscriptionsFactory } from '../factories/subscriptions.factory.js';
import { UserFactory } from '../factories/user.factory.js';
import { createTestModule } from './create-test-module.js';

describe('ArticlesService', () => {
  let ctx: Awaited<ReturnType<typeof createTestModule>>;
  let service: ArticlesService;

  beforeEach(async () => {
    ctx = await createTestModule({ imports: [ArticlesModule] });
    service = ctx.moduleRef.get(ArticlesService);
  });

  afterEach(async () => {
    await ctx?.close();
  });

  it('gets the right number of articles', async () => {
    const em = ctx.orm.em.fork();
    const u1 = await new UserFactory(em).createOne();

    const feed = await new FeedsFactory(em).createOne();

    await new ArticlesFactory(em).each((art) => (art.feed = feed)).create(15);

    await em.insert(Subscriptions, {
      user: u1,
      feed,
    });

    const page1 = await ctx.inRequest(() => service.getArticles(u1.id, {}));
    expect(page1.articles).toHaveLength(10);
    expect(page1.cursor).toBeTruthy();

    const page2 = await ctx.inRequest(() =>
      service.getArticles(u1.id, { cursor: page1.cursor ?? undefined }),
    );
    expect(page2.articles).toHaveLength(5);
    expect(page2.cursor).toBeNull();
  });

  it("doesn't allow a user to read someone else's feed's posts", async () => {
    const em = ctx.orm.em.fork();
    const u1 = await new UserFactory(em).createOne();
    const u2 = await new UserFactory(em).createOne();

    const feed = await new FeedsFactory(em).createOne();

    const arts = await new ArticlesFactory(em).each((a) => (a.feed = feed)).create(5);

    await em.insert(Subscriptions, {
      user: u1,
      feed,
    });

    await expect(() =>
      ctx.inRequest(() => service.getArticle(arts.at(0)!.id, u2.id)),
    ).rejects.toThrow(NotFoundError);

    const au1 = await ctx.inRequest(() => service.getArticle(arts.at(0)!.id, u1.id));
    expect(au1.id).toBe(arts.at(0)!.id);

    await expect(() =>
      ctx.inRequest(() => service.getArticles(u2.id, { feedId: feed.id })),
    ).rejects.toThrow(NotFoundError);

    const artsu1 = await ctx.inRequest(() => service.getArticles(u1.id, { feedId: feed.id }));
    expect(artsu1.articles).toHaveLength(5);
  });

  it('lists a truncated excerpt instead of the full text', async () => {
    const em = ctx.orm.em.fork();
    const u1 = await new UserFactory(em).createOne();
    const feed = await new FeedsFactory(em).createOne();

    await new ArticlesFactory(em)
      .each((art) => {
        art.feed = feed;
        art.readableText = `\n  ${'a'.repeat(1000)}`;
      })
      .createOne();
    await em.insert(Subscriptions, { user: u1, feed });

    const { articles } = await ctx.inRequest(() => service.getArticles(u1.id, {}));

    expect(articles.at(0)?.excerpt).toMatch(/^a{290,300}$/);
    expect(articles.at(0)?.readableText).toBeUndefined();
  });

  it('finds an article based on full text search', async () => {
    const em = ctx.orm.em.fork();
    const u1 = await new UserFactory(em).createOne();

    const feed = await new FeedsFactory(em).createOne();

    await new ArticlesFactory(em)
      .each((art) => {
        art.feed = feed;
        art.readableText = 'Blah blah blah';
      })
      .create(15);
    await new ArticlesFactory(em)
      .each((art) => {
        art.feed = feed;
        art.readableText = 'Gandalf should be nicer to Pippin';
      })
      .createOne();

    await em.insert(Subscriptions, {
      user: u1,
      feed,
    });

    const pages = await ctx.inRequest(() => service.searchArticles('Gandalf', u1.id, undefined));

    expect(pages.articles).toHaveLength(1);
  });

  describe('search syntax', () => {
    const search = async (query: string) => {
      const em = ctx.orm.em.fork();
      const user = await new UserFactory(em).createOne();
      const feed = await new FeedsFactory(em).createOne();
      const articles = [
        { title: 'Wizard news', description: null, readableText: 'Gandalf met Pippin' },
        { title: null, description: '<p class="fancy">Pippin sings</p>', readableText: 'A song' },
        { title: 'Hobbits', description: null, readableText: 'Pippin met Gandalf' },
      ];
      for (const article of articles) {
        // oxlint-disable-next-line no-await-in-loop
        await new ArticlesFactory(em).createOne({ ...article, feed });
      }
      await em.insert(Subscriptions, { user, feed });

      const found = await ctx.inRequest(() => service.searchArticles(query, user.id));
      return found.articles.map((a) => a.title ?? 'untitled').toSorted();
    };

    it.each([
      ['a title', 'wizard', ['Wizard news']],
      ['a description, without a title', 'sings', ['untitled']],
      ['words across fields', 'hobbits gandalf', ['Hobbits']],
      ['an exact phrase', '"met pippin"', ['Wizard news']],
      ['either word', 'wizard or hobbits', ['Hobbits', 'Wizard news']],
      ['an exclusion', 'pippin -gandalf', ['untitled']],
      ['no html markup', 'fancy', []],
      ['malformed syntax', '"met pippin & (', ['Wizard news']],
    ])('matches %s', async (_name, query, expected) => {
      expect(await search(query)).toEqual(expected);
    });

    it('pages through results', async () => {
      const em = ctx.orm.em.fork();
      const user = await new UserFactory(em).createOne();
      const feed = await new FeedsFactory(em).createOne();
      await new ArticlesFactory(em).create(3, { title: 'Wizard', feed });
      await em.insert(Subscriptions, { user, feed });

      const first = await ctx.inRequest(() =>
        service.searchArticles('wizard', user.id, undefined, 2),
      );
      const second = await ctx.inRequest(() =>
        service.searchArticles('wizard', user.id, first.cursor!, 2),
      );

      const ids = [...first.articles, ...second.articles].map((a) => a.id);
      expect(first.articles).toHaveLength(2);
      expect(new Set(ids).size).toBe(3);
      expect(second.cursor).toBeNull();
    });
  });

  it('marks all user articles as read', async () => {
    const em = ctx.orm.em.fork();
    const u1 = await new UserFactory(em).createOne();
    const u2 = await new UserFactory(em).createOne();
    const feed = await new FeedsFactory(em).createOne();

    await new ArticlesFactory(em)
      .each((art) => {
        art.feed = feed;
      })
      .create(25);
    await em.insert(Subscriptions, { user: u1, feed });
    await em.insert(Subscriptions, { user: u2, feed });

    await ctx.inRequest(() => service.markAllAsRead(u1.id));

    const { articles: u1Arts } = await ctx.inRequest(() =>
      service.getArticles(u1.id, { status: ArticleStatusFilter.Read, length: 25 }),
    );
    expect(u1Arts).toHaveLength(25);

    const { articles: u2Arts } = await ctx.inRequest(() =>
      service.getArticles(u2.id, { status: ArticleStatusFilter.Unread, length: 25 }),
    );
    expect(u2Arts).toHaveLength(25);
  });

  describe('markAllAsRead scoping', () => {
    it('marks only the given feed as read and leaves other subscribed feeds unread', async () => {
      const em = ctx.orm.em.fork();
      const u1 = await new UserFactory(em).createOne();
      const f1 = await new FeedsFactory(em).createOne();
      const f2 = await new FeedsFactory(em).createOne();

      await new ArticlesFactory(em)
        .each((art) => {
          art.feed = f1;
        })
        .create(25);
      await new ArticlesFactory(em)
        .each((art) => {
          art.feed = f2;
        })
        .create(25);
      await em.insert(Subscriptions, { user: u1, feed: f1 });
      await em.insert(Subscriptions, { user: u1, feed: f2 });

      await ctx.inRequest(() => service.markAllAsRead(u1.id, f1.id));
      const { articles } = await ctx.inRequest(() =>
        service.getArticles(u1.id, {
          feedId: f2.id,
          status: ArticleStatusFilter.Unread,
          length: 25,
        }),
      );
      expect(articles).toHaveLength(25);
      const { articles: readArts } = await ctx.inRequest(() =>
        service.getArticles(u1.id, {
          feedId: f1.id,
          status: ArticleStatusFilter.Read,
          length: 25,
        }),
      );
      expect(readArts).toHaveLength(25);
    });

    it('throws NotFoundError for an existing feed the user is not subscribed to', async () => {
      const em = ctx.orm.em.fork();
      const u1 = await new UserFactory(em).createOne();
      const f1 = await new FeedsFactory(em).createOne();
      const f2 = await new FeedsFactory(em).createOne();

      await new ArticlesFactory(em)
        .each((art) => {
          art.feed = f1;
        })
        .create(25);
      await new ArticlesFactory(em)
        .each((art) => {
          art.feed = f2;
        })
        .create(25);
      await em.insert(Subscriptions, { user: u1, feed: f1 });

      await expect(() => ctx.inRequest(() => service.markAllAsRead(u1.id, f2.id))).rejects.toThrow(
        NotFoundError,
      );
    });

    it('marks only feeds in the given folder as read and leaves feeds outside the folder unread', async () => {
      const em = ctx.orm.em.fork();
      const u1 = await new UserFactory(em).createOne();
      const f1 = await new FeedsFactory(em).createOne();
      const f2 = await new FeedsFactory(em).createOne();

      await new ArticlesFactory(em)
        .each((art) => {
          art.feed = f1;
        })
        .create(25);
      await new ArticlesFactory(em)
        .each((art) => {
          art.feed = f2;
        })
        .create(25);

      const sub1 = await new SubscriptionsFactory(em).createOne({
        user: u1,
        feed: f1,
      });
      const sub2 = await new SubscriptionsFactory(em).createOne({
        user: u1,
        feed: f2,
      });

      const folder = await new FoldersFactory(em).createOne({
        user: u1,
        sub: sub1,
      });
      await new FoldersFactory(em).createOne({
        user: u1,
        sub: sub2,
      });

      await ctx.inRequest(() => service.markAllAsRead(u1.id, undefined, folder.id));
      const { articles } = await ctx.inRequest(() =>
        service.getArticles(u1.id, {
          feedId: f2.id,
          status: ArticleStatusFilter.Unread,
          length: 25,
        }),
      );
      expect(articles).toHaveLength(25);
      const { articles: readArts } = await ctx.inRequest(() =>
        service.getArticles(u1.id, {
          folderId: folder.id,
          status: ArticleStatusFilter.Read,
          length: 25,
        }),
      );
      expect(readArts).toHaveLength(25);
    });

    it("throws NotFoundError for another user's folder and leaves their articles unread", async () => {
      const em = ctx.orm.em.fork();
      const u1 = await new UserFactory(em).createOne();
      const u2 = await new UserFactory(em).createOne();
      const f1 = await new FeedsFactory(em).createOne();

      await new ArticlesFactory(em)
        .each((art) => {
          art.feed = f1;
        })
        .create(25);

      const sub1 = await new SubscriptionsFactory(em).createOne({
        user: u1,
        feed: f1,
      });
      await new SubscriptionsFactory(em).createOne({
        user: u2,
        feed: f1,
      });

      const folder = await new FoldersFactory(em).createOne({
        user: u1,
        sub: sub1,
      });

      await expect(() =>
        ctx.inRequest(() => service.markAllAsRead(u2.id, undefined, folder.id)),
      ).rejects.toThrow(NotFoundError);

      const { articles } = await ctx.inRequest(() =>
        service.getArticles(u1.id, {
          feedId: f1.id,
          status: ArticleStatusFilter.Unread,
          length: 25,
        }),
      );
      expect(articles).toHaveLength(25);
    });
  });

  it('marks an unread but starred article as read', async () => {
    const em = ctx.orm.em.fork();
    const user = await new UserFactory(em).createOne();
    const feed = await new FeedsFactory(em).createOne();

    const art = await new ArticlesFactory(em)
      .each((a) => {
        a.feed = feed;
      })
      .createOne();

    await new SubscriptionsFactory(em).createOne({
      user: user,
      feed: feed,
    });

    await ctx.inRequest(() =>
      service.changeArticleState(art.id, user.id, {
        isStarred: true,
      }),
    );

    await ctx.inRequest(() => service.markAllAsRead(user.id));

    const { articles } = await ctx.inRequest(() =>
      service.getArticles(user.id, {
        feedId: feed.id,
        status: ArticleStatusFilter.Read,
      }),
    );

    expect(articles).toHaveLength(1);
  });
});
