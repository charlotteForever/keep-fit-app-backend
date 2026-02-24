export declare class UploadService {
    private s3Client;
    private bucketName;
    private publicUrl;
    constructor();
    getUploadUrl(fileName: string, contentType: string): Promise<{
        uploadUrl: string;
        fileUrl: string;
    }>;
    compressImage(buffer: Buffer): Promise<Buffer>;
}
