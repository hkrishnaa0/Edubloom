import type { MediaItemMeta } from '@/types';
import { auth } from './firebase';
import { mongoClient, db } from './mongo';
import * as Realm from 'realm-web';

type MediaDoc = {
  _id?: Realm.BSON.ObjectId;
  filename: string;
  contentType: string;
  size: number;
  uploadedAt: number;
  uploadedBy: string;
  institutionId?: string;
  visibility: 'public' | 'institution';
  data?: Realm.BSON.Binary; // stored only on full doc fetch
};

function toMeta(doc: MediaDoc): MediaItemMeta {
  return {
    id: (doc._id as Realm.BSON.ObjectId).toHexString(),
    filename: doc.filename,
    contentType: doc.contentType,
    size: doc.size,
    uploadedAt: doc.uploadedAt,
    uploadedBy: doc.uploadedBy,
    institutionId: doc.institutionId,
    visibility: doc.visibility
  };
}

async function getClient() {
  return mongoClient(() => auth.currentUser?.getIdToken());
}

export const mediaApi = {
  async upload(file: File, institutionId?: string): Promise<MediaItemMeta> {
    const buffer = new Uint8Array(await file.arrayBuffer());
    const client = await getClient();
    const collection = db(client).collection<MediaDoc>('media');
    const doc: MediaDoc = {
      filename: file.name,
      contentType: file.type || 'application/octet-stream',
      size: file.size,
      uploadedAt: Date.now(),
      uploadedBy: auth.currentUser?.uid || 'anonymous',
      institutionId,
      visibility: institutionId ? 'institution' : 'public',
      data: new Realm.BSON.Binary(buffer)
    };
    const res = await collection.insertOne(doc as any);
    return toMeta({ ...doc, _id: res.insertedId });
  },
  async list(): Promise<MediaItemMeta[]> {
    const client = await getClient();
    const collection = db(client).collection<MediaDoc>('media');
    const docs = await collection.find({}, { sort: { uploadedAt: -1 }, projection: { data: 0 }, limit: 100 } as any);
    return docs.map(toMeta);
  },
  async download(id: string): Promise<Blob> {
    const client = await getClient();
    const collection = db(client).collection<MediaDoc>('media');
    const _id = new Realm.BSON.ObjectId(id);
    const doc = await collection.findOne({ _id } as any);
    if (!doc || !doc.data) throw new Error('Not found');
    const bytes = (doc.data as unknown as Realm.BSON.Binary).buffer as Uint8Array;
    return new Blob([bytes], { type: doc.contentType || 'application/octet-stream' });
  }
};
