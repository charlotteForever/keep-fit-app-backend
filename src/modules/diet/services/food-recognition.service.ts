import { Injectable } from '@nestjs/common';
import axios from 'axios';

export interface FoodItem {
  name: string;
  probability: number;
  estimatedGrams?: number;
  caloriesPer100g?: number;
}

@Injectable()
export class FoodRecognitionService {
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

  async recognizeFood(imageUrl: string, referenceType?: string): Promise<FoodItem[]> {
    try {
      // Get access token if needed
      if (!this.accessToken || Date.now() > this.tokenExpiry) {
        await this.refreshAccessToken();
      }

      // Download image
      const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
      const imageBase64 = Buffer.from(imageResponse.data).toString('base64');

      // Call Baidu Dish Recognition API
      const response = await axios.post(
        `https://aip.baidubce.com/rest/2.0/image-classify/v2/dish?access_token=${this.accessToken}`,
        `image=${encodeURIComponent(imageBase64)}&top_num=5`,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        },
      );

      const results = response.data.result || [];

      return results.map((item: any) => ({
        name: item.name,
        probability: item.probability,
        estimatedGrams: this.estimateGrams(item.name, referenceType),
        caloriesPer100g: this.getCaloriesPerGram(item.name),
      }));
    } catch (error) {
      // Fallback to empty array if recognition fails
      return [];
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
      throw new Error('Failed to get access token');
    }
  }

  private estimateGrams(foodName: string, referenceType?: string): number {
    // Simple estimation based on food type
    // In production, this would use reference object size and image analysis
    const averagePortions: { [key: string]: number } = {
      '米饭': 150,
      '面条': 200,
      '鸡蛋': 50,
      '鸡肉': 100,
      '牛肉': 100,
      '猪肉': 100,
      '鱼': 120,
      '蔬菜': 100,
    };

    for (const [key, grams] of Object.entries(averagePortions)) {
      if (foodName.includes(key)) {
        return grams;
      }
    }

    return 100; // Default portion
  }

  private getCaloriesPerGram(foodName: string): number {
    // Simple calorie database
    // In production, this would query a comprehensive food database
    const calorieDatabase: { [key: string]: number } = {
      '米饭': 116,
      '面条': 137,
      '鸡蛋': 147,
      '鸡肉': 167,
      '牛肉': 250,
      '猪肉': 395,
      '鱼': 104,
      '蔬菜': 25,
    };

    for (const [key, calories] of Object.entries(calorieDatabase)) {
      if (foodName.includes(key)) {
        return calories;
      }
    }

    return 150; // Default calories per 100g
  }
}
