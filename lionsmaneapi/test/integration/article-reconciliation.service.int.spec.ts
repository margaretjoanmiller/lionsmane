import { faker } from '@faker-js/faker';
import { MikroOrmModule } from '@mikro-orm/nestjs';

import { Articles } from '../../src/entities/Articles.js';
import { Subscriptions } from '../../src/entities/Subscriptions.js';
import { ArticleReconciliationService } from '../../src/feeds/article-reconciliation.service.js';
import { hashSource, ParsedItem } from '../../src/feeds/feeds.utils.js';
import { FeedsFactory } from '../factories/feeds.factory.js';
import { UserFactory } from '../factories/user.factory.js';
import { createTestModule } from './create-test-module.js';

describe('ArticleReconciliationService', () => {
  let ctx: Awaited<ReturnType<typeof createTestModule>>;
  let service: ArticleReconciliationService;

  beforeEach(async () => {
    ctx = await createTestModule({
      imports: [MikroOrmModule.forFeature([Articles])],
      providers: [ArticleReconciliationService],
    });
    service = ctx.moduleRef.get(ArticleReconciliationService);
  });

  afterEach(async () => {
    await ctx?.close();
  });

  it('perisits an article', async () => {
    const em = ctx.orm.em.fork();
    const user = await new UserFactory(em).createOne();

    const feed = await new FeedsFactory(em).createOne();

    await em.create(Subscriptions, {
      feed,
      user,
    });

    const art: ParsedItem = {
      article: {
        title: faker.lorem.sentence(),
        feedId: feed.id,
        published: faker.date.recent(),
        hash: hashSource(faker.lorem.paragraph()),
      },
      enclosures: [],
      hasSourceId: false,
    };

    await ctx.inRequest(() => service.persist([art], feed.id));
    await ctx.inRequest(() => service.persist([art], feed.id));

    const arts = await em.findAll(Articles, {});

    expect(arts).lengthOf(1);
  });

  it('expects new body from a change to rawContent', async () => {
    const em = ctx.orm.em.fork();
    const user = await new UserFactory(em).createOne();

    const feed = await new FeedsFactory(em).createOne();

    await em.create(Subscriptions, {
      feed,
      user,
    });

    const art: ParsedItem = {
      article: {
        title: faker.lorem.sentence(),
        feedId: feed.id,
        published: faker.date.recent(),
        hash: hashSource(faker.lorem.paragraph()),
      },
      enclosures: [],
      hasSourceId: false,
    };

    await ctx.inRequest(() => service.persist([art], feed.id));
    await ctx.inRequest(() =>
      service.persist(
        [
          {
            article: {
              ...art.article,
              rawContent: 'Hiiiii!',
            },
            enclosures: [],
            hasSourceId: false,
          },
        ],
        feed.id,
      ),
    );
    const arts = await em.findAll(Articles, { populate: ['rawContent'] });
    expect(arts).toHaveLength(1);
    expect(arts.at(0)?.rawContent).toBe('Hiiiii!');
  });

  it('leaves an unchanged article alone', async () => {
    const em = ctx.orm.em.fork();
    const feed = await new FeedsFactory(em).createOne();

    const art: ParsedItem = {
      article: {
        title: 'Title',
        feedId: feed.id,
        published: new Date('2026-12-01T00:00:00Z'),
        hash: hashSource('article-1'),
        rawContent: 'Body',
      },
      enclosures: [],
      hasSourceId: true,
    };

    await ctx.inRequest(() => service.persist([art], feed.id));
    // Any rewrite by the second persist would replace this marker.
    await em.nativeUpdate(Articles, { feed: feed.id }, { rawContent: 'untouched' });
    await ctx.inRequest(() => service.persist([art], feed.id));

    const arts = await em.findAll(Articles, { populate: ['rawContent'] });
    expect(arts).toHaveLength(1);
    expect(arts.at(0)?.rawContent).toBe('untouched');
  });

  it('keeps the first-seen date and feed order of undated articles', async () => {
    const em = ctx.orm.em.fork();
    const feed = await new FeedsFactory(em).createOne();
    const undated = ['newest', 'oldest'].map((title): ParsedItem => ({
      article: { title, feedId: feed.id, hash: hashSource(title) },
      enclosures: [],
      hasSourceId: true,
    }));
    const stored = () =>
      em.fork().find(Articles, { feed: feed.id }, { orderBy: { published: 'desc' } });

    await ctx.inRequest(() => service.persist(undated, feed.id));
    const first = await stored();
    await ctx.inRequest(() => service.persist(undated, feed.id));
    const second = await stored();

    expect(first.map((a) => a.title)).toEqual(['newest', 'oldest']);
    expect(first.every((a) => a.published)).toBe(true);
    expect(second.map((a) => a.published)).toEqual(first.map((a) => a.published));
  });
});
