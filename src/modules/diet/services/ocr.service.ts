import { Injectable, BadRequestException } from '@nestjs/common';
import axios from 'axios';

export interface OCRResult {
  confidence: number;
  nutrition: {
    calories?: number;
    protein?: number;
    fat?: number;
    carbohydrate?: number;
  };
  rawText: string;
}

@Injectable()
export class OcrService {
  private apiKey: string;
  private secretKey: string;
  private accessToken: string;
  private tokenExpiry: number;

  constructor() {
    this.apiKey = process.env.BAIDU_OCR_API_KEY || '';
    this.secretKey = process.env.BAIDU_OCR_SECRET_KEY || '';
    this.accessToken = '';
    this.tokenExpiry = 0;
  }

  async analyzeNutritionLabel(imageUrl: string): Promise<OCRResult> {
    try {
      // Get access token if needed
      if (!this.accessToken || Date.now() > this.tokenExpiry) {
        await this.refreshAccessToken();
      }

      // Download image
      const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
      const imageBase64 = Buffer.from(imageResponse.data).toString('base64');

      // Call Baidu OCR API
      const ocrResponse = await axios.post(
        `https://aip.baidubce.com/rest/2.0/ocr/v1/general_basic?access_token=${this.accessToken}`,
        `image=${encodeURIComponent(imageBase64)}`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      const rawText = ocrResponse.data.words_result
        .map((item: any) => item.words)
        .join('\n');

      // Parse nutrition information
      const nutrition = this.parseNutritionText(rawText);

      return {
        confidence: this.calculateConfidence(nutrition),
        nutrition,
        rawText,
      };
    } catch (error) {
      throw new BadRequestException('OCR analysis failed');
    }
  }

  private async refreshAccessToken() {
    try {
      const response = await axios.post(
        'https://aip.baidubce.com/oauth/2.0/token',
        null,
        {
          params: {
            grant_type: 'client_credentials',
            client_id: this.apiKey,
            client_secret: this.secretKey,
          },
        },
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + response.data.expires_in * 1000;
    } catch (error) {
      throw new BadRequestException('Failed to get OCR access token');
    }
  }

  private parseNutritionText(text: string): any {
    const nutrition: any = {};

    // Extract calories (能量/热量)
    const caloriePatterns = [
      /能量[：:]\s*(\d+)\s*(?:千焦|kJ)/i,
      /热量[：:]\s*(\d+)\s*(?:千卡|kcal)/i,
      /(\d+)\s*(?:千卡|kcal)/i,
    ];

    for (const pattern of caloriePatterns) {
      const match = text.match(pattern);
      if (match) {
        let value = parseInt(match[1]);
        // Convert kJ to kcal if needed
        if (pattern.source.includes('千焦|kJ')) {
          value = Math.round(value / 4.184);
        }
        nutrition.calories = value;
        break;
      }
    }

    // Extract protein (蛋白质)
    const proteinMatch = text.match(/蛋白质[：:]\s*(\d+(?:\.\d+)?)\s*(?:克|g)/i);
    if (proteinMatch) {
      nutrition.protein = parseFloat(proteinMatch[1]);
    }

    // Extract fat (脂肪)
    const fatMatch = text.match(/脂肪[：:]\s*(\d+(?:\.\d+)?)\s*(?:克|g)/i);
    if (fatMatch) {
      nutrition.fat = parseFloat(fatMatch[1]);
    }

    // Extract carbohydrate (碳水化合物)
    const carbMatch = text.match(/碳水化合物[：:]\s*(\d+(?:\.\d+)?)\s*(?:克|g)/i);
    if (carbMatch) {
      nutrition.carbohydrate = parseFloat(carbMatch[1]);
    }

    return nutrition;
  }

  private calculateConfidence(nutrition: any): number {
    let score = 0;
    if (nutrition.calories) score += 40;
    if (nutrition.protein) score += 20;
    if (nutrition.fat) score += 20;
    if (nutrition.carbohydrate) score += 20;
    return score;
  }
}
