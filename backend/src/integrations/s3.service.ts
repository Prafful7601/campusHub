import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';

@Injectable()
export class S3Service {
  private readonly client: S3Client;

  constructor(private readonly configService: ConfigService) {
    this.client = new S3Client({
      region: this.configService.get<string>('aws.region'),
      credentials: {
        accessKeyId: this.configService.get<string>('aws.accessKeyId') ?? '',
        secretAccessKey: this.configService.get<string>('aws.secretAccessKey') ?? '',
      },
    });
  }

  async createPrintUploadUrl(params: {
    campusId: string;
    studentId: string;
    fileName: string;
    contentType: string;
  }): Promise<{ key: string; uploadUrl: string; expiresInSeconds: number }> {
    const key = `print-jobs/${params.campusId}/${params.studentId}/${randomUUID()}-${params.fileName}`;
    const bucket = this.configService.get<string>('aws.s3Bucket') ?? '';
    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: params.contentType,
    });

    const expiresInSeconds = 900;
    const uploadUrl = await getSignedUrl(this.client, command, {
      expiresIn: expiresInSeconds,
    });

    return {
      key,
      uploadUrl,
      expiresInSeconds,
    };
  }
}
