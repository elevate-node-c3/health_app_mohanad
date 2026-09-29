import { Test, TestingModule } from '@nestjs/testing';
import { AssistantController } from './assistant.controller.js';
import { AssistantService } from './assistant.service.js';

describe('AssistantController', () => {
  let controller: AssistantController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssistantController],
      providers: [AssistantService],
    }).compile();

    controller = module.get<AssistantController>(AssistantController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
