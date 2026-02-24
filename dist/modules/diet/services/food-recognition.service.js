"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoodRecognitionService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
let FoodRecognitionService = class FoodRecognitionService {
    constructor() {
        this.apiKey = process.env.BAIDU_OCR_API_KEY || '';
        this.secretKey = process.env.BAIDU_OCR_SECRET_KEY || '';
        this.accessToken = '';
        this.tokenExpiry = 0;
    }
    async recognizeFood(imageUrl, referenceType) {
        try {
            if (!this.accessToken || Date.now() > this.tokenExpiry) {
                await this.refreshAccessToken();
            }
            const imageResponse = await axios_1.default.get(imageUrl, { responseType: 'arraybuffer' });
            const imageBase64 = Buffer.from(imageResponse.data).toString('base64');
            const response = await axios_1.default.post(`https://aip.baidubce.com/rest/2.0/image-classify/v2/dish?access_token=${this.accessToken}`, `image=${encodeURIComponent(imageBase64)}&top_num=5`, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            const results = response.data.result || [];
            return results.map((item) => ({
                name: item.name,
                probability: item.probability,
                estimatedGrams: this.estimateGrams(item.name, referenceType),
                caloriesPer100g: this.getCaloriesPerGram(item.name),
            }));
        }
        catch (error) {
            return [];
        }
    }
    async refreshAccessToken() {
        try {
            const response = await axios_1.default.post('https://aip.baidubce.com/oauth/2.0/token', null, {
                params: {
                    grant_type: 'client_credentials',
                    client_id: this.apiKey,
                    client_secret: this.secretKey,
                },
            });
            this.accessToken = response.data.access_token;
            this.tokenExpiry = Date.now() + response.data.expires_in * 1000;
        }
        catch (error) {
            throw new Error('Failed to get access token');
        }
    }
    estimateGrams(foodName, referenceType) {
        const averagePortions = {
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
        return 100;
    }
    getCaloriesPerGram(foodName) {
        const calorieDatabase = {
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
        return 150;
    }
};
exports.FoodRecognitionService = FoodRecognitionService;
exports.FoodRecognitionService = FoodRecognitionService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], FoodRecognitionService);
//# sourceMappingURL=food-recognition.service.js.map