import { GoogleGenAI } from '@google/genai';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class assistantProvider {
  private readonly _model: string;

  constructor(
    private readonly _ai: GoogleGenAI,
    private readonly _config: ConfigService,
  ) {
    this._model = this._config.get<string>(
      'GEMINI_MODEL',
      'gemini-3.5-flash',
    );
  }

  async ask(message: string) {
    const AIResponse = await this._ai.models.generateContent({
      model: this._model,
      contents: message,
      config: {
        maxOutputTokens: 800,
        httpOptions: { timeout: 30_000 },
      },
    });

    return {
      text: AIResponse.text,
      tokensIn: AIResponse.usageMetadata?.promptTokenCount,
      tokensOut: AIResponse.usageMetadata?.candidatesTokenCount,
    };
  }
}
