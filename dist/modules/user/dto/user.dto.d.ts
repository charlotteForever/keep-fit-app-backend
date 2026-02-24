export declare class UpdateProfileDto {
    nickname?: string;
    age?: number;
    gender?: string;
    height?: number;
    weight?: number;
    goalType?: string;
}
export declare class UpdateReferenceDto {
    dietReference: {
        fist?: {
            imageUrl: string;
            calibrated: boolean;
        };
        coin?: {
            imageUrl: string;
            diameterMm: number;
        };
    };
}
