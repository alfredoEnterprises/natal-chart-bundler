import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({});

export async function fetchManyFromS3(bucket: string, keys: string[]) {
  const promises = keys.map(async (Key) => {
    const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key }));

    if (!res.Body) {
      throw new Error(`Empty S3 body for key: ${Key}`);
    }

    const text = await streamToString(res.Body as any);

    return {
      key: Key,
      raw: text,
      json: safeJsonParse(text, Key)
    };
  });

  return Promise.all(promises);
}

function safeJsonParse(text: string, key: string) {
  try {
    return JSON.parse(text);
  } catch {
    console.warn(`Warning: S3 object ${key} is not valid JSON`);
    return null;
  }
}

async function streamToString(stream: any): Promise<string> {
  if (typeof stream.transformToString === "function") {
    return stream.transformToString();
  }

  return await new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    stream.on("data", (chunk: Buffer) => chunks.push(chunk));
    stream.on("error", (err: Error) => reject(err));
    stream.on("end", () => resolve(Buffer.concat(chunks).toString("utf-8")));
  });
}
