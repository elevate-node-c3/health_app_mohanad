import { Test, TestingModule } from '@nestjs/testing';
import { CacheService } from './cache.service.js';
import { CacheConsumer } from './cache.consumer.js';

describe('CacheController', () => {
  let controller: CacheConsumer;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CacheConsumer],
      providers: [CacheService],
    }).compile();

    controller = module.get<CacheConsumer>(CacheConsumer);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
