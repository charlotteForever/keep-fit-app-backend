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
exports.OcrService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
let OcrService = class OcrService {
    constructor() {
        this.apiKey = process.env.BAIDU_OCR_API_KEY || '';
        this.secretKey = process.env.BAIDU_OCR_SECRET_KEY || '';
        this.accessToken = '';
        this.tokenExpiry = 0;
    }
    async analyzeNutritionLabel(imageUrl) {
        try {
            if (!this.accessToken || Date.now() > this.tokenExpiry) {
                await this.refreshAccessToken();
            }
            const imageResponse = await axios_1.default.get(imageUrl, { responseType: 'arraybuffer' });
            const imageBase64 = Buffer.from(imageResponse.data).toString('base64');
            const ocrResponse = await axios_1.default.post(`https://aip.baidubce.com/rest/2.0/ocr/v1/general_basic?access_token=${this.accessToken}`, `image=${encodeURIComponent(imageBase64)}`, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
            });
            const rawText = ocrResponse.data.words_result
                .map((item) => item.words)
                .join('\n');
            const nutrition = this.parseNutritionText(rawText);
            return {
                confidence: this.calculateConfidence(nutrition),
                nutrition,
                rawText,
            };
        }
        catch (error) {
            throw new common_1.BadRequestException('OCR analysis failed');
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
            throw new common_1.BadRequestException('Failed to get OCR access token');
        }
    }
    parseNutritionText(text) {
        const nutrition = {};
        const caloriePatterns = [
            /能量[：:]\s*(\d+)\s*(?:千焦|kJ)/i,
            /热量[：:]\s*(\d+)\s*(?:千卡|kcal)/i,
            /(\d+)\s*(?:千卡|kcal)/i,
        ];
        for (const pattern of caloriePatterns) {
            const match = text.match(pattern);
            if (match) {
                let value = parseInt(match[1]);
                if (pattern.source.includes('千焦|kJ')) {
                    value = Math.round(value / 4.184);
                }
                nutrition.calories = value;
                break;
            }
        }
        const proteinMatch = text.match(/蛋白质[：:]\s*(\d+(?:\.\d+)?)\s*(?:克|g)/i);
        if (proteinMatch) {
            nutrition.protein = parseFloat(proteinMatch[1]);
        }
        const fatMatch = text.match(/脂肪[：:]\s*(\d+(?:\.\d+)?)\s*(?:克|g)/i);
        if (fatMatch) {
            nutrition.fat = parseFloat(fatMatch[1]);
        }
        const carbMatch = text.match(/碳水化合物[：:]\s*(\d+(?:\.\d+)?)\s*(?:克|g)/i);
        if (carbMatch) {
            nutrition.carbohydrate = parseFloat(carbMatch[1]);
        }
        return nutrition;
    }
    calculateConfidence(nutrition) {
        let score = 0;
        if (nutrition.calories)
            score += 40;
        if (nutrition.protein)
            score += 20;
        if (nutrition.fat)
            score += 20;
        if (nutrition.carbohydrate)
            score += 20;
        return score;
    }
};
exports.OcrService = OcrService;
exports.OcrService = OcrService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], OcrService);
//# sourceMappingURL=ocr.service.js.map